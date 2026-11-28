'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const appUrl = `file://${path.resolve(__dirname, '../app/index.html')}`;
const shots = path.resolve(__dirname, '../screenshots');

async function run() {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const pageErrors = [];
  const remoteRequests = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('request', (request) => {
    const url = request.url();
    if (!url.startsWith('file:') && !url.startsWith('http://127.0.0.1')) remoteRequests.push(url);
  });
  await page.goto(appUrl, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.removeItem('homeledger-os.household.v1'));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.balance-value');

  assert.match(await page.title(), /HomeLedger OS/);
  assert.equal(await page.locator('[data-route]').count(), 13, 'all desktop and mobile module links exist');
  assert.match(await page.locator('h1').textContent(), /A clear view of home/);
  assert.ok(Number((await page.locator('#transaction-count').textContent()).trim()) > 30, 'real demo activity is loaded');
  const demoCount = await page.evaluate(() => JSON.parse(localStorage.getItem('homeledger-os.household.v1')).transactions.length);

  await page.locator('#top-add').click();
  await page.locator('#entry-description').fill('QA market basket');
  await page.locator('#entry-amount').fill('23.45');
  await page.locator('#entry-category').selectOption('food');
  await page.locator('#entry-member').selectOption('alex');
  await page.locator('#entry-account').selectOption('checking');
  await page.locator('#drawer-form button[type=submit]').click();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('homeledger-os.household.v1')).transactions.some((item) => item.description === 'QA market basket'));
  let newEntry = await page.evaluate(() => JSON.parse(localStorage.getItem('homeledger-os.household.v1')).transactions.find((item) => item.description === 'QA market basket'));
  const createdId = newEntry.id;

  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.balance-value');
  assert.ok(await page.evaluate((id) => JSON.parse(localStorage.getItem('homeledger-os.household.v1')).transactions.some((item) => item.id === id), createdId), 'transaction persists after reload');
  await page.locator('[data-route="transactions"]').first().click();
  await page.locator('#transaction-search').fill('QA market basket');
  assert.equal(await page.locator('tbody tr').count(), 1, 'transaction search filters the ledger');
  await page.locator(`[data-edit-transaction="${createdId}"]`).click();
  await page.locator('#entry-amount').fill('24.10');
  await page.locator('#drawer-form button[type=submit]').click();
  newEntry = await page.evaluate((id) => JSON.parse(localStorage.getItem('homeledger-os.household.v1')).transactions.find((item) => item.id === id), createdId);
  assert.equal(newEntry.amount, 2410, 'edited amounts are kept in integer cents');
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator(`[data-delete-transaction="${createdId}"]`).click();
  assert.equal(await page.evaluate((id) => JSON.parse(localStorage.getItem('homeledger-os.household.v1')).transactions.some((item) => item.id === id), createdId), false, 'deleting a transaction removes the persisted row');

  await page.locator('[data-route="budget"]').first().click();
  await page.locator('[data-action="edit-budgets"]').click();
  await page.locator('input[name="food"]').fill('900');
  await page.locator('#drawer-form button[type=submit]').click();
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('homeledger-os.household.v1')).budgetHistory['2026-11'].find((line) => line.categoryId === 'food').amount), 90000, 'monthly envelope edits persist as cents');

  await page.locator('[data-route="goals"]').first().click();
  await page.locator('[data-goal-contribution="reserve"]').click();
  await page.locator('#entry-amount').fill('20');
  await page.locator('#drawer-form button[type=submit]').click();
  assert.equal(await page.evaluate(() => window.HomeLedgerFinance.goalBalance(JSON.parse(localStorage.getItem('homeledger-os.household.v1')).goals.find((goal) => goal.id === 'reserve'), JSON.parse(localStorage.getItem('homeledger-os.household.v1')).transactions)), 347000, 'goal progress includes ledger contributions');
  await page.locator('[data-goal-withdraw="reserve"]').click();
  await page.locator('#entry-amount').fill('10');
  await page.locator('#drawer-form button[type=submit]').click();
  assert.equal(await page.evaluate(() => window.HomeLedgerFinance.goalBalance(JSON.parse(localStorage.getItem('homeledger-os.household.v1')).goals.find((goal) => goal.id === 'reserve'), JSON.parse(localStorage.getItem('homeledger-os.household.v1')).transactions)), 346000, 'goal withdrawals reduce the same balance');

  await page.locator('[data-route="bills"]').first().click();
  await page.locator('[data-pay-bill="rent"]').click();
  assert.ok(await page.locator('[data-unpay-bill="rent"]').count(), 'bill payment creates a reconciled paid state');
  assert.ok(await page.evaluate(() => JSON.parse(localStorage.getItem('homeledger-os.household.v1')).transactions.some((item) => item.billId === 'rent' && item.billCycle === '2026-12')));
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('[data-unpay-bill="rent"]').click();
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('homeledger-os.household.v1')).transactions.some((item) => item.billId === 'rent' && item.billCycle === '2026-12')), false, 'undo removes the linked bill expense');

  await page.locator('[data-route="reports"]').first().click();
  assert.equal(await page.locator('.chart-svg').count(), 1, 'financial reports show a live cashflow chart');
  await page.locator('[data-route="overview"]:visible').first().click();
  await page.locator('[data-focus-category="food"]').click();
  assert.equal(await page.locator('#page-label').textContent(), 'Budget planner', 'orbit category nodes open the focused budget workspace');
  assert.match(await page.locator('h1').textContent(), /Food & market, in focus/);
  await page.locator('[data-action="clear-focus"]').click();
  await page.locator('#command-trigger').click();
  await page.locator('#command-input').fill('Reports');
  await page.locator('#command-input').press('Enter');
  assert.equal(await page.locator('#page-label').textContent(), 'Financial reports', 'Ctrl+K command palette navigates to a workspace');

  for (const [route, label] of [['categories', 'Categories'], ['household', 'Household members']]) {
    await page.locator(`[data-route="${route}"]:visible`).first().click();
    assert.equal(await page.locator('#page-label').textContent(), label, `${route} navigation opens its working module`);
  }
  await page.locator('[data-route="categories"]:visible').first().click();
  await page.locator('[data-action="add-category"]').click();
  await page.locator('#category-name').fill('QA seasonal');
  await page.locator('#drawer-form button[type=submit]').click();
  assert.ok(await page.getByText('QA seasonal', { exact: true }).count(), 'new category can be created');
  const newCategoryId = await page.evaluate(() => JSON.parse(localStorage.getItem('homeledger-os.household.v1')).categories.find((item) => item.name === 'QA seasonal').id);
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator(`[data-delete-category="${newCategoryId}"]`).click();
  assert.equal(await page.evaluate((id) => JSON.parse(localStorage.getItem('homeledger-os.household.v1')).categories.some((item) => item.id === id), newCategoryId), false, 'unused categories can be removed with their zero allocation');
  await page.locator('[data-route="household"]:visible').first().click();
  await page.locator('[data-action="add-member"]').click();
  await page.locator('#member-name').fill('Jamie Harper');
  await page.locator('#drawer-form button[type=submit]').click();
  const newMemberId = await page.evaluate(() => JSON.parse(localStorage.getItem('homeledger-os.household.v1')).members.find((item) => item.name === 'Jamie Harper').id);
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator(`[data-delete-member="${newMemberId}"]`).click();
  assert.equal(await page.evaluate((id) => JSON.parse(localStorage.getItem('homeledger-os.household.v1')).members.some((item) => item.id === id), newMemberId), false, 'unused household members can be removed');

  await page.locator('[data-route="bills"]:visible').first().click();
  await page.locator('[data-action="add-bill"]').first().click();
  await page.locator('#bill-name').fill('QA yearly service');
  await page.locator('#bill-amount').fill('35');
  await page.locator('#bill-due').fill('2026-12-29');
  await page.locator('#drawer-form button[type=submit]').click();
  const qaBill = await page.evaluate(() => JSON.parse(localStorage.getItem('homeledger-os.household.v1')).bills.find((item) => item.name === 'QA yearly service'));
  assert.ok(qaBill, 'recurring bill can be added');
  await page.locator(`[data-edit-bill="${qaBill.id}"]`).click();
  await page.locator('#bill-amount').fill('36');
  await page.locator('#drawer-form button[type=submit]').click();
  assert.equal(await page.evaluate((id) => JSON.parse(localStorage.getItem('homeledger-os.household.v1')).bills.find((item) => item.id === id).amount, qaBill.id), 3600, 'bill schedule edits persist');
  await page.locator(`[data-edit-bill="${qaBill.id}"]`).click();
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('#drawer-delete').click();
  assert.equal(await page.evaluate((id) => JSON.parse(localStorage.getItem('homeledger-os.household.v1')).bills.some((item) => item.id === id), qaBill.id), false, 'recurring bills can be removed');

  await page.locator('[data-route="settings"]').first().click();
  const downloadWait = page.waitForEvent('download');
  await page.locator('[data-action="export-data"]').click();
  const download = await downloadWait;
  const backupPath = path.join('/tmp', download.suggestedFilename());
  await download.saveAs(backupPath);
  await page.locator('#setting-currency').selectOption('EUR');
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('#import-file').setInputFiles(backupPath);
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('homeledger-os.household.v1')).settings.currency === 'USD');
  assert.ok(await page.evaluate(() => JSON.parse(localStorage.getItem('homeledger-os.household.v1')).transactions.length > 35), 'backup import restores the exported ledger');

  await page.locator('#setting-period').selectOption('5');
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('homeledger-os.household.v1')).settings.periodStart), 5, 'monthly period preference persists');
  assert.equal(await page.evaluate(() => window.HomeLedgerFinance.monthKey('2026-11-03', 5)), '2026-10', 'period start shifts early dates into the prior budget period');

  for (const viewport of [{ width: 1440, height: 900 }, { width: 1024, height: 768 }, { width: 768, height: 1024 }, { width: 390, height: 844 }, { width: 360, height: 800 }, { width: 430, height: 932 }]) {
    await page.setViewportSize(viewport);
    await page.locator('[data-route="overview"]:visible').first().click();
    const width = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth }));
    assert.ok(width.document <= width.viewport + 1, `no page overflow at ${viewport.width} × ${viewport.height}: ${JSON.stringify(width)}`);
  }
  await page.locator('#mobile-more').click();
  await page.locator('#overlay-root [data-route="settings"]').click();
  assert.equal(await page.locator('#page-label').textContent(), 'Settings', 'mobile More menu reaches secondary modules');
  await page.locator('#mobile-nav-add').click();
  assert.ok(await page.locator('.drawer.mobile-sheet').count(), 'mobile quick capture opens as a bottom sheet');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.drawer').count(), 0, 'mobile transaction sheet closes with Escape');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), true, 'reduced motion preference reaches the app');
  assert.deepEqual(pageErrors, [], `no browser runtime errors: ${pageErrors.join('; ')}`);
  assert.deepEqual(remoteRequests, [], `the app makes no remote requests: ${remoteRequests.join(', ')}`);

  await page.setViewportSize({ width: 1440, height: 900 });
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('[data-route="settings"]:visible').first().click();
  await page.locator('[data-action="reset-data"]').click();
  await page.waitForFunction((count) => JSON.parse(localStorage.getItem('homeledger-os.household.v1')).transactions.length === count, demoCount);
  await page.waitForTimeout(3400);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator('[data-route="overview"]:visible').first().click();
  await page.screenshot({ path: path.join(shots, '1-living-orbit.jpg'), type: 'jpeg', quality: 77 });
  await page.locator('[data-route="budget"]:visible').first().click();
  await page.screenshot({ path: path.join(shots, '2-budget-workspace.jpg'), type: 'jpeg', quality: 77 });
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.locator('[data-route="transactions"]:visible').first().click();
  await page.screenshot({ path: path.join(shots, '3-transaction-ledger.jpg'), type: 'jpeg', quality: 77 });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('[data-route="overview"]:visible').first().click();
  await page.screenshot({ path: path.join(shots, '4-mobile-orbit.jpg'), type: 'jpeg', quality: 77 });

  console.log(JSON.stringify({ result: 'PASS', tested: ['direct file open', 'transaction add/edit/delete/search', 'local persistence', 'budget allocation and category focus', 'goal contribution/withdrawal', 'bill payment and recurring bill CRUD', 'reports', 'category/member CRUD', 'command palette', 'mobile navigation and capture sheet', 'backup export/import', 'budget-period setting', 'six viewport overflow checks', 'reduced motion', 'zero external requests', 'four real screenshots'], pageErrors, remoteRequests }));
  await browser.close();
}

run().catch((error) => { console.error(error); process.exitCode = 1; });
