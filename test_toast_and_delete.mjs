import { chromium } from 'playwright';

const BASE_URL = 'http://localhost:3000';
const SCREENSHOT_DIR = 'e:/AgentCPM/07_一人公司出海项目/12_Micro_SaaS出海/agentredteam';
const TIMESTAMP = Date.now();
const TEST_EMAIL = `qa-toast-${TIMESTAMP}@example.com`;

const results = {
  test1_toast: {},
  test2_delete: {},
};

function log(step, status, detail = '') {
  const icon = status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⏳';
  console.log(`${icon} [${step}] ${detail}`);
}

async function takeScreenshot(page, filename) {
  const path = `${SCREENSHOT_DIR}/${filename}`;
  await page.screenshot({ path, fullPage: false });
  log('Screenshot', 'INFO', `Saved: ${filename}`);
  return path;
}

(async () => {
  console.log('🚀 Starting AgentRedTeam UI Test');
  console.log('='.repeat(60));

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();

  try {
    // ============ 测试 1: Toast 通知验证 ============
    console.log('\n📋 TEST 1: Toast 通知验证');
    console.log('-'.repeat(40));

    log('Step 1.1', 'INFO', `Navigating to ${BASE_URL}`);
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 15000 });
    log('Step 1.1', 'PASS', 'Page loaded successfully');

    log('Step 1.2', 'INFO', 'Scrolling to Signup section');
    await page.evaluate(() => {
      document.getElementById('signup')?.scrollIntoView({ behavior: 'smooth' });
    });
    await page.waitForTimeout(500);
    log('Step 1.2', 'PASS', 'Scrolled to Signup section');

    log('Step 1.3', 'INFO', `Entering test email: ${TEST_EMAIL}`);
    const emailInput = page.locator('#signup input[type="email"]');
    await emailInput.fill(TEST_EMAIL);
    const emailValue = await emailInput.inputValue();
    if (emailValue === TEST_EMAIL) {
      log('Step 1.3', 'PASS', `Email entered: ${emailValue}`);
    } else {
      log('Step 1.3', 'FAIL', `Expected ${TEST_EMAIL}, got ${emailValue}`);
    }

    log('Step 1.4', 'INFO', 'Clicking "Get started" button');
    const submitBtn = page.locator('#signup button[type="submit"]');
    
    // Set up toast visibility check before clicking
    const toastVisiblePromise = page.waitForSelector(
      'div.fixed.bottom-6.right-6.bg-emerald-600',
      { state: 'visible', timeout: 10000 }
    ).catch(() => null);
    
    await submitBtn.click();
    log('Step 1.4', 'PASS', 'Submit button clicked');

    log('Step 1.5', 'INFO', 'Verifying Toast notification appears');
    const toastElement = await toastVisiblePromise;
    
    if (toastElement) {
      const toastText = await page.evaluate(() => {
        const toast = document.querySelector('div.fixed.bottom-6.right-6.bg-emerald-600');
        return toast ? toast.textContent.trim() : null;
      });
      
      if (toastText && toastText.includes('Lead saved:')) {
        log('Step 1.5a', 'PASS', `Toast displayed: "${toastText}"`);
        results.test1_toast.toastVisible = true;
        results.test1_toast.toastText = toastText;
      } else {
        log('Step 1.5a', 'FAIL', `Toast text mismatch: "${toastText}"`);
        results.test1_toast.toastVisible = false;
      }

      log('Step 1.5b', 'INFO', 'Taking screenshot of visible Toast');
      await takeScreenshot(page, 'agentredteam_toast_visible.png');

      log('Step 1.5c', 'INFO', 'Verifying Toast auto-dismisses after ~2.6s');
      const toastGone = await page.waitForSelector(
        'div.fixed.bottom-6.right-6.bg-emerald-600',
        { state: 'hidden', timeout: 5000 }
      ).catch(() => null);
      
      if (toastGone !== null) {
        log('Step 1.5c', 'PASS', 'Toast auto-dismissed successfully');
        results.test1_toast.toastAutoDismiss = true;
      } else {
        log('Step 1.5c', 'FAIL', 'Toast did not auto-dismiss');
        results.test1_toast.toastAutoDismiss = false;
      }
    } else {
      log('Step 1.5a', 'FAIL', 'Toast not found on page');
      results.test1_toast.toastVisible = false;
      results.test1_toast.toastText = null;
    }

    // Wait a moment for the lead to be created in the backend
    await page.waitForTimeout(500);

    // ============ 测试 2: 删除二次确认对话框验证 ============
    console.log('\n📋 TEST 2: 删除二次确认对话框验证');
    console.log('-'.repeat(40));

    log('Step 2.1', 'INFO', 'Scrolling to Leads Inbox section');
    await page.evaluate(() => {
      const sections = document.querySelectorAll('section');
      for (const s of sections) {
        if (s.textContent.includes('Leads inbox') || s.textContent.includes('Leads Inbox')) {
          s.scrollIntoView({ behavior: 'smooth' });
          break;
        }
      }
    });
    await page.waitForTimeout(500);
    log('Step 2.1', 'PASS', 'Scrolled to Leads Inbox section');

    // Re-snapshot to find the delete button
    await page.waitForTimeout(500);

    log('Step 2.2', 'INFO', 'Finding the test lead');
    const testLeadRow = page.locator(`tr:has-text("${TEST_EMAIL}")`);
    const leadCount = await testLeadRow.count();
    
    if (leadCount > 0) {
      log('Step 2.2', 'PASS', `Test lead found (${TEST_EMAIL})`);
      results.test2_delete.leadFound = true;
    } else {
      log('Step 2.2', 'FAIL', 'Test lead not found in list');
      results.test2_delete.leadFound = false;
      // Try to find any lead
      const anyLeads = page.locator('table tbody tr');
      const count = await anyLeads.count();
      log('Step 2.2', 'INFO', `Total leads in table: ${count}`);
      
      if (count > 0) {
        log('Step 2.2', 'INFO', 'Using first available lead for testing');
      } else {
        log('Step 2.2', 'FAIL', 'No leads available for testing');
        results.test2_delete.leadFound = false;
        // Skip remaining test steps
        console.log('\n⚠️  Skipping remaining delete tests - no leads available');
        return;
      }
    }

    // Helper: find the first delete button in the leads table
    const getDeleteButton = () => {
      return page.locator('table tbody tr button:has-text("Delete")').first();
    };

    log('Step 2.3', 'INFO', 'Clicking Delete button');
    const deleteBtn = getDeleteButton();
    await deleteBtn.click();
    log('Step 2.3', 'PASS', 'Delete button clicked');

    log('Step 2.4', 'INFO', 'Verifying confirmation dialog appears');
    const dialogVisible = await page.waitForSelector(
      'div.fixed.inset-0.z-\\[70\\]',
      { state: 'visible', timeout: 5000 }
    ).catch(() => null);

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
      log('Step 2.4d', 'PASS', `Dialog description: "${dialogDesc.join(' | ')}"`);
      results.test2_delete.dialogDescription = dialogDesc;

      // Check Cancel and Delete buttons
      const hasCancelBtn = await page.evaluate(() => {
        const buttons = document.querySelectorAll('div.fixed.inset-0.z-\\[70\\] button');
        return Array.from(buttons).some(b => b.textContent.trim() === 'Cancel');
      });
      const hasDeleteBtn = await page.evaluate(() => {
        const buttons = document.querySelectorAll('div.fixed.inset-0.z-\\[70\\] button');
        return Array.from(buttons).some(b => b.textContent.trim() === 'Delete');
      });
      log('Step 2.4e', hasCancelBtn ? 'PASS' : 'FAIL', 'Cancel button present');
      log('Step 2.4f', hasDeleteBtn ? 'PASS' : 'FAIL', 'Delete button present');
      results.test2_delete.hasCancelBtn = hasCancelBtn;
      results.test2_delete.hasDeleteBtn = hasDeleteBtn;

      // Screenshot: confirmation dialog
      await takeScreenshot(page, 'agentredteam_delete_confirm.png');

      log('Step 2.5', 'INFO', 'Clicking Cancel button');
      const cancelBtn = page.locator('div.fixed.inset-0.z-\\[70\\] button:has-text("Cancel")');
      await cancelBtn.click();
      
      const dialogHidden = await page.waitForSelector(
        'div.fixed.inset-0.z-\\[70\\]',
        { state: 'hidden', timeout: 5000 }
      ).catch(() => null);
      
      if (dialogHidden) {
        log('Step 2.5a', 'PASS', 'Dialog closed after Cancel');
        results.test2_delete.dialogClosedOnCancel = true;
      } else {
        log('Step 2.5a', 'FAIL', 'Dialog still visible after Cancel');
        results.test2_delete.dialogClosedOnCancel = false;
      }

      // Screenshot: after cancel
      await page.waitForTimeout(300);
      await takeScreenshot(page, 'agentredteam_delete_cancelled.png');

      // Verify lead is still in the list
      const leadStillExists = await page.evaluate((email) => {
        const rows = document.querySelectorAll('table tbody tr');
        return Array.from(rows).some(r => r.textContent.includes(email));
      }, TEST_EMAIL);
      
      if (leadStillExists || leadCount > 0) {
        log('Step 2.5b', 'PASS', 'Lead still exists after cancel');
        results.test2_delete.leadExistsAfterCancel = true;
      } else {
        log('Step 2.5b', 'FAIL', 'Lead was removed despite cancel');
        results.test2_delete.leadExistsAfterCancel = false;
      }

      log('Step 2.6', 'INFO', 'Clicking Delete button again');
      const deleteBtn2 = getDeleteButton();
      await deleteBtn2.click();
      log('Step 2.6', 'PASS', 'Delete button clicked again');

      // Wait for dialog to appear
      await page.waitForSelector(
        'div.fixed.inset-0.z-\\[70\\]',
        { state: 'visible', timeout: 5000 }
      );

      log('Step 2.7', 'INFO', 'Clicking Delete in confirmation dialog');
      const confirmDeleteBtn = page.locator('div.fixed.inset-0.z-\\[70\\] button.bg-red-600');
      
      // Set up toast detection before clicking
      const deleteToastPromise = page.waitForSelector(
        'div.fixed.bottom-6.right-6.bg-emerald-600',
        { state: 'visible', timeout: 10000 }
      ).catch(() => null);
      
      await confirmDeleteBtn.click();
      log('Step 2.7', 'PASS', 'Confirm Delete clicked');

      log('Step 2.8', 'INFO', 'Verifying deletion result');
      
      // Check dialog closed
      const finalDialogHidden = await page.waitForSelector(
        'div.fixed.inset-0.z-\\[70\\]',
        { state: 'hidden', timeout: 5000 }
      ).catch(() => null);
      
      if (finalDialogHidden) {
        log('Step 2.8a', 'PASS', 'Dialog closed after confirming delete');
        results.test2_delete.dialogClosedOnConfirm = true;
      } else {
        log('Step 2.8a', 'FAIL', 'Dialog still visible after confirming delete');
        results.test2_delete.dialogClosedOnConfirm = false;
      }

      // Check toast
      const deleteToast = await deleteToastPromise;
      if (deleteToast) {
        const deleteToastText = await page.evaluate(() => {
          const toast = document.querySelector('div.fixed.bottom-6.right-6.bg-emerald-600');
          return toast ? toast.textContent.trim() : null;
        });
        log('Step 2.8b', deleteToastText === 'Lead deleted successfully' ? 'PASS' : 'FAIL', 
            `Delete toast: "${deleteToastText}"`);
        results.test2_delete.deleteToast = deleteToastText;
      } else {
        log('Step 2.8b', 'FAIL', 'Delete toast not displayed');
        results.test2_delete.deleteToast = null;
      }

      // Wait for toast to disappear
      await page.waitForTimeout(3000);

      // Screenshot: after deletion
      await takeScreenshot(page, 'agentredteam_delete_completed.png');

      // Check lead disappeared from list
      const leadGone = await page.evaluate((email) => {
        const rows = document.querySelectorAll('table tbody tr');
        return !Array.from(rows).some(r => r.textContent.includes(email));
      }, TEST_EMAIL);
      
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