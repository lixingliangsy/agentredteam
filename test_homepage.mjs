import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const URL = 'http://localhost:3000';
const SCREENSHOT_PATH = path.join(__dirname, 'agentredteam_homepage.png');

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const results = {
  url: URL,
  timestamp: new Date().toISOString(),
  sections: {},
  consoleErrors: [],
  consoleWarnings: [],
  pageInfo: {},
  summary: { passed: 0, failed: 0, warnings: 0 }
};

function checkSection(name, checks) {
  const passed = checks.filter(c => c.ok).length;
  const total = checks.length;
  const status = passed === total ? 'PASS' : passed === 0 ? 'FAIL' : 'PARTIAL';
  if (status === 'PASS') results.summary.passed++;
  else if (status === 'FAIL') results.summary.failed++;
  else results.summary.warnings++;
  
  results.sections[name] = {
    status,
    passed,
    total,
    details: checks.map(c => ({ name: c.name, ok: c.ok, detail: c.detail || '' }))
  };
  return results.sections[name];
}

async function main() {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-gpu',
      '--disable-logging',
      '--log-level=3',
      '--disable-features=Logging,MediaRouter,TranslateUI',
      '--disable-background-networking',
      '--disable-component-update',
      '--disable-default-apps',
      '--disable-extensions',
      '--disable-sync',
      '--metrics-recording-only',
      '--mute-audio',
      '--headless=new'
    ]
  });

  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 }
  });

  page.on('console', msg => {
    const text = msg.text();
    if (msg.type() === 'error') {
      results.consoleErrors.push({ type: msg.type(), text, timestamp: new Date().toISOString() });
    } else if (msg.type() === 'warning') {
      results.consoleWarnings.push({ type: msg.type(), text, timestamp: new Date().toISOString() });
    }
  });

  page.on('pageerror', err => {
    results.consoleErrors.push({ type: 'pageerror', text: err.message, timestamp: new Date().toISOString() });
  });

  console.log('Navigating to', URL);
  const response = await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
  results.pageInfo.statusCode = response.status();
  results.pageInfo.statusText = response.statusText();
  results.pageInfo.finalUrl = response.url();

  await sleep(2000);

  results.pageInfo.title = await page.title();
  results.pageInfo.bodyTextLength = (await page.evaluate(() => document.body.innerText)).length;

  const allChecks = [];

  // 1. Header 导航栏
  console.log('Verifying Header...');
  const headerChecks = await page.evaluate(() => {
    const checks = [];
    const header = document.querySelector('header');
    checks.push({ name: 'Header exists', ok: !!header, detail: header ? 'Found' : 'Not found' });
    
    if (header) {
      const logoLink = header.querySelector('a[href="#top"]');
      checks.push({ name: 'Logo/Brand', ok: !!logoLink, detail: logoLink ? logoLink.textContent.trim() : 'Not found' });
      
      const navLinks = header.querySelectorAll('nav a');
      checks.push({ name: 'Navigation links', ok: navLinks.length >= 5, detail: `${navLinks.length} links found` });
      
      const ctaButtons = header.querySelectorAll('a[href="#signup"]');
      checks.push({ name: 'CTA buttons', ok: ctaButtons.length >= 2, detail: `${ctaButtons.length} CTA buttons found` });
      
      const mobileMenu = header.querySelector('button[aria-label="Menu"]');
      checks.push({ name: 'Mobile menu button', ok: !!mobileMenu, detail: mobileMenu ? 'Found' : 'Not found' });
    }
    return checks;
  });
  checkSection('Header 导航栏', headerChecks);
  allChecks.push(...headerChecks);

  // 2. Hero 区块
  console.log('Verifying Hero...');
  const heroChecks = await page.evaluate(() => {
    const checks = [];
    const hero = document.querySelector('#top');
    checks.push({ name: 'Hero section exists', ok: !!hero, detail: hero ? 'Found' : 'Not found' });
    
    if (hero) {
      const h1 = hero.querySelector('h1');
      checks.push({ name: 'Hero title (H1)', ok: !!h1, detail: h1 ? h1.textContent.trim().substring(0, 60) : 'Not found' });
      
      const desc = hero.querySelector('p');
      checks.push({ name: 'Hero description', ok: !!desc, detail: desc ? desc.textContent.trim().substring(0, 80) : 'Not found' });
      
      const ctaButtons = hero.querySelectorAll('a, button');
      checks.push({ name: 'Hero CTA buttons', ok: ctaButtons.length >= 2, detail: `${ctaButtons.length} buttons found` });
      
      const demoCard = hero.querySelector('button.group');
      checks.push({ name: 'Demo preview card', ok: !!demoCard, detail: demoCard ? 'Found' : 'Not found' });
    }
    return checks;
  });
  checkSection('Hero 区块', heroChecks);
  allChecks.push(...heroChecks);

  // 3. Stats 区块
  console.log('Verifying Stats...');
  const statsChecks = await page.evaluate(() => {
    const checks = [];
    const statsSection = document.querySelector('section.bg-slate-950');
    checks.push({ name: 'Stats section exists', ok: !!statsSection, detail: statsSection ? 'Found' : 'Not found' });
    
    if (statsSection) {
      const statNumbers = statsSection.querySelectorAll('.text-3xl');
      checks.push({ name: 'Stat count visible', ok: statNumbers.length >= 4, detail: `${statNumbers.length} stat numbers found` });
      
      const statLabels = statsSection.querySelectorAll('.text-slate-400');
      checks.push({ name: 'Stat labels visible', ok: statLabels.length >= 4, detail: `${statLabels.length} labels found` });
    }
    return checks;
  });
  checkSection('Stats 区块', statsChecks);
  allChecks.push(...statsChecks);

  // 4. Features 区块
  console.log('Verifying Features...');
  const featuresChecks = await page.evaluate(() => {
    const checks = [];
    const featuresSection = document.querySelector('#features');
    checks.push({ name: 'Features section exists', ok: !!featuresSection, detail: featuresSection ? 'Found' : 'Not found' });
    
    if (featuresSection) {
      const featureCards = featuresSection.querySelectorAll('.rounded-2xl');
      checks.push({ name: 'Feature cards', ok: featureCards.length >= 3, detail: `${featureCards.length} cards found` });
      
      const featureHeadings = featuresSection.querySelectorAll('h3');
      checks.push({ name: 'Feature titles', ok: featureHeadings.length >= 3, detail: `${featureHeadings.length} titles found` });
      
      const featureIcons = featuresSection.querySelectorAll('.w-12.h-12');
      checks.push({ name: 'Feature icons', ok: featureIcons.length >= 3, detail: `${featureIcons.length} icons found` });
    }
    return checks;
  });
  checkSection('Features 区块', featuresChecks);
  allChecks.push(...featuresChecks);

  // 5. How-it-works 区块
  console.log('Verifying How-it-works...');
  const howChecks = await page.evaluate(() => {
    const checks = [];
    const howSection = document.querySelector('#how');
    checks.push({ name: 'How it works section exists', ok: !!howSection, detail: howSection ? 'Found' : 'Not found' });
    
    if (howSection) {
      const steps = howSection.querySelectorAll('.bg-white.rounded-2xl');
      checks.push({ name: 'Step cards', ok: steps.length >= 3, detail: `${steps.length} steps found` });
      
      const stepNumbers = howSection.querySelectorAll('.w-10.h-10');
      checks.push({ name: 'Step numbers', ok: stepNumbers.length >= 3, detail: `${stepNumbers.length} numbered circles found` });
      
      const stepHeadings = howSection.querySelectorAll('h3');
      checks.push({ name: 'Step titles', ok: stepHeadings.length >= 3, detail: `${stepHeadings.length} titles found` });
    }
    return checks;
  });
  checkSection('How-it-works 区块', howChecks);
  allChecks.push(...howChecks);

  // 6. Studio 区块
  console.log('Verifying Studio...');
  const studioChecks = await page.evaluate(() => {
    const checks = [];
    const studioSection = document.querySelector('#studio');
    checks.push({ name: 'Studio section exists', ok: !!studioSection, detail: studioSection ? 'Found' : 'Not found' });
    
    if (studioSection) {
      const forms = studioSection.querySelectorAll('form');
      checks.push({ name: 'Studio form', ok: forms.length >= 1, detail: `${forms.length} form found` });
      
      const inputs = studioSection.querySelectorAll('input, select, textarea');
      checks.push({ name: 'Form inputs', ok: inputs.length >= 3, detail: `${inputs.length} inputs found` });
      
      const submitBtn = studioSection.querySelectorAll('button[type="submit"]');
      checks.push({ name: 'Submit button', ok: submitBtn.length >= 1, detail: `${submitBtn.length} submit buttons found` });
      
      const resultArea = studioSection.querySelector('pre');
      checks.push({ name: 'Result area', ok: !!resultArea, detail: resultArea ? 'Found' : 'Not found' });
      
      const modeCheckboxes = studioSection.querySelectorAll('input[type="checkbox"]');
      checks.push({ name: 'Mode checkboxes', ok: modeCheckboxes.length >= 1, detail: `${modeCheckboxes.length} checkboxes found` });
    }
    return checks;
  });
  checkSection('Studio 区块', studioChecks);
  allChecks.push(...studioChecks);

  // 7. Testimonials 区块
  console.log('Verifying Testimonials...');
  const testChecks = await page.evaluate(() => {
    const checks = [];
    const testSection = document.querySelector('#testimonials');
    checks.push({ name: 'Testimonials section exists', ok: !!testSection, detail: testSection ? 'Found' : 'Not found' });
    
    if (testSection) {
      const cards = testSection.querySelectorAll('.bg-white.rounded-2xl');
      checks.push({ name: 'Testimonial cards', ok: cards.length >= 3, detail: `${cards.length} cards found` });
      
      const quotes = testSection.querySelectorAll('p');
      checks.push({ name: 'Quote text present', ok: quotes.length >= 3, detail: `${quotes.length} paragraphs found` });
    }
    return checks;
  });
  checkSection('Testimonials 区块', testChecks);
  allChecks.push(...testChecks);

  // 8. Pricing 区块
  console.log('Verifying Pricing...');
  const priceChecks = await page.evaluate(() => {
    const checks = [];
    const priceSection = document.querySelector('#pricing');
    checks.push({ name: 'Pricing section exists', ok: !!priceSection, detail: priceSection ? 'Found' : 'Not found' });
    
    if (priceSection) {
      const tiers = priceSection.querySelectorAll('.rounded-2xl');
      checks.push({ name: 'Pricing tiers', ok: tiers.length >= 3, detail: `${tiers.length} tiers found` });
      
      const priceValues = priceSection.querySelectorAll('.text-4xl');
      checks.push({ name: 'Price values', ok: priceValues.length >= 3, detail: `${priceValues.length} price values found` });
      
      const popularBadge = priceSection.querySelector('.bg-indigo-600');
      checks.push({ name: 'Most popular badge', ok: !!popularBadge, detail: popularBadge ? 'Found' : 'Not found' });
    }
    return checks;
  });
  checkSection('Pricing 区块', priceChecks);
  allChecks.push(...priceChecks);

  // 9. FAQ 区块
  console.log('Verifying FAQ...');
  const faqChecks = await page.evaluate(() => {
    const checks = [];
    const faqSection = document.querySelector('#faq');
    checks.push({ name: 'FAQ section exists', ok: !!faqSection, detail: faqSection ? 'Found' : 'Not found' });
    
    if (faqSection) {
      const faqItems = faqSection.querySelectorAll('details.acc');
      checks.push({ name: 'FAQ items', ok: faqItems.length >= 3, detail: `${faqItems.length} FAQ items found` });
      
      const summaries = faqSection.querySelectorAll('summary');
      checks.push({ name: 'FAQ questions', ok: summaries.length >= 3, detail: `${summaries.length} questions found` });
    }
    return checks;
  });
  checkSection('FAQ 区块', faqChecks);
  allChecks.push(...faqChecks);

  // 10. Signup 区块
  console.log('Verifying Signup...');
  const signupChecks = await page.evaluate(() => {
    const checks = [];
    const signupSection = document.querySelector('#signup');
    checks.push({ name: 'Signup section exists', ok: !!signupSection, detail: signupSection ? 'Found' : 'Not found' });
    
    if (signupSection) {
      const signupForm = signupSection.querySelector('form');
      checks.push({ name: 'Signup form', ok: !!signupForm, detail: signupForm ? 'Found' : 'Not found' });
      
      const emailInput = signupSection.querySelector('input[type="email"]');
      checks.push({ name: 'Email input', ok: !!emailInput, detail: emailInput ? 'Found' : 'Not found' });
      
      const signupBtn = signupSection.querySelector('button[type="submit"]');
      checks.push({ name: 'Signup button', ok: !!signupBtn, detail: signupBtn ? (signupBtn.textContent.trim()) : 'Not found' });
    }
    return checks;
  });
  checkSection('Signup 区块', signupChecks);
  allChecks.push(...signupChecks);

  // 11. Leads Inbox 区块
  console.log('Verifying Leads Inbox...');
  const leadsChecks = await page.evaluate(() => {
    const checks = [];
    const section = document.querySelector('.pb-16');
    checks.push({ name: 'Leads Inbox section exists', ok: !!section, detail: section ? 'Found' : 'Not found' });
    
    if (section) {
      const heading = section.querySelector('h3');
      checks.push({ name: 'Leads inbox heading', ok: !!heading && heading.textContent.includes('Leads'), detail: heading ? heading.textContent.trim() : 'Not found' });
      
      const table = section.querySelector('table');
      checks.push({ name: 'Leads table', ok: !!table, detail: table ? 'Found' : 'Not found' });
      
      const filterInputs = section.querySelectorAll('input, select');
      checks.push({ name: 'Filter controls', ok: filterInputs.length >= 2, detail: `${filterInputs.length} filter controls found` });
    }
    return checks;
  });
  checkSection('Leads Inbox 区块', leadsChecks);
  allChecks.push(...leadsChecks);

  // 12. Footer 区块
  console.log('Verifying Footer...');
  const footerChecks = await page.evaluate(() => {
    const checks = [];
    const footer = document.querySelector('footer');
    checks.push({ name: 'Footer exists', ok: !!footer, detail: footer ? 'Found' : 'Not found' });
    
    if (footer) {
      const footerCols = footer.querySelectorAll('.flex.flex-col.gap-2');
      checks.push({ name: 'Footer columns', ok: footerCols.length >= 3, detail: `${footerCols.length} columns found` });
      
      const footerLinks = footer.querySelectorAll('a');
      checks.push({ name: 'Footer links', ok: footerLinks.length >= 5, detail: `${footerLinks.length} links found` });
      
      const copyright = footer.querySelector('.text-slate-400');
      checks.push({ name: 'Copyright notice', ok: !!copyright, detail: copyright ? copyright.textContent.trim() : 'Not found' });
    }
    return checks;
  });
  checkSection('Footer 区块', footerChecks);
  allChecks.push(...footerChecks);

  // Additional checks
  console.log('Running additional checks...');
  
  // Check for critical CSS
  const cssChecks = await page.evaluate(() => {
    const checks = [];
    const allStyles = document.querySelectorAll('style, link[rel="stylesheet"]');
    checks.push({ name: 'Stylesheets loaded', ok: allStyles.length >= 0, detail: `${allStyles.length} style elements found` });
    
    const bodyBg = window.getComputedStyle(document.body).backgroundColor;
    checks.push({ name: 'Body background', ok: bodyBg !== 'transparent', detail: bodyBg });
    
    const allImages = document.querySelectorAll('img');
    checks.push({ name: 'Images', ok: true, detail: `${allImages.length} images found (non-critical)` });
    
    const viewport = { width: window.innerWidth, height: window.innerHeight };
    checks.push({ name: 'Viewport', ok: viewport.width > 0, detail: `${viewport.width}x${viewport.height}` });
    
    return checks;
  });

  // Console error summary
  const criticalErrors = results.consoleErrors.filter(e => 
    e.text.includes('TypeError') || 
    e.text.includes('ReferenceError') || 
    e.text.includes('SyntaxError') ||
    e.text.includes('Unhandled')
  );

  results.pageInfo.criticalConsoleErrors = criticalErrors.length;
  results.pageInfo.totalConsoleErrors = results.consoleErrors.length;
  results.pageInfo.totalConsoleWarnings = results.consoleWarnings.length;

  // Take full page screenshot
  console.log('Taking full page screenshot...');
  await page.screenshot({
    path: SCREENSHOT_PATH,
    fullPage: true,
    type: 'png'
  });
  results.pageInfo.screenshotPath = SCREENSHOT_PATH;

  // Final summary
  const totalChecks = allChecks.length;
  const passedChecks = allChecks.filter(c => c.ok).length;
  const failedChecks = totalChecks - passedChecks;

  results.summary.totalChecks = totalChecks;
  results.summary.passedChecks = passedChecks;
  results.summary.failedChecks = failedChecks;
  results.summary.passRate = `${((passedChecks / totalChecks) * 100).toFixed(1)}%`;

  await browser.close();

  console.log('\n=== TEST REPORT ===');
  console.log(`URL: ${results.url}`);
  console.log(`Status: ${results.pageInfo.statusCode} ${results.pageInfo.statusText}`);
  console.log(`Title: ${results.pageInfo.title}`);
  console.log(`\nOverall: ${results.summary.passedChecks}/${results.summary.totalChecks} passed (${results.summary.passRate})`);
  console.log(`Critical errors: ${results.pageInfo.criticalConsoleErrors}`);
  console.log(`\nSections:`);
  
  for (const [name, data] of Object.entries(results.sections)) {
    console.log(`  ${name}: ${data.status} (${data.passed}/${data.total})`);
    for (const d of data.details) {
      if (!d.ok) {
        console.log(`    ❌ ${d.name}: ${d.detail}`);
      }
    }
  }

  if (criticalErrors.length > 0) {
    console.log('\n⚠️  CRITICAL CONSOLE ERRORS:');
    for (const err of criticalErrors) {
      console.log(`  - [${err.type}] ${err.text.substring(0, 200)}`);
    }
  }

  if (results.consoleWarnings.length > 0) {
    console.log(`\n⚠️  Console warnings (${results.consoleWarnings.length}):`);
    for (const w of results.consoleWarnings.slice(0, 10)) {
      console.log(`  - ${w.text.substring(0, 150)}`);
    }
    if (results.consoleWarnings.length > 10) {
      console.log(`  ... and ${results.consoleWarnings.length - 10} more`);
    }
  }

  console.log(`\nScreenshot saved to: ${SCREENSHOT_PATH}`);

  // Write detailed report
  fs.writeFileSync('test_report.json', JSON.stringify(results, null, 2));
  console.log('Detailed report saved to: test_report.json');
}

main().catch(err => {
  console.error('Test failed with error:', err);
  process.exit(1);
});