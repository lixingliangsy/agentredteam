const puppeteer = require('puppeteer');
const fs = require('fs');

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const RESULTS = {
  test2_empty_form: null,
  test3_invalid_email: null,
  test4_empty_result: null,
  test5_mode_toggle: null,
  screenshot_path: ''
};

(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  page.on('console', (msg) => {
    if (msg.type() === 'error') console.log('[PAGE_ERROR]', msg.text());
  });

  const API_CALLS = [];
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    if (req.url().includes('/api/')) {
      API_CALLS.push({ url: req.url(), method: req.method(), body: req.postData() });
    }
    req.continue();
  });

  console.log('=== Navigating to http://localhost:3000 ===');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2', timeout: 15000 });
  await sleep(1000);

  const pageTitle = await page.title();
  console.log('Page title:', pageTitle);

  // ============ TEST 2: Empty Form Submission ============
  console.log('\n=== TEST 2: Empty Form Submission ===');
  API_CALLS.length = 0;

  const runTestBtn = await page.$('form button[type="submit"]');
  if (runTestBtn) {
    const btnText = await page.evaluate(el => el.textContent.trim(), runTestBtn);
    console.log('Found Run Test button:', btnText);

    const beforeClick = API_CALLS.length;
    await runTestBtn.click();
    await sleep(2000);

    const apiCallsAfter = API_CALLS.length - beforeClick;
    console.log('API calls after empty form submit:', apiCallsAfter);

    const resultText = await page.evaluate(() => {
      const pre = document.querySelector('pre');
      return pre ? pre.textContent.trim() : 'NO_RESULT';
    });
    console.log('Result text after empty submit:', resultText.substring(0, 150));

    const hasErrorIndicator = await page.evaluate(() => {
      const status = document.querySelector('#studio p');
      return status ? status.textContent.trim() : 'NONE';
    });
    console.log('Error/status indicator:', hasErrorIndicator);

    RESULTS.test2_empty_form = {
      button_found: true,
      api_calls_made: apiCallsAfter,
      result_text_preview: resultText.substring(0, 200),
      has_client_side_validation: apiCallsAfter === 0,
      notes: apiCallsAfter > 0
        ? 'BUG: Empty form triggered API call without client-side validation'
        : 'Good: No API call triggered for empty form'
    };
  } else {
    RESULTS.test2_empty_form = { button_found: false, notes: 'Run Test button not found' };
  }

  // ============ TEST 3: Invalid Email Format ============
  console.log('\n=== TEST 3: Invalid Email Format ===');

  await page.evaluate(() => {
    const signupSection = document.querySelector('#signup');
    if (signupSection) signupSection.scrollIntoView({ behavior: 'instant' });
  });
  await sleep(500);

  const emailInput = await page.$('#signup input[type="email"]');
  if (emailInput) {
    await emailInput.click();
    await emailInput.type('notanemail', { delay: 50 });
    console.log('Typed invalid email: notanemail');

    const emailValue = await page.evaluate(el => el.value, emailInput);
    console.log('Email input value:', emailValue);

    const browserValidityBefore = await page.evaluate(() => {
      const input = document.querySelector('#signup input[type="email"]');
      if (!input) return 'NO_INPUT';
      return {
        valid: input.validity.valid,
        typeMismatch: input.validity.typeMismatch,
        valueMissing: input.validity.valueMissing,
        patternMismatch: input.validity.patternMismatch
      };
    });
    console.log('Browser validity before submit:', browserValidityBefore);

    const signupBtn = await page.$('#signup button[type="submit"]');
    if (signupBtn) {
      await signupBtn.click();
      await sleep(1000);

      const validationMessage = await page.evaluate(() => {
        const allP = document.querySelectorAll('#signup p');
        for (const p of allP) {
          const t = p.textContent.trim();
          if (t && !t.includes('Ship agents safely') && !t.includes('Free to try') && !t.includes('Trusted · Cancel anytime')) {
            return t;
          }
        }
        return '';
      });

      console.log('Validation message after invalid email:', validationMessage || '(none)');

      const browserValidityAfter = await page.evaluate(() => {
        const input = document.querySelector('#signup input[type="email"]');
        if (!input) return 'NO_INPUT';
        return {
          valid: input.validity.valid,
          typeMismatch: input.validity.typeMismatch,
          valueMissing: input.validity.valueMissing
        };
      });
      console.log('Browser validity after submit:', browserValidityAfter);

      const validationTriggered = browserValidityAfter.typeMismatch || !browserValidityAfter.valid || validationMessage.length > 0;

      RESULTS.test3_invalid_email = {
        email_entered: 'notanemail',
        browser_validation_before: browserValidityBefore,
        browser_validation_after: browserValidityAfter,
        validation_message: validationMessage,
        validation_triggered: validationTriggered,
        notes: validationTriggered
          ? 'Good: Validation error displayed for invalid email'
          : 'BUG: No validation for invalid email format'
      };
    } else {
      RESULTS.test3_invalid_email = { signup_button_found: false };
    }
  } else {
    RESULTS.test3_invalid_email = { email_input_found: false };
  }

  // ============ TEST 4: Empty Result State ============
  console.log('\n=== TEST 4: Empty Result State ===');

  await page.evaluate(() => {
    const studioSection = document.querySelector('#studio');
    if (studioSection) studioSection.scrollIntoView({ behavior: 'instant' });
  });
  await sleep(500);

  const resultArea = await page.evaluate(() => {
    const pre = document.querySelector('#studio pre');
    return pre ? pre.textContent.trim() : 'NOT_FOUND';
  });
  console.log('Result area content:', resultArea.substring(0, 100));

  const copyBtnInfo = await page.evaluate(() => {
    const buttons = document.querySelectorAll('#studio button[type="button"]');
    let copyBtn = null;
    for (const b of buttons) {
      if (b.textContent.trim() === 'Copy') { copyBtn = b; break; }
    }
    if (!copyBtn) return { found: false };
    const styles = window.getComputedStyle(copyBtn);
    return {
      found: true,
      text: copyBtn.textContent.trim(),
      disabled: copyBtn.disabled,
      opacity: styles.opacity,
      pointerEvents: styles.pointerEvents,
      classes: copyBtn.className
    };
  });
  console.log('Copy button:', JSON.stringify(copyBtnInfo, null, 2));

  const helpfulBtnInfo = await page.evaluate(() => {
    const buttons = document.querySelectorAll('#studio button[type="button"]');
    let helpfulBtn = null;
    for (const b of buttons) {
      if (b.textContent.trim().includes('Helpful')) { helpfulBtn = b; break; }
    }
    if (!helpfulBtn) return { found: false };
    return {
      found: true,
      text: helpfulBtn.textContent.trim(),
      disabled: helpfulBtn.disabled,
      classes: helpfulBtn.className
    };
  });
  console.log('Helpful button:', JSON.stringify(helpfulBtnInfo, null, 2));

  const exportLinksInfo = await page.evaluate(() => {
    const links = document.querySelectorAll('#studio a[href*="/api/runs"]');
    return Array.from(links).map(a => ({
      text: a.textContent.trim(),
      href: a.getAttribute('href'),
      classes: a.className
    }));
  });
  console.log('Export links:', JSON.stringify(exportLinksInfo, null, 2));

  let copyFeedback = '';
  if (copyBtnInfo.found) {
    await page.evaluate(() => {
      const buttons = document.querySelectorAll('#studio button[type="button"]');
      for (const b of buttons) {
        if (b.textContent.trim() === 'Copy') { b.click(); break; }
      }
    });
    await sleep(500);
    copyFeedback = await page.evaluate(() => {
      const toast = document.querySelector('.fixed.bottom-6');
      return toast ? toast.textContent.trim() : 'NO_TOAST';
    });
    console.log('Copy toast feedback:', copyFeedback);
  }

  RESULTS.test4_empty_result = {
    result_is_empty: resultArea.includes('Your output will appear here') || resultArea.length === 0,
    copy_button_disabled: copyBtnInfo.found ? copyBtnInfo.disabled : 'N/A',
    copy_button_has_visual_state: copyBtnInfo.found ? (copyBtnInfo.opacity !== '1' || copyBtnInfo.classes.includes('disabled')) : false,
    copy_feedback_when_empty: copyFeedback,
    helpful_button_disabled: helpfulBtnInfo.found ? helpfulBtnInfo.disabled : 'N/A',
    export_links_found: exportLinksInfo.length,
    notes: (!copyBtnInfo.disabled && copyFeedback === 'NO_TOAST')
      ? 'BUG: Copy button not disabled but has no feedback when result is empty'
      : 'OK or acceptable behavior'
  };

  // ============ TEST 5: Mode Toggle State Sync ============
  console.log('\n=== TEST 5: Mode Toggle State Sync ===');

  const initialDemoState = await page.evaluate(() => {
    const labels = document.querySelectorAll('label');
    for (const l of labels) {
      if (l.textContent.includes('Demo mode')) {
        const cb = l.querySelector('input[type="checkbox"]');
        return cb ? cb.checked : null;
      }
    }
    return null;
  });
  console.log('Initial Demo mode checked:', initialDemoState);

  const initialAgentState = await page.evaluate(() => {
    const labels = document.querySelectorAll('label');
    for (const l of labels) {
      if (l.textContent.includes('Agent mode')) {
        const cb = l.querySelector('input[type="checkbox"]');
        return cb ? cb.checked : null;
      }
    }
    return null;
  });
  console.log('Initial Agent mode checked:', initialAgentState);

  const toggleResults = [];
  for (let i = 0; i < 3; i++) {
    const demoState = await page.evaluate((iter) => {
      const labels = document.querySelectorAll('label');
      for (const l of labels) {
        if (l.textContent.includes('Demo mode')) {
          const cb = l.querySelector('input[type="checkbox"]');
          if (cb) {
            const before = cb.checked;
            cb.click();
            const after = cb.checked;
            return { iter, before, after };
          }
        }
      }
      return { iter, before: null, after: null };
    }, i);
    toggleResults.push({ type: 'demo', ...demoState });
    console.log(`  Demo toggle ${i}: ${demoState.before} -> ${demoState.after}`);
    await sleep(200);
  }

  for (let i = 0; i < 3; i++) {
    const agentState = await page.evaluate((iter) => {
      const labels = document.querySelectorAll('label');
      for (const l of labels) {
        if (l.textContent.includes('Agent mode')) {
          const cb = l.querySelector('input[type="checkbox"]');
          if (cb) {
            const before = cb.checked;
            cb.click();
            const after = cb.checked;
            return { iter, before, after };
          }
        }
      }
      return { iter, before: null, after: null };
    }, i);
    toggleResults.push({ type: 'agent', ...agentState });
    console.log(`  Agent toggle ${i}: ${agentState.before} -> ${agentState.after}`);
    await sleep(200);
  }

  const finalSyncState = await page.evaluate(() => {
    const labels = document.querySelectorAll('label');
    const result = {};
    for (const l of labels) {
      const text = l.textContent.trim();
      if (text.includes('Demo mode')) {
        const cb = l.querySelector('input[type="checkbox"]');
        result.demo = cb ? cb.checked : null;
      }
      if (text.includes('Agent mode')) {
        const cb = l.querySelector('input[type="checkbox"]');
        result.agent = cb ? cb.checked : null;
      }
    }
    return result;
  });
  console.log('Final sync state:', JSON.stringify(finalSyncState));

  const stateConsistent = finalSyncState.demo !== null && finalSyncState.agent !== null;
  const toggleLogicWorks = toggleResults.every(r => r.before !== r.after);

  RESULTS.test5_mode_toggle = {
    initial_demo: initialDemoState,
    initial_agent: initialAgentState,
    toggle_results: toggleResults,
    final_state: finalSyncState,
    state_consistent: stateConsistent,
    toggle_logic_works: toggleLogicWorks,
    notes: (stateConsistent && toggleLogicWorks)
      ? 'Good: Checkbox states stayed consistent after multiple toggles'
      : 'BUG: Checkbox states out of sync or toggle not working'
  };

  // ============ TAKE SCREENSHOT ============
  console.log('\n=== Taking Screenshot ===');
  const screenshotPath = 'agentredteam_error_states.png';
  await page.screenshot({ path: screenshotPath, fullPage: true });
  RESULTS.screenshot_path = screenshotPath;
  console.log('Screenshot saved:', screenshotPath);

  const finalPageState = await page.evaluate(() => {
    const signupMsg = document.querySelector('#signup p:last-child');
    const resultPre = document.querySelector('#studio pre');
    const statusP = document.querySelector('#studio p');
    return {
      signup_message: signupMsg ? signupMsg.textContent.trim() : 'NONE',
      result_preview: resultPre ? resultPre.textContent.trim().substring(0, 100) : 'NONE',
      status_message: statusP ? statusP.textContent.trim() : 'NONE'
    };
  });
  console.log('\nFinal page state:', JSON.stringify(finalPageState, null, 2));

  await browser.close();

  console.log('\n=== TEST REPORT ===');
  console.log(JSON.stringify(RESULTS, null, 2));

  try {
    fs.writeFileSync('test_report.json', JSON.stringify(RESULTS, null, 2));
    console.log('\nReport saved to test_report.json');
  } catch(e) {
    console.log('Could not save report:', e.message);
  }
})();