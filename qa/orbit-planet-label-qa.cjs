'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('/home/codespace/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');

const appUrl = 'file:///workspaces/homeledger-os/app/index.html';
const shotDir = path.resolve(__dirname, 'screenshots/orbit-planet-label');
const result = { pass: [], fail: [], evidence: {}, screenshots: [] };
const startedAt = Date.now();

async function step(name, fn) {
  try { await fn(); result.pass.push(name); }
  catch (error) { result.fail.push(`${name}: ${error.message}`); }
}
async function shot(page, file, clip = false) {
  fs.mkdirSync(shotDir, { recursive: true });
  const target = path.join(shotDir, file);
  await page.screenshot({ path: target, ...(clip ? { clip: await page.locator('.orbit-v2-card').boundingBox() } : {}) });
  result.screenshots.push(file);
}
async function sample(page, category = 'food') {
  return page.evaluate((id) => {
    const node = document.querySelector(`.orbit-v2-svg.desktop [data-orbit-v2-category="${id}"]`);
    const base = node.querySelector('.orbit-v2-planet-base').getBoundingClientRect();
    const icon = node.querySelector('.orbit-v2-icon').getBoundingClientRect();
    const name = node.querySelector('.orbit-v2-name').getBoundingClientRect();
    const amount = node.querySelector('.orbit-v2-amount').getBoundingClientRect();
    const center = (rect) => ({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    return {
      transform: node.getAttribute('transform'),
      opacity: Number(node.getAttribute('opacity')),
      nameAttrs: { x: node.querySelector('.orbit-v2-name').getAttribute('x'), y: node.querySelector('.orbit-v2-name').getAttribute('y') },
      amountAttrs: { x: node.querySelector('.orbit-v2-amount').getAttribute('x'), y: node.querySelector('.orbit-v2-amount').getAttribute('y') },
      planet: center(base),
      icon: center(icon),
      name: center(name),
      amount: center(amount),
    };
  }, category);
}

(async () => {
  fs.mkdirSync(shotDir, { recursive: true });
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-gpu'] });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
  await context.setOffline(true);
  const page = await context.newPage();
  const errors = { page: [], console: [] };
  page.on('pageerror', (e) => errors.page.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.console.push(m.text()); });
  await page.goto(appUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.orbit-v2-svg.desktop [data-orbit-v2-category]');

  const initial = await sample(page);
  result.evidence.initial = initial;
  await step('entrance animation visible at capture', () => assert.ok(initial.opacity < 1, String(initial.opacity)));
  await shot(page, 'orbit-initial-1440.png', true);

  const structure = await page.evaluate(() => {
    const svg = document.querySelector('.orbit-v2-svg.desktop');
    const nodes = [...svg.querySelectorAll('.orbit-v2-node')];
    return {
      count: nodes.length,
      grouped: nodes.every((node) =>
        node.querySelector('.orbit-v2-planet .orbit-v2-planet-base') &&
        node.querySelector('.orbit-v2-planet .orbit-v2-icon') &&
        node.querySelector(':scope > .orbit-v2-name') &&
        node.querySelector(':scope > .orbit-v2-amount')),
      noSplit: nodes.every((node) => !node.querySelector('rect, clipPath, .orbit-v2-fill, .orbit-v2-halo')),
      backgrounds: [...new Set(nodes.map((node) => getComputedStyle(node.querySelector('.orbit-v2-planet-base')).fill))],
      borders: [...new Set(nodes.map((node) => getComputedStyle(node.querySelector('.orbit-v2-rim')).stroke))],
    };
  });
  result.evidence.structure = structure;
  await step('10 planets use one parent group each', () => {
    assert.equal(structure.count, 10);
    assert.equal(structure.grouped, true);
  });
  await step('no rect/clip/liquid fill and one solid background', () => {
    assert.equal(structure.noSplit, true);
    assert.deepEqual(structure.backgrounds, ['rgb(229, 236, 229)']);
    assert.deepEqual(structure.borders, ['rgb(200, 216, 204)']);
  });

  await page.waitForTimeout(2200);
  const before = await sample(page);
  await page.waitForTimeout(600);
  const after = await sample(page);
  const delta = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
  const movement = {
    nodeTransform: [before.transform, after.transform],
    planetDelta: delta(before.planet, after.planet),
    iconDelta: delta(before.icon, after.icon),
    nameDelta: delta(before.name, after.name),
    amountDelta: delta(before.amount, after.amount),
    relativeNameAttrs: [before.nameAttrs, after.nameAttrs],
    relativeAmountAttrs: [before.amountAttrs, after.amountAttrs],
  };
  result.evidence.movementTogether = movement;
  await step('planet, icon, name and amount move as one unit', () => {
    assert.notEqual(before.transform, after.transform);
    assert.ok(movement.planetDelta > 1 && movement.planetDelta < 40, JSON.stringify(movement));
    assert.ok(Math.abs(movement.iconDelta - movement.planetDelta) < 2, JSON.stringify(movement));
    assert.ok(Math.abs(movement.nameDelta - movement.planetDelta) < 6, JSON.stringify(movement));
    assert.ok(Math.abs(movement.amountDelta - movement.planetDelta) < 6, JSON.stringify(movement));
  });
  await step('label offsets stay relative to planet center', () => {
    assert.deepEqual(before.nameAttrs, after.nameAttrs);
    assert.deepEqual(before.amountAttrs, after.amountAttrs);
  });

  const wait5 = Math.max(0, 5000 - (Date.now() - startedAt));
  await page.waitForTimeout(wait5);
  await shot(page, 'orbit-after-5s-1440.png', true);
  result.evidence.at5s = await sample(page);

  const wait10 = Math.max(0, 10000 - (Date.now() - startedAt));
  await page.waitForTimeout(wait10);
  await shot(page, 'orbit-after-10s-1440.png', true);
  result.evidence.at10s = await sample(page);
  await step('planets still moving after ten seconds', () => {
    assert.notEqual(result.evidence.at5s.transform, result.evidence.at10s.transform);
  });

  const hoverNode = page.locator('.orbit-v2-svg.desktop [data-orbit-v2-category="food"]');
  await hoverNode.hover({ force: true });
  await page.waitForTimeout(250);
  const hover = await page.evaluate(() => ({
    previewed: document.querySelectorAll('.orbit-v2-svg.desktop .is-previewed').length,
    dimmed: document.querySelectorAll('.orbit-v2-svg.desktop .is-dimmed').length,
    core: document.querySelector('.orbit-v2-svg.desktop [data-orbit-core-label]')?.textContent,
    movingSample: document.querySelector('.orbit-v2-svg.desktop [data-orbit-v2-category="food"]')?.getAttribute('transform'),
  }));
  result.evidence.hover = hover;
  await step('hover still previews and dims other planets', () => {
    assert.ok(hover.previewed >= 1, JSON.stringify(hover));
    assert.ok(hover.dimmed >= 1, JSON.stringify(hover));
    assert.match(hover.core || '', /Food & market/);
  });
  await shot(page, 'orbit-hover-1440.png', true);
  await page.mouse.move(4, 4);
  await page.waitForTimeout(260);

  await page.locator('.orbit-v2-svg.desktop [data-orbit-v2-category="utilities"]').focus();
  await page.waitForTimeout(220);
  const focus = await page.evaluate(() => ({
    core: document.querySelector('.orbit-v2-svg.desktop [data-orbit-core-label]')?.textContent,
    pressed: document.querySelector('.orbit-v2-svg.desktop [data-orbit-v2-category="utilities"]')?.getAttribute('aria-pressed'),
  }));
  result.evidence.focus = focus;
  await step('keyboard focus still works', () => {
    assert.match(focus.core || '', /Utilities/);
    assert.equal(focus.pressed, 'true');
  });
  await page.locator('.orbit-v2-svg.desktop [data-orbit-v2-category="utilities"]').blur();

  await page.locator('.orbit-v2-svg.desktop [data-orbit-v2-category="food"]').click({ force: true });
  await page.waitForFunction(() => document.querySelector('#page-label')?.textContent === 'Budget planner');
  await step('click still opens focused budget planner', async () => {
    assert.match(await page.locator('h1').textContent(), /Food & market/);
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => { location.hash = '#/overview'; });
  await page.waitForSelector('.orbit-v2-svg.mobile [data-orbit-v2-category]');
  await page.waitForTimeout(1200);
  await shot(page, 'orbit-mobile-390.png');

  await step('no page errors', () => assert.deepEqual(errors.page, []));
  await step('no console errors', () => assert.deepEqual(errors.console, []));
  result.evidence.errors = errors;

  await browser.close();
  fs.writeFileSync(path.join(shotDir, 'qa-results.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify({ result: result.fail.length ? 'FAIL' : 'PASS', passed: result.pass.length, failed: result.fail, screenshots: result.screenshots, evidence: result.evidence }, null, 2));
})().catch((error) => {
  console.error('QA CRASH', error);
  console.log(JSON.stringify(result, null, 2));
  process.exitCode = 1;
});
