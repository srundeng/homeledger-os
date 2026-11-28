'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const appUrl = `file://${path.resolve(__dirname, '../app/index.html')}`;
const screenshotDir = path.resolve(__dirname, '../qa/screenshots/r2-1');
const routes = ['overview', 'transactions', 'budget', 'bills', 'goals', 'reports'];
const desktopWidths = [{ width: 1440, height: 900 }, { width: 1280, height: 800 }, { width: 1024, height: 768 }];
const mobileWidths = [{ width: 360, height: 800 }, { width: 390, height: 844 }, { width: 430, height: 932 }];
let openBrowser;

async function gotoRoute(page, route) {
  await page.evaluate((next) => { location.hash = `#/${next}`; }, route);
  await page.waitForFunction((next) => document.querySelector('#page-label')?.textContent === ({ overview: 'Overview', transactions: 'Transactions', budget: 'Budget planner', bills: 'Bills & calendar', goals: 'Savings goals', reports: 'Financial reports' })[next], route);
  await page.waitForTimeout(35);
}

async function pageMetrics(page) {
  return page.evaluate(() => {
    const content = document.querySelector('.page-content');
    const heading = content.querySelector('.page-heading');
    const rail = document.querySelector('.intelligence');
    const sidebar = document.querySelector('.sidebar');
    const contentRect = content.getBoundingClientRect();
    const railRect = rail.getBoundingClientRect();
    const nav = document.querySelector('.mobile-nav');
    return {
      viewport: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      scrollY,
      headingTop: heading.getBoundingClientRect().top,
      headingBottom: heading.getBoundingClientRect().bottom,
      sidebarWidth: parseFloat(getComputedStyle(sidebar).width),
      content: { left: contentRect.left, right: contentRect.right, top: contentRect.top, height: contentRect.height, width: contentRect.width },
      rail: { left: railRect.left, top: railRect.top, width: railRect.width },
      mobileNavTop: nav.getBoundingClientRect().top,
      h1: content.querySelector('h1')?.innerText,
    };
  });
}

async function run() {
  fs.mkdirSync(screenshotDir, { recursive: true });
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  openBrowser = browser;
  const context = await browser.newContext({ acceptDownloads: true, reducedMotion: 'reduce', viewport: desktopWidths[0] });
  await context.setOffline(true);
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  const consoleWarnings = [];
  const failedRequests = [];
  const externalRequests = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
    if (message.type() === 'warning') consoleWarnings.push(message.text());
  });
  page.on('requestfailed', (request) => failedRequests.push(`${request.url()}: ${request.failure()?.errorText || 'failed'}`));
  page.on('request', (request) => { if (!request.url().startsWith('file:')) externalRequests.push(request.url()); });

  await page.goto(appUrl, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.removeItem('homeledger-os.household.v1'));
  await page.evaluate(() => localStorage.removeItem('homeledger-os.view-month.v1'));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.page-heading h1');
  const baseline = await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('homeledger-os.household.v1'));
    const finance = window.HomeLedgerFinance;
    return {
      month: finance.totals(data.transactions, '2026-11'),
      budget: finance.budgetSummary(data.budgets, data.transactions, data.categories, '2026-11'),
      goalTotal: data.goals.reduce((sum, goal) => sum + finance.goalBalance(goal, data.transactions), 0),
      transactionCount: data.transactions.length,
    };
  });
  assert.deepEqual({ income: baseline.month.income, expenses: baseline.month.expenses }, { income: 845000, expenses: 417890 });
  assert.deepEqual({ planned: baseline.budget.planned, spent: baseline.budget.spent, remaining: baseline.budget.remaining }, { planned: 507000, spent: 417890, remaining: 89110 });
  assert.equal(baseline.goalTotal, 653000);

  const desktopLayout = [];
  for (const viewport of desktopWidths) {
    await page.setViewportSize(viewport);
    for (const route of routes) {
      await gotoRoute(page, route);
      const metrics = await pageMetrics(page);
      assert.equal(metrics.scrollWidth, viewport.width, `${route}: no document overflow at ${viewport.width}px`);
      assert.ok(metrics.headingTop >= 60 && metrics.headingBottom < viewport.height, `${route}: heading is visible at scroll zero (${JSON.stringify(metrics)})`);
      if (viewport.width >= 1200) {
        assert.equal(metrics.sidebarWidth, 248, `desktop sidebar retains intended width at ${viewport.width}px`);
        assert.ok(metrics.content.right < metrics.rail.left, `${route}: intelligence rail stays beside and clear of content`);
      } else {
        assert.equal(metrics.sidebarWidth, 68, '1024px layout uses the compact tablet sidebar');
        assert.ok(metrics.rail.top >= metrics.content.top + await page.locator('.page-content').evaluate((node) => node.getBoundingClientRect().height), `${route}: intelligence rail moves below central content at 1024px`);
      }
      assert.equal(metrics.scrollY, 0, `${route}: route starts at scroll position zero`);
      desktopLayout.push({ viewport: viewport.width, route });
    }
  }

  const mobileLayout = [];
  for (const viewport of mobileWidths) {
    await page.setViewportSize(viewport);
    for (const route of routes) {
      await gotoRoute(page, route);
      const metrics = await pageMetrics(page);
      assert.equal(metrics.scrollWidth, viewport.width, `${route}: no document overflow at ${viewport.width}px`);
      assert.ok(metrics.headingTop >= 45 && metrics.headingBottom < viewport.height, `${route}: complete heading visible at initial position`);
      assert.equal(metrics.scrollY, 0, `${route}: mobile navigation starts at the top`);
      assert.ok(await page.locator('.mobile-nav').isVisible(), 'bottom navigation remains available');
      const metricGrid = page.locator('.summary-grid, .stat-strip').first();
      assert.ok(await metricGrid.count(), `${route}: financial summary metrics are present`);
      assert.equal(await metricGrid.evaluate((node) => getComputedStyle(node).gridTemplateColumns.split(' ').length), 2, `${route}: summary metrics use two mobile columns`);
      if (route === 'overview') {
        assert.deepEqual(await page.locator('.mobile-nav small').allTextContents(), ['Orbit', 'Ledger', 'Budget', 'Bills', 'Savings'], 'mobile nav matches the five approved destinations');
        assert.equal(await page.locator('.orbit-mobile-node').count(), 6, 'six category nodes surround the balance on mobile');
        assert.ok(await page.locator('.orbit-mobile-ring').isVisible(), 'mobile radial orbit is visible around the core');
        const orbitClearance = await page.locator('.orbit-mobile-node').evaluateAll((nodes) => ({ navTop: document.querySelector('.mobile-nav').getBoundingClientRect().top, nodes: nodes.map((node) => ({ label: node.innerText, bottom: node.getBoundingClientRect().bottom })) }));
        assert.ok(orbitClearance.nodes.every((node) => node.bottom <= orbitClearance.navTop), `all radial labels clear the fixed mobile navigation at ${viewport.width}px: ${JSON.stringify(orbitClearance)}`);
        const touchTarget = await page.locator('.orbit-mobile-node').first().evaluate((node) => ({ width: node.getBoundingClientRect().width, height: node.getBoundingClientRect().height }));
        assert.ok(touchTarget.width >= 44 && touchTarget.height >= 44, 'orbit category targets meet 44px touch target size');
        assert.ok(await page.locator('.orbit-center').isVisible(), 'central household balance remains prominent');
        assert.ok(await page.locator('.orbit-mobile-category').count() + await page.locator('.orbit-mobile-node').count() >= 10, 'categories beyond the six radial nodes remain accessible below');
        await page.locator('[data-orbit-detail="food"]').click();
        assert.equal(await page.locator('.orbit-detail-sheet').isVisible(), true, 'category tap opens a budget detail bottom sheet');
        assert.match(await page.locator('#orbit-detail-title').innerText(), /Food & market/);
        assert.ok((await page.locator('.orbit-detail-sheet').evaluate((node) => node.getBoundingClientRect().height)) <= viewport.height, 'category detail sheet fits the viewport');
        await page.locator('.orbit-detail-sheet [data-close-drawer]').click();
      }
      if (route === 'reports') {
        assert.equal(await page.locator('[data-chart-month]').count(), 6, 'mobile report chart exposes six interactive months');
        assert.ok(await page.locator('.chart-inspect').isVisible(), 'tap-to-inspect details remain visible below the chart');
      }
      mobileLayout.push({ viewport: viewport.width, route });
    }
  }

  await page.setViewportSize(mobileWidths[1]);
  await gotoRoute(page, 'overview');
  for (const [route, label] of [['overview', 'Overview'], ['transactions', 'Transactions'], ['budget', 'Budget planner'], ['bills', 'Bills & calendar'], ['goals', 'Savings goals']]) {
    await page.locator(`.mobile-nav [data-route="${route}"]`).click();
    assert.equal(await page.locator('#page-label').innerText(), label, `${route} mobile navigation opens ${label}`);
  }
  await gotoRoute(page, 'overview');
  await page.locator('#mobile-menu').click();
  assert.ok(await page.locator('#overlay-root [data-route="reports"]').isVisible(), 'secondary mobile menu keeps Reports accessible');
  await page.locator('#overlay-root [data-route="categories"]').click();
  assert.equal(await page.locator('#page-label').innerText(), 'Categories', 'secondary mobile menu navigates to Categories');
  await page.locator('#mobile-capture').click();
  assert.ok(await page.locator('.drawer.mobile-sheet').isVisible(), 'global mobile quick entry remains available outside the five destinations');
  await page.keyboard.press('Escape');

  // Restore desktop, test the complete financial report interaction and ledger-driven recomputation.
  await page.setViewportSize(desktopWidths[0]);
  await gotoRoute(page, 'reports');
  const chartInitial = await page.locator('.chart-svg').evaluate((svg) => ({ box: svg.getBoundingClientRect().toJSON(), viewBox: svg.getAttribute('viewBox') }));
  assert.ok(chartInitial.box.width > 700, 'desktop report chart fills the available report card width');
  assert.ok(chartInitial.box.height >= 280 && chartInitial.box.height <= 320, 'desktop chart uses the intended analytics height');
  assert.match(chartInitial.viewBox, /0 0 \d+ 304$/, 'chart coordinate system is measured from its rendered container');
  const plotSpan = await page.locator('[data-chart-month] circle.chart-point-income').evaluateAll((points) => Math.max(...points.map((point) => Number(point.getAttribute('cx'))) ) - Math.min(...points.map((point) => Number(point.getAttribute('cx')))));
  assert.ok(plotSpan >= (chartInitial.box.width - 86) * .88, 'six chart months use at least 88% of the usable desktop plotting region');
  assert.equal(await page.locator('[data-chart-month]').count(), 6);
  assert.equal(await page.locator('.chart-axis-label').count(), 4, 'chart provides transaction-derived value references');
  assert.equal(await page.locator('[data-report-expense-total]').getAttribute('data-report-expense-total'), '417890');
  assert.equal(await page.locator('[data-report-expense-total]').getAttribute('data-report-category-cents'), '417890', 'all category spend reconciles to the transaction ledger');
  assert.equal(await page.locator('[data-report-category-id="food"] [data-report-category-share]').getAttribute('data-report-category-share'), '25', 'category breakdown shows each category share of expense total');
  assert.equal(await page.locator('[data-report-category-id="utilities"] [data-report-category-share]').getAttribute('data-report-category-share'), '10');
  assert.equal(await page.locator('.report-plan-row').count(), 10, 'plan-versus-actual includes all budget allocations');
  assert.match(await page.locator('[data-chart-month="2026-06"]').getAttribute('aria-label'), /no income or expense transactions/);
  await page.locator('[data-chart-month="2026-06"]').click();
  assert.match(await page.locator('#chart-inspect').innerText(), /no income or expense transactions recorded/);
  assert.equal(await page.evaluate(() => localStorage.getItem('homeledger-os.view-month.v1')), '2026-06', 'chart month selection persists locally');
  await gotoRoute(page, 'budget');
  assert.match(await page.locator('.stat-strip .stat-chip').nth(1).innerText(), /Spent so far\s*\$0\.00/);
  assert.match(await page.locator('.stat-strip .stat-chip').nth(2).innerText(), /\$5,070\.00/);
  await gotoRoute(page, 'reports');
  assert.equal(await page.locator('[data-report-expense-total]').getAttribute('data-report-expense-total'), '0', 'Reports use the selected empty month');
  assert.equal(await page.locator('[data-report-expense-total]').getAttribute('data-report-category-cents'), '0');
  await gotoRoute(page, 'overview');
  assert.equal(await page.locator('#month-select').inputValue(), '2026-06', 'route navigation preserves selected month');
  assert.equal((await page.locator('.summary-value').nth(0).innerText()).split('\n')[0], '$0.00', 'selected month overview totals use the selected month');
  assert.match(await page.locator('.activity-mini .card-head p').innerText(), /all time/, 'recent activity is explicitly identified as all-time');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.page-heading h1');
  assert.equal(await page.locator('#month-select').inputValue(), '2026-06', 'selected financial period survives reload');
  await page.evaluate(() => localStorage.setItem('homeledger-os.view-month.v1', '2026-11'));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.page-heading h1');
  await gotoRoute(page, 'reports');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(80);
  const wideChart = await page.locator('.chart-svg').evaluate((svg) => ({ width: svg.getBoundingClientRect().width, viewBox: svg.getAttribute('viewBox') }));
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.waitForTimeout(80);
  const resizedChart = await page.locator('.chart-svg').evaluate((svg) => ({ width: svg.getBoundingClientRect().width, viewBox: svg.getAttribute('viewBox') }));
  assert.notEqual(wideChart.viewBox, resizedChart.viewBox, 'chart geometry changes when the report workspace changes width');
  assert.match(resizedChart.viewBox, new RegExp(`0 0 ${Math.round(resizedChart.width)} 304`), 'ResizeObserver recalculates chart geometry');
  await page.setViewportSize(desktopWidths[0]);
  await gotoRoute(page, 'reports');
  assert.match(await page.locator('#chart-inspect').innerText(), /November 2026/);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.chart-svg');
  await page.locator('[data-chart-month="2026-11"]').hover();
  assert.equal(await page.locator('#chart-tooltip').isVisible(), true, 'desktop hover exposes chart values');
  assert.match(await page.locator('#chart-tooltip').innerText(), /Income.*\$8,450\.00/);
  await page.locator('#chart-tooltip').evaluate((node) => { node.hidden = true; });

  await page.locator('#top-add').click();
  await page.locator('#entry-description').fill('R1 analytics fixture');
  await page.locator('#entry-amount').fill('11.11');
  await page.locator('#entry-category').selectOption('food');
  await page.locator('#entry-date').fill('2026-11-28');
  await page.locator('#drawer-form button[type=submit]').click();
  assert.equal(await page.locator('[data-report-expense-total]').getAttribute('data-report-expense-total'), '419001', 'reports recalculate after a new ledger entry');
  assert.equal(await page.locator('[data-report-expense-total]').getAttribute('data-report-category-cents'), '419001');
  await gotoRoute(page, 'transactions');
  await page.locator('#transaction-search').fill('R1 analytics fixture');
  await page.locator('[data-edit-transaction]').first().click();
  await page.locator('#entry-amount').fill('12.22');
  await page.locator('#drawer-form button[type=submit]').click();
  await gotoRoute(page, 'reports');
  assert.equal(await page.locator('[data-report-expense-total]').getAttribute('data-report-expense-total'), '419112', 'reports recalculate after a transaction edit');
  await gotoRoute(page, 'transactions');
  await page.locator('#transaction-search').fill('R1 analytics fixture');
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('[data-delete-transaction]').first().click();
  await gotoRoute(page, 'reports');
  assert.equal(await page.locator('[data-report-expense-total]').getAttribute('data-report-expense-total'), '417890', 'reports recalculate after a transaction deletion');

  // Capture actual running product views at each requested viewport.
  await page.evaluate(() => localStorage.removeItem('homeledger-os.household.v1'));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.page-heading h1');
  for (const viewport of mobileWidths) {
    await page.setViewportSize(viewport);
    await gotoRoute(page, 'overview');
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: path.join(screenshotDir, `overview-mobile-${viewport.width}.png`) });
    if (viewport.width === 390) await page.screenshot({ path: path.join(screenshotDir, 'mobile-overview-orbit-nav.png') });
  }
  for (const viewport of desktopWidths) {
    await page.setViewportSize(viewport);
    await gotoRoute(page, 'overview');
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: path.join(screenshotDir, `overview-desktop-${viewport.width}.png`) });
  }
  await page.setViewportSize(desktopWidths[0]);
  await gotoRoute(page, 'reports');
  await page.evaluate(() => scrollTo(0, 0));
  await page.screenshot({ path: path.join(screenshotDir, 'reports-desktop-1440.png') });
  for (const viewport of desktopWidths.slice(1)) {
    await page.setViewportSize(viewport);
    await gotoRoute(page, 'reports');
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: path.join(screenshotDir, `reports-desktop-${viewport.width}.png`) });
  }
  await page.setViewportSize(mobileWidths[1]);
  await gotoRoute(page, 'reports');
  await page.evaluate(() => scrollTo(0, 0));
  await page.screenshot({ path: path.join(screenshotDir, 'reports-mobile-390.png') });
  await page.setViewportSize(mobileWidths[1]);
  await gotoRoute(page, 'overview');
  await page.locator('#month-select').selectOption('2026-11');
  await page.evaluate(() => scrollTo(0, 0));
  await page.screenshot({ path: path.join(screenshotDir, 'november-2026-overview.png') });

  assert.deepEqual(pageErrors, [], `no application page errors: ${pageErrors.join('; ')}`);
  assert.deepEqual(consoleErrors, [], `no application console errors: ${consoleErrors.join('; ')}`);
  assert.deepEqual(consoleWarnings, [], `no application console warnings: ${consoleWarnings.join('; ')}`);
  assert.deepEqual(failedRequests, [], `no failed app requests: ${failedRequests.join('; ')}`);
  assert.deepEqual(externalRequests, [], `no external requests in offline app: ${externalRequests.join('; ')}`);
  await browser.close();
  openBrowser = null;
  console.log(JSON.stringify({ result: 'PASS', desktopRoutes: desktopLayout.length, mobileRoutes: mobileLayout.length, baseline: { income: baseline.month.income, expenses: baseline.month.expenses, planned: baseline.budget.planned, remaining: baseline.budget.remaining, goals: baseline.goalTotal }, pageErrors, consoleErrors, consoleWarnings, failedRequests, externalRequests, screenshots: fs.readdirSync(screenshotDir) }));
}

run().catch(async (error) => { console.error(error); await openBrowser?.close(); process.exitCode = 1; });
