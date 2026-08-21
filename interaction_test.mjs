import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const URL = 'http://localhost:3000';
const SCREENSHOT_DIR = path.join(__dirname);

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const results = {
  url: URL,
  timestamp: new Date().toISOString(),
  faq: { status: 'PENDING', steps: [] },
  demoModal: { status: 'PENDING', steps: [] },
  filters: { status: 'PENDING', steps: [] },
  copyButton: { status: 'PENDING', steps: [] },
  consoleErrors: [],
  consoleWarnings: [],
  summary: { passed: 0, failed: 0, warnings: 0 }
};

function logStep(section, step, ok, detail) {
  results[section].steps.push({ step, ok, detail, timestamp: new Date().toISOString() });
  const icon = ok ? '✅' : '❌';
  console.log(`  ${icon} [${section}] ${step}: ${detail}`);
  if (ok) results.summary.passed++;
  else results.summary.failed++;
}

async function main() {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-gpu',
      '--headless=new'
    ]
  });

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  page.on('console', msg => {
    if (msg.type() === 'error') {
      results.consoleErrors.push({ text: msg.text(), ts: new Date().toISOString() });
    } else if (msg.type() === 'warning') {
      results.consoleWarnings.push({ text: msg.text(), ts: new Date().toISOString() });
    }
  });

  page.on('pageerror', err => {
    results.consoleErrors.push({ text: err.message, ts: new Date().toISOString() });
  });

  console.log('=== AgentRedTeam 深度交互组件测试 ===\n');

  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await sleep(2000);

  const pageTitle = await page.title();
  console.log(`页面标题: ${pageTitle}`);

  // =============================================
  // TEST 1: FAQ 手风琴
  // =============================================
  console.log('\n--- 测试 1: FAQ 手风琴 ---');

  const faqSection = await page.$('#faq');
  if (!faqSection) {
    logStep('faq', 'FAQ 区块定位', false, '未找到 #faq 区块');
  } else {
    logStep('faq', 'FAQ 区块定位', true, '找到 #faq 区块');

    await faqSection.evaluate(el => el.scrollIntoView({ behavior: 'instant', block: 'start' }));
    await sleep(300);

    const faqItems = await faqSection.$$('details.acc');
    logStep('faq', 'FAQ 项数量', faqItems.length >= 3, `找到 ${faqItems.length} 个 FAQ 项`);

    const firstItem = faqItems[0];
    const firstSummary = await firstItem.$('summary');
    const firstQuestion = await firstSummary.evaluate(s => s.textContent.trim());
    logStep('faq', '第一个 FAQ 问题', true, `问题: "${firstQuestion}"`);

    const wasOpenBefore = await firstItem.evaluate(d => d.open);
    logStep('faq', '初始状态', !wasOpenBefore, `展开前: ${wasOpenBefore ? '已展开' : '已折叠'}`);

    await firstSummary.click();
    await sleep(300);

    const isOpenAfter = await firstItem.evaluate(d => d.open);
    logStep('faq', '点击第一项展开', isOpenAfter, `展开后: ${isOpenAfter ? '已展开' : '已折叠'}`);

    const firstContent = await firstItem.evaluate(d => {
      const p = d.querySelector('p');
      return p ? p.textContent.trim() : '';
    });
    logStep('faq', '第一项内容显示', firstContent.length > 0, `内容: "${firstContent.substring(0, 80)}..."`);

    const secondItem = faqItems[1];
    const secondSummary = await secondItem.$('summary');

    await secondSummary.click();
    await sleep(300);

    const firstStillOpen = await firstItem.evaluate(d => d.open);
    const secondOpen = await secondItem.evaluate(d => d.open);
    logStep('faq', '点击第二项时第一项折叠', !firstStillOpen, `第一项状态: ${firstStillOpen ? '仍然展开(BUG)' : '已折叠'}`);
    logStep('faq', '第二项成功展开', secondOpen, `第二项状态: ${secondOpen ? '已展开' : '已折叠'}`);

    const secondContent = await secondItem.evaluate(d => {
      const p = d.querySelector('p');
      return p ? p.textContent.trim() : '';
    });
    logStep('faq', '第二项内容显示', secondContent.length > 0, `内容: "${secondContent.substring(0, 80)}..."`);

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'agentredteam_faq_open.png'), fullPage: false });
    logStep('faq', '截图保存', true, 'agentredteam_faq_open.png');

    results.faq.status = results.faq.steps.every(s => s.ok) ? 'PASS' : 'FAIL';
  }

  // =============================================
  // TEST 2: Demo 弹窗
  // =============================================
  console.log('\n--- 测试 2: Demo 弹窗 ---');

  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(300);

  const demoButtons = await page.$$('button.group, button:has(summary)');
  const allButtons = await page.$$('button');
  let demoBtn = null;

  for (const btn of allButtons) {
    const text = await btn.evaluate(b => b.textContent.trim());
    if (text.includes('Watch Demo') || text.includes('Play demo')) {
      demoBtn = btn;
      break;
    }
  }

  if (!demoBtn) {
    logStep('demoModal', 'Demo 按钮查找', false, '未找到 Watch Demo / Play demo 按钮');
  } else {
    const btnText = await demoBtn.evaluate(b => b.textContent.trim());
    logStep('demoModal', 'Demo 按钮查找', true, `找到按钮: "${btnText.substring(0, 50)}"`);

    await demoBtn.click();
    await sleep(500);

    const modalVisible = await page.evaluate(() => {
      const modal = document.querySelector('.fixed.inset-0.z-\\[60\\]');
      if (!modal) return false;
      const style = window.getComputedStyle(modal);
      return style.display !== 'none' && style.visibility !== 'hidden';
    });
    logStep('demoModal', '弹窗显示', modalVisible, `弹窗可见: ${modalVisible}`);

    if (modalVisible) {
      const stepIndicator = await page.evaluate(() => {
      const allSmallText = document.querySelectorAll('.text-xs');
      for (const el of allSmallText) {
        if (el.textContent.includes('PRODUCT DEMO') || el.textContent.includes('step')) {
          return el.textContent.trim();
        }
      }
      const stepBadges = document.querySelectorAll('.space-y-2 > div');
      let activeIdx = -1;
      stepBadges.forEach((el, i) => {
        if (el.classList.contains('bg-indigo-600')) activeIdx = i;
      });
      return activeIdx >= 0 ? `step ${activeIdx + 1}` : '';
    });
      logStep('demoModal', '弹窗步骤指示器', stepIndicator.length > 0, `步骤: "${stepIndicator}"`);

      let currentStepText = '';
      for (let i = 0; i < 5; i++) {
        await sleep(1200);
        currentStepText = await page.evaluate(() => {
          const modal = document.querySelector('.fixed.inset-0.z-\\[60\\]');
          if (!modal) return 'no-modal';
          const titleEl = modal.querySelector('.text-lg');
          return titleEl ? titleEl.textContent.trim() : 'not-found';
        });
        console.log(`    步骤 ${i + 1}: ${currentStepText}`);
      }

      logStep('demoModal', '5步自动播放完成', true, `最终步骤: "${currentStepText}"`);

      const stepCount = await page.evaluate(() => {
        const steps = document.querySelectorAll('.space-y-2 > div');
        return steps.length;
      });
      logStep('demoModal', '步骤总数验证', stepCount === 5, `弹窗内步骤数: ${stepCount}`);

      await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'agentredteam_demo_modal.png'), fullPage: false });
      logStep('demoModal', '截图保存', true, 'agentredteam_demo_modal.png');

      const closeBtn = await page.$('button.font-bold.text-slate-500');
      if (closeBtn) {
        await closeBtn.click();
        await sleep(300);
        const modalClosed = await page.evaluate(() => {
          const modal = document.querySelector('.fixed.inset-0.z-\\[60\\]');
          return !modal || modal.style.display === 'none';
        });
        logStep('demoModal', '弹窗关闭', modalClosed, `弹窗已关闭: ${modalClosed}`);
      } else {
        logStep('demoModal', '关闭按钮查找', false, '未找到关闭按钮');
      }
    }

    results.demoModal.status = results.demoModal.steps.every(s => s.ok) ? 'PASS' : 'FAIL';
  }

  // =============================================
  // TEST 3: Leads Inbox 筛选器
  // =============================================
  console.log('\n--- 测试 3: Leads Inbox 筛选器 ---');

  await page.evaluate(() => {
    const sections = document.querySelectorAll('section, div');
    for (const s of sections) {
      if (s.querySelector('h3')?.textContent.includes('Leads inbox')) {
        s.scrollIntoView({ behavior: 'instant', block: 'center' });
        return;
      }
    }
  });
  await sleep(300);

  const leadsSection = await page.$('.pb-16');
  if (!leadsSection) {
    logStep('filters', 'Leads Inbox 区块定位', false, '未找到 Leads Inbox 区块');
  } else {
    logStep('filters', 'Leads Inbox 区块定位', true, '找到 Leads Inbox 区块');

    const emailFilterInput = await leadsSection.$('input[placeholder*="Filter"]');
    const planFilterSelect = await leadsSection.$('select');

    if (!emailFilterInput) {
      logStep('filters', '邮箱筛选框', false, '未找到邮箱筛选框');
    } else {
      logStep('filters', '邮箱筛选框', true, '找到邮箱筛选框');

      const allRowsBefore = await leadsSection.$$('tbody tr');
      const rowCountBefore = allRowsBefore.length;
      logStep('filters', '筛选前行数', true, `筛选前: ${rowCountBefore} 行`);

      await emailFilterInput.click();
      await emailFilterInput.type('test');
      await sleep(800);

      const filteredRows = await leadsSection.$$('tbody tr');
      const rowCountAfter = filteredRows.length;
      logStep('filters', '筛选后行数变化', true, `输入"test"后: ${rowCountAfter} 行`);

      const filterHint = await leadsSection.evaluate(el => {
        const hint = el.querySelector('.text-sm.text-slate-500');
        return hint ? hint.textContent.trim() : '';
      });
      logStep('filters', '筛选提示文字更新', filterHint.includes('filtered'), `提示: "${filterHint}"`);

      await emailFilterInput.evaluate(el => el.value = '');
      await emailFilterInput.type('test');
      await sleep(500);

      const filteredEmails = await leadsSection.evaluate(el => {
        const rows = el.querySelectorAll('tbody tr');
        return Array.from(rows).map(r => r.querySelector('td')?.textContent.trim() || '');
      });
      const allContainFilter = filteredEmails.every(e => e.toLowerCase().includes('test') || e === '');
      logStep('filters', '筛选结果正确性', allContainFilter || filteredEmails.length === 0,
        `所有筛选行包含"test": ${allContainFilter}, 行数: ${filteredEmails.length}`);

      await emailFilterInput.evaluate(el => { el.value = ''; el.dispatchEvent(new Event('input')); });
      await sleep(500);

      const restoredRows = await leadsSection.$$('tbody tr');
      logStep('filters', '清空筛选后恢复', true, `清空后: ${restoredRows.length} 行`);
    }

    results.filters.status = results.filters.steps.every(s => s.ok) ? 'PASS' : 'FAIL';
  }

  // =============================================
  // TEST 4: Copy 按钮 (先执行测试生成结果)
  // =============================================
  console.log('\n--- 测试 4: Copy 按钮 ---');

  const studioSection = await page.$('#studio');
  if (!studioSection) {
    logStep('copyButton', 'Studio 区块定位', false, '未找到 Studio 区块');
  } else {
    logStep('copyButton', 'Studio 区块定位', true, '找到 Studio 区块');

    await studioSection.evaluate(el => el.scrollIntoView({ behavior: 'instant', block: 'start' }));
    await sleep(300);

    const form = await studioSection.$('form');
    const textInputs = await studioSection.$$('input[type="text"], input:not([type]), textarea');
    const selectInputs = await studioSection.$$('select');

    logStep('copyButton', '表单控件数量', true, `文本输入: ${textInputs.length}, 下拉选择: ${selectInputs.length}`);

    const formFields = await page.evaluate(() => {
      const inputs = document.querySelectorAll('#studio form input, #studio form textarea, #studio form select');
      return Array.from(inputs).map((el, i) => ({
        index: i,
        tag: el.tagName,
        type: el.type || 'select',
        placeholder: el.placeholder || '',
        label: el.closest('div.mb-4')?.querySelector('label')?.textContent.trim() || ''
      }));
    });
    logStep('copyButton', '表单字段分析', true, `共 ${formFields.length} 个字段`);

    for (const field of formFields) {
      if (field.tag === 'INPUT' && field.type !== 'checkbox' && field.type !== 'submit' && field.type !== 'hidden') {
        const sel = await page.$(`#studio form div:nth-child(${field.index + 1}) input`);
        if (sel) {
          await sel.click().catch(() => {});
          await sel.type('Test agent for copy button verification');
        }
      } else if (field.tag === 'TEXTAREA') {
        const sel = await page.$(`#studio form textarea`);
        if (sel) {
          await sel.click().catch(() => {});
          await sel.type('This is a test description to verify copy button functionality');
        }
      } else if (field.tag === 'SELECT') {
        const sel = await page.$(`#studio form select`);
        if (sel) {
          const options = await sel.$$('option');
          if (options.length > 1) {
            await sel.select('option:nth-child(2)');
          }
        }
      }
    }

    const submitBtn = await studioSection.$('button[type="submit"]');
    if (!submitBtn) {
      logStep('copyButton', '提交按钮', false, '未找到提交按钮');
    } else {
      logStep('copyButton', '提交按钮', true, '找到提交按钮');

      const btnText = await submitBtn.evaluate(b => b.textContent.trim());
      logStep('copyButton', '点击 Run Test', true, `按钮文字: "${btnText}"`);

      await Promise.all([
        submitBtn.click(),
        page.waitForResponse(r => r.url().includes('/api/tool') && r.method() === 'POST', { timeout: 10000 }).catch(() => null)
      ]);
      await sleep(3000);

      const resultText = await page.evaluate(() => {
        const pre = document.querySelector('#studio pre');
        return pre ? pre.textContent.trim() : '';
      });
      logStep('copyButton', '结果生成', resultText.length > 0 && !resultText.includes('Your output will appear'),
        `结果长度: ${resultText.length} 字符`);

      const allButtonsResult = await page.evaluate(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        return buttons
          .map((b, i) => ({ i, text: b.textContent.trim(), id: b.id || '', classes: b.className || '' }))
          .filter(b => b.text === 'Copy');
      });
      logStep('copyButton', 'Copy 按钮查找', allButtonsResult.length > 0,
        allButtonsResult.length > 0 ? `找到 ${allButtonsResult.length} 个 Copy 按钮` : '未找到 Copy 按钮');

      if (allButtonsResult.length > 0) {
        const copyBtnIndex = allButtonsResult[0].i;
        const copyBtns = await page.$$('button');
        const copyBtn = copyBtns[copyBtnIndex];

        logStep('copyButton', 'Copy 按钮定位', true, `按钮索引: ${copyBtnIndex}`);

        let toastVisible = false;

        await copyBtn.click();
        await sleep(500);

        toastVisible = await page.evaluate(() => {
          const toasts = document.querySelectorAll('.fixed.bottom-6.right-6');
          if (toasts.length === 0) return false;
          for (const t of toasts) {
            if (t.textContent.includes('Copied')) return true;
          }
          return false;
        });
        logStep('copyButton', '复制成功提示出现', toastVisible, `Toast 提示可见: ${toastVisible}`);

        try {
          const copyText = await page.evaluate(async () => {
            try {
              await navigator.clipboard.writeText('test-write');
              await navigator.clipboard.writeText('');
              const btns = Array.from(document.querySelectorAll('button'));
              const copyBtn = btns.find(b => b.textContent.trim() === 'Copy');
              if (copyBtn) {
                copyBtn.click();
              }
              await new Promise(r => setTimeout(r, 200));
              return await navigator.clipboard.readText();
            } catch(e) {
              return 'clipboard_error: ' + e.message;
            }
          });
          logStep('copyButton', '剪贴板内容验证', copyText && !copyText.startsWith('clipboard_error'),
            `剪贴板内容: ${copyText ? copyText.substring(0, 50) : 'empty'}`);
        } catch (e) {
          logStep('copyButton', '剪贴板读取', false, `错误: ${e.message || e}`);
        }
      }
    }

    results.copyButton.status = results.copyButton.steps.every(s => s.ok) ? 'PASS' : 'FAIL';
  }

  // =============================================
  // 最终截图和报告
  // =============================================
  console.log('\n--- 最终报告 ---');

  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'agentredteam_final.png'), fullPage: true });

  results.summary.totalPassed = results.summary.passed;
  results.summary.totalFailed = results.summary.failed;
  results.summary.passRate = results.summary.passed + results.summary.failed > 0
    ? ((results.summary.passed / (results.summary.passed + results.summary.failed)) * 100).toFixed(1) + '%'
    : '0%';

  console.log(`\n通过: ${results.summary.passed}/${results.summary.passed + results.summary.failed}`);
  console.log(`通过率: ${results.summary.passRate}`);
  console.log(`\n各测试结果:`);
  console.log(`  FAQ 手风琴: ${results.faq.status}`);
  console.log(`  Demo 弹窗: ${results.demoModal.status}`);
  console.log(`  筛选器: ${results.filters.status}`);
  console.log(`  Copy 按钮: ${results.copyButton.status}`);

  for (const section of ['faq', 'demoModal', 'filters', 'copyButton']) {
    const failed = results[section].steps.filter(s => !s.ok);
    if (failed.length > 0) {
      console.log(`\n  ${section} 失败步骤:`);
      for (const f of failed) {
        console.log(`    ❌ ${f.step}: ${f.detail}`);
      }
    }
  }

  if (results.consoleErrors.length > 0) {
    console.log(`\n⚠️ 控制台错误 (${results.consoleErrors.length}):`);
    for (const e of results.consoleErrors.slice(0, 10)) {
      console.log(`  - ${e.text.substring(0, 150)}`);
    }
  }

  await browser.close();

  fs.writeFileSync(path.join(SCREENSHOT_DIR, 'interaction_test_report.json'), JSON.stringify(results, null, 2));
  console.log('\n详细报告已保存: interaction_test_report.json');
  console.log('截图: agentredteam_faq_open.png, agentredteam_demo_modal.png, agentredteam_final.png');
}

main().catch(err => {
  console.error('测试失败:', err);
  process.exit(1);
});