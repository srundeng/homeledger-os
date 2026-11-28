'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('/home/codespace/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');

const appUrl = 'file:///workspaces/homeledger-os/app/index.html';
const shotDir = path.resolve(__dirname, 'screenshots/orbit-v2-motion');
const result = { pass: [], fail: [], evidence: {}, screenshots: [] };

function check(name, fn) {
  try { fn(); result.pass.push(name); }
  catch (error) { result.fail.push(`${name}: ${error.message}`); }
}
async function step(name, fn) {
  try { await fn(); result.pass.push(name); }
  catch (error) { result.fail.push(`${name}: ${error.message}`); }
}
function shot(page, file, options = {}) {
  const target = path.join(shotDir, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  return page.screenshot({ path: target, ...options }).then(() => result.screenshots.push(file));
}

(async () => {
  fs.mkdirSync(shotDir, { recursive: true });
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-gpu'] });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
  await context.setOffline(true);
  const page = await context.newPage();
  const errors = { page: [], console: [], failed: [], external: [] };
  page.on('pageerror', (e) => errors.page.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.console.push(m.text()); });
  page.on('requestfailed', (r) => errors.failed.push(`${r.url()}: ${r.failure()?.errorText}`));
  page.on('request', (r) => { if (!r.url().startsWith('file:')) errors.external.push(r.url()); });

  await page.goto(appUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.orbit-v2-svg.desktop [data-orbit-v2-category]');
  await page.waitForTimeout(80);

  const early = await page.evaluate(() => ({
    opacities: [...document.querySelectorAll('.orbit-v2-svg.desktop [data-orbit-v2-category]')].map((n) => Number(n.getAttribute('opacity'))),
    loops: document.querySelector('.orbit-v2-stage').dataset.orbitLoops,
  }));
  result.evidence.early = early;
  await step('initial entrance is staggered (some planet opacity < 1)', () => {
    assert.ok(early.opacities.some((v) => v < .99), JSON.stringify(early.opacities));
  });
  await step('exactly one rAF loop active', () => assert.equal(early.loops, '1'));

  const sample = async () => page.evaluate(() => ({
    transform: document.querySelector('.orbit-v2-svg.desktop [data-orbit-v2-category="home"]').getAttribute('transform'),
    frames: Number(document.querySelector('.orbit-v2-stage').dataset.orbitFrames || 0),
    loops: document.querySelector('.orbit-v2-stage').dataset.orbitLoops,
  }));
  const a = await sample();
  await page.waitForTimeout(600);
  const b = await sample();
  result.evidence.motion = { before: a, after: b };
  await step('planets physically move along the orbit', () => assert.notEqual(a.transform, b.transform, `${a.transform} == ${b.transform}`));
  await step('rAF frames advance continuously', () => assert.ok(b.frames - a.frames > 10, `${a.frames} -> ${b.frames}`));
  await step('still exactly one loop after time', () => assert.equal(b.loops, '1'));

  await page.waitForTimeout(2000);
  const settled = await page.evaluate(() => ({
    opacities: [...document.querySelectorAll('.orbit-v2-svg.desktop [data-orbit-v2-category]')].map((n) => Number(n.getAttribute('opacity'))),
    core: document.querySelector('.orbit-v2-core-value')?.textContent,
    nameFont: getComputedStyle(document.querySelector('.orbit-v2-name')).fontSize,
    amountFont: getComputedStyle(document.querySelector('.orbit-v2-amount')).fontSize,
    coreFont: getComputedStyle(document.querySelector('.orbit-v2-core-value')).fontSize,
    iconPaths: document.querySelectorAll('.orbit-v2-icon path').length,
    animations: ['.orbit-v2-core-bg', '.orbit-v2-pulse', '.orbit-v2-arc', '.orbit-v2-wave'].map((s) => getComputedStyle(document.querySelector(s)).animationName),
    nan: /NaN|Infinity/.test(document.body.innerText),
  }));
  result.evidence.settled = settled;
  const steadyA = await sample();
  await page.waitForTimeout(800);
  const steadyB = await sample();
  result.evidence.steadyMotion = { before: steadyA, after: steadyB };
  await step('planets keep orbiting after entrance settles', () => {
    assert.notEqual(steadyA.transform, steadyB.transform, `${steadyA.transform} == ${steadyB.transform}`);
    assert.ok(steadyB.frames - steadyA.frames > 20, `${steadyA.frames} -> ${steadyB.frames}`);
  });
  await step('entrance settles to full opacity', () => assert.ok(settled.opacities.every((v) => v > .99), JSON.stringify(settled.opacities)));
  await step('core count-up finishes at household balance', () => assert.equal(settled.core, '$26,354.11'));
  await step('editorial serif core typography is proportional', () => {
    assert.ok(parseFloat(settled.coreFont) >= 18 && parseFloat(settled.coreFont) <= 24, settled.coreFont);
  });
  await step('category label/amount typography is readable', () => {
    assert.ok(parseFloat(settled.nameFont) >= 12, settled.nameFont);
    assert.ok(parseFloat(settled.amountFont) >= 10.5, settled.amountFont);
  });
  await step('vector icons rendered from app data', () => assert.ok(settled.iconPaths >= 16, String(settled.iconPaths)));
  await step('core breathing/ripple/arc/wave animations present', () => {
    settled.animations.forEach((name) => assert.match(name, /orbit-v2-/));
  });
  await step('no NaN or Infinity rendered', () => assert.equal(settled.nan, false));

  const visual = await page.evaluate(() => {
    const svg = document.querySelector('.orbit-v2-svg.desktop');
    const core = svg.querySelector('.orbit-v2-core-bg');
    const radius = Number(core.getAttribute('r'));
    const texts = [...svg.querySelectorAll('.orbit-v2-core-copy text')].map((node) => {
      const box = node.getBBox();
      const corners = [[box.x, box.y], [box.x + box.width, box.y], [box.x, box.y + box.height], [box.x + box.width, box.y + box.height]];
      return { text: node.textContent, farthest: Math.max(...corners.map(([x, y]) => Math.hypot(x, y))) };
    });
    const planets = [...svg.querySelectorAll('.orbit-v2-planet-base')].map((node) => getComputedStyle(node).fill);
    const icons = [...svg.querySelectorAll('.orbit-v2-icon')];
    const nodes = [...svg.querySelectorAll('.orbit-v2-node')];
    const labelEls = [...svg.querySelectorAll('.orbit-v2-name, .orbit-v2-amount')];
    const labelRects = labelEls.map((node) => node.getBoundingClientRect());
    const intersects = (a, b) => (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1) && (Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1);
    const coreRect = svg.querySelector('.orbit-v2-core-bg').getBoundingClientRect();
    const planetRects = [...svg.querySelectorAll('.orbit-v2-planet-base')].map((node) => node.getBoundingClientRect());
    const coreHits = labelRects.filter((rect) => intersects(rect, coreRect)).length;
    const planetHits = labelRects.reduce((sum, rect) => sum + planetRects.filter((planet) => intersects(rect, planet)).length, 0);
    let overlaps = 0;
    for (let i = 0; i < labelRects.length; i += 1) {
      for (let j = i + 1; j < labelRects.length; j += 1) {
        const a = labelRects[i];
        const b = labelRects[j];
        if (labelEls[i].closest('.orbit-v2-node') === labelEls[j].closest('.orbit-v2-node')) continue;
        const width = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const height = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (width > 2 && height > 2) overlaps += 1;
      }
    }
    return {
      radius,
      texts,
      planets: [...new Set(planets)],
      iconStrokes: [...new Set(icons.map((node) => getComputedStyle(node).stroke))],
      iconPathWidths: [...new Set([...icons].flatMap((node) => [...node.querySelectorAll('path')].map((path) => path.getAttribute('vector-effect'))))],
      iconTextNodes: icons.reduce((sum, node) => sum + node.querySelectorAll('text').length, 0),
      nodes: nodes.length,
      structureOk: nodes.every((node) =>
        node.querySelector('.orbit-v2-planet .orbit-v2-planet-base') &&
        node.querySelector('.orbit-v2-planet .orbit-v2-icon') &&
        node.querySelector(':scope > .orbit-v2-name') &&
        node.querySelector(':scope > .orbit-v2-amount')),
      solidPlanet: nodes.every((node) => !node.querySelector('rect, clipPath, .orbit-v2-fill, .orbit-v2-halo')),
      overlaps,
      coreHits,
      planetHits,
    };
  });
  result.evidence.visual = visual;
  await step('all core text stays inside the circle', () => {
    visual.texts.forEach((item) => assert.ok(item.farthest <= visual.radius - 2, `${item.text}: ${item.farthest.toFixed(1)} > ${visual.radius}`));
  });
  await step('all planets share one soft-sage background', () => assert.deepEqual(visual.planets, ['rgb(229, 236, 229)']));
  await step('all icons use one forest-green outline style', () => {
    assert.deepEqual(visual.iconStrokes, ['rgb(36, 72, 59)']);
    assert.deepEqual(visual.iconPathWidths, ['non-scaling-stroke']);
    assert.equal(visual.iconTextNodes, 0);
  });
  await step('background, icon, name and amount share one planet parent group', () => {
    assert.equal(visual.structureOk, true);
    assert.equal(visual.nodes, 10);
  });
  await step('each planet is one solid circle with no split fill', () => assert.equal(visual.solidPlanet, true));
  await step('labels do not overlap at settled desktop state', () => assert.equal(visual.overlaps, 0, String(visual.overlaps)));
  await step('labels never cover the central core or neighboring planets', () => {
    assert.equal(visual.coreHits, 0, String(visual.coreHits));
    assert.equal(visual.planetHits, 0, String(visual.planetHits));
  });
  await shot(page, 'overview-desktop-1440.png');

  const hoverNode = page.locator('.orbit-v2-svg.desktop [data-orbit-v2-category="food"]');
  await hoverNode.hover({ force: true });
  await page.waitForTimeout(220);
  const hovered = await page.evaluate(() => ({
    previewed: document.querySelectorAll('.orbit-v2-svg.desktop [data-orbit-v2-category].is-previewed').length,
    dimmed: document.querySelectorAll('.orbit-v2-svg.desktop .is-dimmed').length,
    label: document.querySelector('.orbit-v2-svg.desktop [data-orbit-core-label]')?.textContent,
    value: document.querySelector('.orbit-v2-svg.desktop [data-orbit-core-value]')?.textContent,
    fading: document.querySelectorAll('.orbit-v2-svg.desktop .is-fading').length,
  }));
  result.evidence.hover = hovered;
  await step('hover preview marks one active node', () => assert.equal(hovered.previewed, 1));
  await step('hover preview dims other planets', () => assert.ok(hovered.dimmed >= 5, String(hovered.dimmed)));
  await step('hover updates core label to category', () => assert.match(hovered.label || '', /Food & market/));
  await shot(page, 'orbit-hover-desktop-1440.png');
  await page.mouse.move(5, 5);
  await page.waitForTimeout(260);
  const restored = await page.evaluate(() => ({
    label: document.querySelector('.orbit-v2-svg.desktop [data-orbit-core-label]')?.textContent,
    dimmed: document.querySelectorAll('.orbit-v2-svg.desktop .is-dimmed').length,
  }));
  result.evidence.restored = restored;
  await step('pointer leave restores household balance core', () => {
    assert.match(restored.label || '', /Harper household/);
    assert.equal(restored.dimmed, 0);
  });

  await page.locator('.orbit-v2-svg.desktop [data-orbit-v2-category="utilities"]').focus();
  await page.waitForTimeout(200);
  const focused = await page.evaluate(() => ({
    label: document.querySelector('.orbit-v2-svg.desktop [data-orbit-core-label]')?.textContent,
    pressed: document.querySelector('.orbit-v2-svg.desktop [data-orbit-v2-category="utilities"]')?.getAttribute('aria-pressed'),
  }));
  result.evidence.focus = focused;
  await step('focus changes core and aria-pressed', () => {
    assert.match(focused.label || '', /Utilities/);
    assert.equal(focused.pressed, 'true');
  });
  await page.locator('.orbit-v2-svg.desktop [data-orbit-v2-category="utilities"]').blur();
  await page.waitForTimeout(220);

  await page.locator('.orbit-v2-svg.desktop [data-orbit-v2-category="food"]').click({ force: true });
  await page.waitForFunction(() => document.querySelector('#page-label')?.textContent === 'Budget planner');
  const budgetHeading = await page.locator('h1').textContent();
  result.evidence.click = budgetHeading;
  await step('click opens focused budget planner', () => assert.match(budgetHeading, /Food & market, in focus/));

  await page.evaluate(() => { location.hash = '#/overview'; });
  await page.waitForFunction(() => document.querySelector('#page-label')?.textContent === 'Overview');
  await page.waitForSelector('.orbit-v2-svg.desktop [data-orbit-v2-category]');
  await page.waitForTimeout(300);
  const afterRerender = await page.evaluate(() => ({
    loops: document.querySelector('.orbit-v2-stage').dataset.orbitLoops,
    frames: Number(document.querySelector('.orbit-v2-stage').dataset.orbitFrames || 0),
  }));
  result.evidence.afterRerender = afterRerender;
  await step('loop count remains one after route rebuild', () => assert.equal(afterRerender.loops, '1'));
  await page.waitForTimeout(2200);

  for (const viewport of [{ width: 1440, height: 900 }, { width: 1280, height: 800 }, { width: 1024, height: 768 }, { width: 768, height: 1024 }, { width: 430, height: 932 }, { width: 390, height: 844 }, { width: 360, height: 800 }]) {
    await page.setViewportSize(viewport);
    await page.waitForTimeout(150);
    const geometry = await page.evaluate(() => ({
      viewport: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      overflow: document.documentElement.scrollWidth > innerWidth,
      desktopVisible: getComputedStyle(document.querySelector('.orbit-v2-svg.desktop')).display !== 'none',
      mobileVisible: getComputedStyle(document.querySelector('.orbit-v2-svg.mobile')).display !== 'none',
      stageHeight: Math.round(document.querySelector('.orbit-v2-stage').getBoundingClientRect().height),
      loops: document.querySelector('.orbit-v2-stage').dataset.orbitLoops,
    }));
    result.evidence[`viewport-${viewport.width}`] = geometry;
    await step(`no horizontal overflow at ${viewport.width}px`, () => assert.equal(geometry.overflow, false, JSON.stringify(geometry)));
    const fit = await page.evaluate(() => {
      const svg = [...document.querySelectorAll('.orbit-v2-svg')].find((node) => getComputedStyle(node).display !== 'none');
      const radius = Number(svg.querySelector('.orbit-v2-core-bg').getAttribute('r'));
      return [...svg.querySelectorAll('.orbit-v2-core-copy text')].map((node) => {
        const box = node.getBBox();
        const corners = [[box.x, box.y], [box.x + box.width, box.y], [box.x, box.y + box.height], [box.x + box.width, box.y + box.height]];
        return { text: node.textContent, farthest: Math.max(...corners.map(([x, y]) => Math.hypot(x, y))), radius };
      });
    });
    await step(`core text fits at ${viewport.width}px`, () => {
      fit.forEach((item) => assert.ok(item.farthest <= item.radius - 2, `${item.text}: ${item.farthest.toFixed(1)} > ${item.radius}`));
    });
    const clearance = await page.evaluate(() => {
      const svg = [...document.querySelectorAll('.orbit-v2-svg')].find((node) => getComputedStyle(node).display !== 'none');
      const core = svg.querySelector('.orbit-v2-core-bg').getBoundingClientRect();
      const planets = [...svg.querySelectorAll('.orbit-v2-planet-base')].map((node) => node.getBoundingClientRect());
      const labels = [...svg.querySelectorAll('.orbit-v2-name, .orbit-v2-amount')].map((node) => node.getBoundingClientRect());
      const intersects = (a, b) => (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1) && (Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1);
      const labelNodes = [...svg.querySelectorAll('.orbit-v2-name, .orbit-v2-amount')];
      const planetNodes = [...svg.querySelectorAll('.orbit-v2-planet-base')];
      const planetHitPairs = [];
      labelNodes.forEach((node, i) => {
        planetNodes.forEach((planet, j) => {
          if (intersects(labels[i], planets[j])) planetHitPairs.push(`${node.textContent}@${node.closest('.orbit-v2-node')?.dataset.orbitV2Category} -> ${planetNodes[j].closest('.orbit-v2-node')?.dataset.orbitV2Category}`);
        });
      });
      return {
        coreHits: labels.filter((rect) => intersects(rect, core)).length,
        planetHits: planetHitPairs.length,
        planetHitPairs,
      };
    });
    await step(`labels clear core and planets at ${viewport.width}px`, () => {
      assert.equal(clearance.coreHits, 0, JSON.stringify(clearance));
      assert.equal(clearance.planetHits, 0, JSON.stringify(clearance));
    });
    if (viewport.width <= 700) {
      await step(`dedicated mobile orbit visible at ${viewport.width}px`, () => {
        assert.equal(geometry.mobileVisible, true);
        assert.equal(geometry.desktopVisible, false);
      });
      const touch = await page.evaluate(() => {
        const nodes = [...document.querySelectorAll('.orbit-v2-svg.mobile [data-orbit-v2-category]')];
        const navTop = document.querySelector('.mobile-nav').getBoundingClientRect().top;
        return {
          count: nodes.length,
          supporting: document.querySelectorAll('[data-orbit-detail]').length,
          boxes: nodes.map((n) => {
            const planet = n.querySelector('.orbit-v2-hit').getBoundingClientRect();
            return { w: Math.round(planet.width), h: Math.round(planet.height), bottom: Math.round(n.getBoundingClientRect().bottom), overNav: n.getBoundingClientRect().bottom > navTop };
          }),
        };
      });
      result.evidence[`touch-${viewport.width}`] = touch;
      await step(`mobile planets meet 44px touch target at ${viewport.width}px`, () => {
        assert.ok(touch.boxes.every((box) => box.w >= 44 && box.h >= 44), JSON.stringify(touch.boxes));
      });
      await step(`mobile planets clear bottom nav at ${viewport.width}px`, () => assert.ok(touch.boxes.every((box) => !box.overNav)));
      await step(`all ten categories reachable at ${viewport.width}px`, () => assert.ok(touch.count + touch.supporting >= 10));
    }
    if (viewport.width === 1440) {
      await page.mouse.move(5, 5);
      await page.waitForTimeout(260);
      await shot(page, 'orbit-desktop-1440-zoomed.png', { clip: await page.locator('.orbit-v2-card').boundingBox() });
    }
    if (viewport.width === 1024) await shot(page, 'overview-tablet-1024.png');
    if (viewport.width === 390) await shot(page, 'overview-mobile-390.png');
    if (viewport.width === 360) await shot(page, 'overview-mobile-360.png');
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => { location.hash = '#/overview'; });
  await page.waitForSelector('.orbit-v2-svg.mobile [data-orbit-v2-category]');
  await page.locator('.orbit-v2-svg.mobile [data-orbit-v2-category="food"]').click({ force: true });
  await page.waitForTimeout(220);
  const sheet = await page.evaluate(() => ({
    visible: !!document.querySelector('.orbit-detail-sheet'),
    title: document.querySelector('#orbit-detail-title')?.textContent,
    fits: (document.querySelector('.orbit-detail-sheet')?.getBoundingClientRect().height || Infinity) <= innerHeight,
  }));
  result.evidence.mobileSheet = sheet;
  await step('mobile tap opens category detail sheet', () => {
    assert.equal(sheet.visible, true);
    assert.match(sheet.title || '', /Food & market/);
    assert.equal(sheet.fits, true);
  });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(150);

  const longContext = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
  await longContext.setOffline(true);
  const longPage = await longContext.newPage();
  await longPage.goto(appUrl, { waitUntil: 'domcontentloaded' });
  await longPage.waitForSelector('.orbit-v2-core-value');
  await longPage.evaluate(() => {
    const key = 'homeledger-os.household.v1';
    const data = JSON.parse(localStorage.getItem(key));
    const current = window.HomeLedgerFinance.balance(data.openingBalance, data.transactions);
    data.openingBalance += 123456789 - current;
    localStorage.setItem(key, JSON.stringify(data));
  });
  await longPage.reload({ waitUntil: 'domcontentloaded' });
  await longPage.waitForSelector('.orbit-v2-core-value');
  await longPage.waitForTimeout(2200);
  const longFit = await longPage.evaluate(() => {
    const svg = document.querySelector('.orbit-v2-svg.desktop');
    const radius = Number(svg.querySelector('.orbit-v2-core-bg').getAttribute('r'));
    return [...svg.querySelectorAll('.orbit-v2-core-copy text')].map((node) => {
      const box = node.getBBox();
      const corners = [[box.x, box.y], [box.x + box.width, box.y], [box.x, box.y + box.height], [box.x + box.width, box.y + box.height]];
      return { text: node.textContent, farthest: Math.max(...corners.map(([x, y]) => Math.hypot(x, y))), radius };
    });
  });
  result.evidence.longValue = longFit;
  await step('long balance $1,234,567.89 fits inside core', () => {
    const value = longFit.find((item) => item.text.includes('$1,234,567.89'));
    assert.ok(value, JSON.stringify(longFit));
    assert.ok(value.farthest <= value.radius - 2, `${value.farthest.toFixed(1)} > ${value.radius}`);
  });
  await shot(longPage, 'orbit-long-balance-desktop-1440.png', { clip: await longPage.locator('.orbit-v2-card').boundingBox() });

  const reducedContext = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await reducedContext.setOffline(true);
  const reducedPage = await reducedContext.newPage();
  const reducedErrors = [];
  reducedPage.on('pageerror', (e) => reducedErrors.push(e.message));
  await reducedPage.goto(appUrl, { waitUntil: 'domcontentloaded' });
  await reducedPage.waitForSelector('.orbit-v2-svg.mobile [data-orbit-v2-category]');
  await reducedPage.waitForTimeout(250);
  const reducedBefore = await reducedPage.evaluate(() => ({
    loops: document.querySelector('.orbit-v2-stage').dataset.orbitLoops,
    frames: Number(document.querySelector('.orbit-v2-stage').dataset.orbitFrames || 0),
    transform: document.querySelector('.orbit-v2-svg.mobile [data-orbit-v2-category="home"]').getAttribute('transform'),
    animation: getComputedStyle(document.querySelector('.orbit-v2-core-bg')).animationName,
    core: document.querySelector('.orbit-v2-svg.mobile [data-orbit-core-value]')?.textContent,
  }));
  await reducedPage.waitForTimeout(500);
  const reducedAfter = await reducedPage.evaluate(() => ({
    frames: Number(document.querySelector('.orbit-v2-stage').dataset.orbitFrames || 0),
    transform: document.querySelector('.orbit-v2-svg.mobile [data-orbit-v2-category="home"]').getAttribute('transform'),
  }));
  result.evidence.reduced = { before: reducedBefore, after: reducedAfter, errors: reducedErrors };
  await step('reduced motion disables rAF loop', () => assert.equal(reducedBefore.loops, '0'));
  await step('reduced motion freezes planets', () => assert.equal(reducedBefore.transform, reducedAfter.transform));
  await step('reduced motion disables core CSS animation', () => assert.equal(reducedBefore.animation, 'none'));
  await step('reduced motion keeps full balance readable', () => assert.equal(reducedBefore.core, '$26,354.11'));
  await step('no page errors in reduced motion', () => assert.deepEqual(reducedErrors, []));
  await shot(reducedPage, 'orbit-reduced-motion-390.png');

  await step('no page errors', () => assert.deepEqual(errors.page, []));
  await step('no console errors', () => assert.deepEqual(errors.console, []));
  await step('no failed requests', () => assert.deepEqual(errors.failed, []));
  await step('no external requests', () => assert.deepEqual(errors.external, []));
  result.evidence.errors = errors;

  await browser.close();
  fs.writeFileSync(path.join(shotDir, 'qa-results.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify({ result: result.fail.length ? 'FAIL' : 'PASS', passed: result.pass.length, failed: result.fail, screenshots: result.screenshots, evidence: result.evidence }, null, 2));
})().catch((error) => {
  console.error('QA CRASH', error);
  console.log(JSON.stringify(result, null, 2));
  process.exitCode = 1;
});
