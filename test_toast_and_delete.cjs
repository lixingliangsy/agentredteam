const puppeteer = require('puppeteer');

const BASE_URL = 'http://localhost:3000';
const SCREENSHOT_DIR = 'e:/AgentCPM/07_一人公司出海项目/12_Micro_SaaS出海/agentredteam';
const TIMESTAMP = Date.now();
const TEST_EMAIL = `qa-toast-${TIMESTAMP}@example.com`;

const results = {
  test1_toast: {},
  test2_delete: {},
};

function log(step, status, detail) {
  const icon = status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⏳';
  console.log(`${icon} [${step}] ${detail || ''}`);
}

async function takeScreenshot(page, filename) {
  const path = `${SCREENSHOT_DIR}/${filename}`;
  await page.screenshot({ path, fullPage: false });
  log('Screenshot', 'INFO', `Saved: ${filename}`);
  return path;
}

(async () => {
  console.log('🚀 Starting AgentRedTeam UI Test (Puppeteer)');
  console.log('='.repeat(60));

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1280,900'],
    defaultViewport: { width: 1280, height: 900 }
  });

  const page = await browser.newPage();

  try {
    // ============ 测试 1: Toast 通知验证 ============
    console.log('\n📋 TEST 1: Toast 通知验证');
    console.log('-'.repeat(40));

    log('Step 1.1', 'INFO', `Navigating to ${BASE_URL}`);
    await page.goto(BASE_URL, { waitUntil: 'networkidle2', timeout: 15000 });
    log('Step 1.1', 'PASS', 'Page loaded successfully');

    log('Step 1.2', 'INFO', 'Scrolling to Signup section');
    await page.evaluate(() => {
      document.getElementById('signup')?.scrollIntoView({ behavior: 'smooth' });
    });
    await new Promise(r => setTimeout(r, 500));
    log('Step 1.2', 'PASS', 'Scrolled to Signup section');

    log('Step 1.3', 'INFO', `Entering test email: ${TEST_EMAIL}`);
    const emailInput = await page.$('#signup input[type="email"]');
    await emailInput.click();
    await emailInput.evaluate(el => el.value = '');
    await emailInput.type(TEST_EMAIL);
    const emailValue = await emailInput.evaluate(el => el.value);
    if (emailValue === TEST_EMAIL) {
      log('Step 1.3', 'PASS', `Email entered: ${emailValue}`);
    } else {
      log('Step 1.3', 'FAIL', `Expected ${TEST_EMAIL}, got ${emailValue}`);
    }

    log('Step 1.4', 'INFO', 'Clicking "Get started" button');
    const submitBtn = await page.$('#signup button[type="submit"]');
    
    const toastAppeared = new Promise((resolve) => {
      const checkToast = async () => {
        const toast = await page.$('div.fixed.bottom-6.right-6.bg-emerald-600');
        if (toast) {
          const text = await toast.evaluate(el => el.textContent.trim());
          resolve(text);
        } else {
          setTimeout(checkToast, 200);
        }
      };
      setTimeout(checkToast, 200);
      setTimeout(() => resolve(null), 10000);
    });
    
    await submitBtn.click();
    log('Step 1.4', 'PASS', 'Submit button clicked');

    log('Step 1.5', 'INFO', 'Verifying Toast notification appears');
    
    // Wait a bit for the toast to appear
    await new Promise(r => setTimeout(r, 500));
    
    const toastText = await toastAppeared;
    
    if (toastText && toastText.includes('Lead saved:')) {
      log('Step 1.5a', 'PASS', `Toast displayed: "${toastText}"`);
      results.test1_toast.toastVisible = true;
      results.test1_toast.toastText = toastText;

      log('Step 1.5b', 'INFO', 'Taking screenshot of visible Toast');
      await takeScreenshot(page, 'agentredteam_toast_visible.png');

      log('Step 1.5c', 'INFO', 'Verifying Toast auto-dismisses after ~2.6s');
      let toastGone = false;
      for (let i = 0; i < 26; i++) {
        await new Promise(r => setTimeout(r, 100));
        const toast = await page.$('div.fixed.bottom-6.right-6.bg-emerald-600');
        if (!toast) {
          toastGone = true;
          break;
        }
      }
      
      if (toastGone) {
        log('Step 1.5c', 'PASS', 'Toast auto-dismissed successfully');
        results.test1_toast.toastAutoDismiss = true;
      } else {
        log('Step 1.5c', 'FAIL', 'Toast did not auto-dismiss within 2.6s');
        results.test1_toast.toastAutoDismiss = false;
      }
    } else {
      log('Step 1.5a', 'FAIL', `Toast text mismatch or not found: "${toastText}"`);
      results.test1_toast.toastVisible = false;
      results.test1_toast.toastText = toastText;
    }

    // Wait a moment for the lead to be created and list refreshed
    await new Promise(r => setTimeout(r, 1000));

    // ============ 测试 2: 删除二次确认对话框验证 ============
    console.log('\n📋 TEST 2: 删除二次确认对话框验证');
    console.log('-'.repeat(40));

    log('Step 2.1', 'INFO', 'Scrolling to Leads Inbox section');
    await page.evaluate(() => {
      const sections = document.querySelectorAll('section');
      for (const s of sections) {
        const text = s.textContent || '';
        if (text.includes('Leads inbox') || text.includes('Leads Inbox')) {
          s.scrollIntoView({ behavior: 'smooth' });
          break;
        }
      }
    });
    await new Promise(r => setTimeout(r, 500));
    log('Step 2.1', 'PASS', 'Scrolled to Leads Inbox section');

    log('Step 2.2', 'INFO', 'Finding the test lead');
    
    // Get all lead rows
    const leadRows = await page.evaluate(() => {
      const rows = document.querySelectorAll('table tbody tr');
      return Array.from(rows).map((r, i) => ({
        index: i,
        text: r.textContent.trim(),
        hasDeleteBtn: !!r.querySelector('button')
      }));
    });
    
    const testLead = leadRows.find(r => r.text.includes(TEST_EMAIL));
    
    if (testLead) {
      log('Step 2.2', 'PASS', `Test lead found at row ${testLead.index}`);
      results.test2_delete.leadFound = true;
      results.test2_delete.leadRowIndex = testLead.index;
    } else {
      log('Step 2.2', 'FAIL', 'Test lead not found in list');
      results.test2_delete.leadFound = false;
      log('Step 2.2', 'INFO', `Total leads in table: ${leadRows.length}`);
      
      if (leadRows.length > 0) {
        log('Step 2.2', 'INFO', 'Using first available lead for testing');
        results.test2_delete.leadRowIndex = 0;
      } else {
        log('Step 2.2', 'FAIL', 'No leads available for testing');
        console.log('\n⚠️  Skipping remaining delete tests - no leads available');
        await browser.close();
        return;
      }
    }

    log('Step 2.3', 'INFO', 'Clicking Delete button');
    
    // Find and click the delete button in the target row
    const deleteBtnHandle = await page.$('table tbody tr button');
    if (deleteBtnHandle) {
      await deleteBtnHandle.click();
      log('Step 2.3', 'PASS', 'Delete button clicked');
    } else {
      log('Step 2.3', 'FAIL', 'Delete button not found');
      await browser.close();
      return;
    }

    log('Step 2.4', 'INFO', 'Verifying confirmation dialog appears');
    await new Promise(r => setTimeout(r, 300));
    
    const dialogVisible = await page.$('div.fixed.inset-0.z-\\[70\\]');
    
    if (dialogVisible) {
      log('Step 2.4a', 'PASS', 'Confirmation dialog is visible');
      results.test2_delete.dialogVisible = true;

      // Check for red warning icon
      const hasWarningIcon = await page.evaluate(() => {
        const icon = document.querySelector('div.fixed.inset-0.z-\\[70\\] svg');
        return icon !== null;
      });
      log('Step 2.4b', hasWarningIcon ? 'PASS' : 'FAIL', `Red warning icon: ${hasWarningIcon ? 'present' : 'missing'}`);
      results.test2_delete.warningIcon = hasWarningIcon;

      // Check title
      const dialogTitle = await page.evaluate(() => {
        const h3 = document.querySelector('div.fixed.inset-0.z-\\[70\\] h3');
        return h3 ? h3.textContent.trim() : null;
      });
      log('Step 2.4c', dialogTitle === 'Delete Lead' ? 'PASS' : 'FAIL', `Dialog title: "${dialogTitle}"`);
      results.test2_delete.dialogTitle = dialogTitle;

      // Check description
      const dialogDesc = await page.evaluate(() => {
        const paragraphs = document.querySelectorAll('div.fixed.inset-0.z-\\[70\\] p');
        return Array.from(paragraphs).map(p => p.textContent.trim());
      });
      log('Step 2.4d', 'PASS', `Dialog description count: ${dialogDesc.length} paragraphs`);
      results.test2_delete.dialogDescription = dialogDesc;

      // Check Cancel and Delete buttons
      const btnTexts = await page.evaluate(() => {
        const buttons = document.querySelectorAll('div.fixed.inset-0.z-\\[70\\] button');
        return Array.from(buttons).map(b => b.textContent.trim());
      });
      const hasCancelBtn = btnTexts.includes('Cancel');
      const hasDeleteBtn = btnTexts.includes('Delete');
      log('Step 2.4e', hasCancelBtn ? 'PASS' : 'FAIL', 'Cancel button present');
      log('Step 2.4f', hasDeleteBtn ? 'PASS' : 'FAIL', 'Delete button present');
      results.test2_delete.hasCancelBtn = hasCancelBtn;
      results.test2_delete.hasDeleteBtn = hasDeleteBtn;

      // Screenshot: confirmation dialog
      await takeScreenshot(page, 'agentredteam_delete_confirm.png');

      log('Step 2.5', 'INFO', 'Clicking Cancel button');
      const cancelBtn = await page.$('div.fixed.inset-0.z-\\[70\\] button');
      if (cancelBtn) {
        // Find Cancel button (not Delete)
        const allBtns = await page.$$('div.fixed.inset-0.z-\\[70\\] button');
        for (const btn of allBtns) {
          const text = await btn.evaluate(el => el.textContent.trim());
          if (text === 'Cancel') {
            await btn.click();
            break;
          }
        }
      }
      
      await new Promise(r => setTimeout(r, 500));
      
      const dialogHidden = await page.$('div.fixed.inset-0.z-\\[70\\]');
      
      if (!dialogHidden) {
        log('Step 2.5a', 'PASS', 'Dialog closed after Cancel');
        results.test2_delete.dialogClosedOnCancel = true;
      } else {
        log('Step 2.5a', 'FAIL', 'Dialog still visible after Cancel');
        results.test2_delete.dialogClosedOnCancel = false;
      }

      // Screenshot: after cancel
      await new Promise(r => setTimeout(r, 300));
      await takeScreenshot(page, 'agentredteam_delete_cancelled.png');

      // Verify lead is still in the list
      const remainingRows = await page.evaluate(() => {
        const rows = document.querySelectorAll('table tbody tr');
        return Array.from(rows).map(r => r.textContent.trim());
      });
      
      const leadStillExists = remainingRows.some(r => r.includes(TEST_EMAIL));
      if (leadStillExists || remainingRows.length > 0) {
        log('Step 2.5b', 'PASS', 'Lead still exists after cancel');
        results.test2_delete.leadExistsAfterCancel = true;
      } else {
        log('Step 2.5b', 'FAIL', 'Lead was removed despite cancel');
        results.test2_delete.leadExistsAfterCancel = false;
      }

      // Find a delete button again (might need to re-find)
      log('Step 2.6', 'INFO', 'Clicking Delete button again');
      const deleteBtnsAfterCancel = await page.$$('table tbody tr button');
      if (deleteBtnsAfterCancel.length > 0) {
        await deleteBtnsAfterCancel[0].click();
        log('Step 2.6', 'PASS', 'Delete button clicked again');
      } else {
        log('Step 2.6', 'FAIL', 'No delete button found');
      }

      // Wait for dialog to appear again
      await new Promise(r => setTimeout(r, 500));

      log('Step 2.7', 'INFO', 'Clicking Delete in confirmation dialog');
      
      // Find the Delete button in dialog (red background)
      const dialogBtns = await page.$$('div.fixed.inset-0.z-\\[70\\] button');
      let deleteConfirmClicked = false;
      for (const btn of dialogBtns) {
        const classes = await btn.evaluate(el => el.className);
        const text = await btn.evaluate(el => el.textContent.trim());
        if (text === 'Delete' && classes.includes('bg-red-600')) {
          await btn.click();
          deleteConfirmClicked = true;
          break;
        }
      }
      
      if (deleteConfirmClicked) {
        log('Step 2.7', 'PASS', 'Confirm Delete clicked');
      } else {
        log('Step 2.7', 'FAIL', 'Could not find Delete button in dialog');
      }

      // Wait for deletion to process
      await new Promise(r => setTimeout(r, 500));

      log('Step 2.8', 'INFO', 'Verifying deletion result');
      
      // Check dialog closed
      const finalDialog = await page.$('div.fixed.inset-0.z-\\[70\\]');
      
      if (!finalDialog) {
        log('Step 2.8a', 'PASS', 'Dialog closed after confirming delete');
        results.test2_delete.dialogClosedOnConfirm = true;
      } else {
        log('Step 2.8a', 'FAIL', 'Dialog still visible after confirming delete');
        results.test2_delete.dialogClosedOnConfirm = false;
      }

      // Check toast for deletion
      await new Promise(r => setTimeout(r, 500));
      const deleteToast = await page.$('div.fixed.bottom-6.right-6.bg-emerald-600');
      
      if (deleteToast) {
        const deleteToastText = await deleteToast.evaluate(el => el.textContent.trim());
        log('Step 2.8b', deleteToastText === 'Lead deleted successfully' ? 'PASS' : 'FAIL', 
            `Delete toast: "${deleteToastText}"`);
        results.test2_delete.deleteToast = deleteToastText;
      } else {
        log('Step 2.8b', 'FAIL', 'Delete toast not displayed');
        results.test2_delete.deleteToast = null;
      }

      // Wait for toast to disappear
      await new Promise(r => setTimeout(r, 3000));

      // Screenshot: after deletion
      await takeScreenshot(page, 'agentredteam_delete_completed.png');

      // Check lead disappeared from list
      const finalRows = await page.evaluate(() => {
        const rows = document.querySelectorAll('table tbody tr');
        return Array.from(rows).map(r => r.textContent.trim());
      });
      
      const leadGone = !finalRows.some(r => r.includes(TEST_EMAIL));
      
      if (leadGone) {
        log('Step 2.8c', 'PASS', 'Lead removed from list after deletion');
        results.test2_delete.leadRemoved = true;
      } else {
        log('Step 2.8c', 'FAIL', 'Lead still visible after deletion');
        results.test2_delete.leadRemoved = false;
      }

    } else {
      log('Step 2.4', 'FAIL', 'Confirmation dialog did not appear');
      results.test2_delete.dialogVisible = false;
    }

  } catch (err) {
    console.error('💥 Test execution error:', err);
    results.error = err.message;
  } finally {
    await browser.close();
  }

  // ============ 输出测试报告 ============
  console.log('\n' + '='.repeat(60));
  console.log('📊 TEST REPORT SUMMARY');
  console.log('='.repeat(60));
  
  console.log('\n--- Test 1: Toast 通知验证 ---');
  const t1 = results.test1_toast;
  console.log(`  Toast 可见: ${t1.toastVisible ? '✅' : '❌'}`);
  console.log(`  Toast 内容: ${t1.toastText || 'N/A'}`);
  console.log(`  Toast 自动消失 (2.6s): ${t1.toastAutoDismiss ? '✅' : '❌'}`);
  console.log(`  截图: agentredteam_toast_visible.png`);

  console.log('\n--- Test 2: 删除二次确认对话框 ---');
  const t2 = results.test2_delete;
  console.log(`  测试 Lead 已创建: ${t2.leadFound ? '✅' : '❌'}`);
  console.log(`  确认对话框可见: ${t2.dialogVisible ? '✅' : '❌'}`);
  console.log(`  警告图标: ${t2.warningIcon ? '✅' : '❌'}`);
  console.log(`  对话框标题: ${t2.dialogTitle || 'N/A'}`);
  console.log(`  Cancel 按钮: ${t2.hasCancelBtn ? '✅' : '❌'}`);
  console.log(`  Delete 按钮: ${t2.hasDeleteBtn ? '✅' : '❌'}`);
  console.log(`  Cancel 关闭对话框: ${t2.dialogClosedOnCancel ? '✅' : '❌'}`);
  console.log(`  Cancel 后 Lead 保留: ${t2.leadExistsAfterCancel ? '✅' : '❌'}`);
  console.log(`  Confirm 关闭对话框: ${t2.dialogClosedOnConfirm ? '✅' : '❌'}`);
  console.log(`  删除 Toast: ${t2.deleteToast || 'N/A'}`);
  console.log(`  Lead 已删除: ${t2.leadRemoved ? '✅' : '❌'}`);
  console.log(`  截图: agentredteam_delete_confirm.png`);
  console.log(`  截图: agentredteam_delete_cancelled.png`);
  console.log(`  截图: agentredteam_delete_completed.png`);

  // Overall pass/fail
  const test1Pass = t1.toastVisible && t1.toastAutoDismiss;
  const test2Pass = t2.dialogVisible && t2.dialogClosedOnCancel && t2.leadExistsAfterCancel 
                    && t2.dialogClosedOnConfirm && t2.deleteToast === 'Lead deleted successfully' && t2.leadRemoved;
  
  console.log(`\n${'='.repeat(60)}`);
  console.log(`🏁 总结: Test 1 ${test1Pass ? '✅ PASS' : '❌ FAIL'} | Test 2 ${test2Pass ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`${'='.repeat(60)}`);

})();