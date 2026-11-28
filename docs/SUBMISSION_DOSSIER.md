# HomeLedger OS — Submission Dossier

Competition: `best-household-budget-site-20261126-1457` · [official bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457)

## Product overview and target users

HomeLedger OS is a static, offline-first household budget website for people who want one calm place to see where household money is: a shared ledger, a monthly plan, recurring bills, savings goals and a six-month trend. It is designed for a household that wants to record real entries and have every number reconcile, without an account, server, API or network connection.

The supplied reference screenshots informed the visual direction only. Their figures are a QA fixture; the application computes its own numbers from its bundled Harper household demo ledger.

## Main capabilities and navigation

- **Overview** (`#/overview`) — balance hero, selected-month money in/out/net, the Living Orbit, budget pulse and recent all-time activity.
- **Transactions** (`#/transactions`) — search, type/category/member filters, add/edit/delete; amounts stored in integer cents.
- **Budget planner** (`#/budget`) — monthly envelopes, utilization bars, over-budget callouts, per-category focus, previous-month comparison.
- **Bills & calendar** (`#/bills`) — seven-day strip, recurring bills, mark paid/undo with a linked ledger expense, payment history.
- **Savings goals** (`#/goals`) — goal cards with contributions and withdrawals that affect goal progress but not income/expense totals.
- **Reports** (`#/reports`) — six-month income/expense chart, category shares, plan-vs-actual comparison, explicit reconciliation line.
- **Categories** (`#/categories`) and **Household members** (`#/household`) — edit labels and attribution used by all modules.
- **Settings** (`#/settings`) — currency, period start day, household name, JSON export/import, demo reset.
- Global quick capture (`Q`), command palette (`Ctrl/⌘ K`), mobile bottom navigation and a secondary mobile menu.

## Original design concept

Deep forest-green navigation (`#142b26`) against a warm ivory workspace (`#f4f2e9`), editorial Georgia serif headlines with restrained sans-serif labels, a three-zone desktop layout (left navigation, main workspace, right intelligence rail), and a calm sage/champagne/terracotta palette. The Living Orbit is the Overview signature; other modules use their own information layouts with the same design language. No remote fonts, images or scripts are loaded.

## Living Orbit interaction and visual behavior

Each category is one SVG parent group containing its solid planet circle, vector outline icon, category name and spending amount. The name and amount are centered directly below the icon at fixed offsets (`text-anchor="middle"`, `x=0`); the whole group is transformed along an elliptical ring, so icon, name and amount always move together. Two rings have different phases and speeds; a staggered quartic-eased entrance brings planets into place. The core breathes, emits two offset ripples, rotates two arcs and animates clipped waves. Hover or keyboard focus enlarges the active planet, dims the others and cross-fades the core to that category; leaving restores the household balance. Clicking a planet keeps the existing behavior: focused budget on desktop, category detail sheet on mobile. Motion uses one `requestAnimationFrame` loop owned by a controller that is destroyed on re-render, pauses off-screen and on tab hide, and is disabled under `prefers-reduced-motion`. Pointer input is gated until the entrance finishes so an early click cannot land on a neighbour.

## Application architecture

- `app/index.html` — static shell and module scripts.
- `app/finance.js` — pure finance helpers: cent parsing, month keys, totals, six-month series, balance, category spending, goal balance and budget summary.
- `app/app.js` — demo seed, localStorage state, hash routing, all module renderers, drawers, command palette and the single Orbit animation controller.
- `app/style.css` — palette, layout, responsive rules, chart and Orbit styling.
- `main.ts` — copies `app/` and `screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` using `vendor/makefun-frontend.ts`.
- `serve.ts` — small standard-library static server for local preview.
- `vendor/makefun-frontend.ts` — official kit library, unchanged (sha256 `4c8da1c8e76490b3a847670f49137d3ec23953e3c988fe6a6cb320fce5739240`).

## Local storage and offline behavior

State is saved to `localStorage` under `homeledger-os.household.v1`; the selected report month under `homeledger-os.view-month.v1`. The first load falls back to the bundled sample household when storage is empty or damaged. Export writes a JSON backup; import replaces local state after validation and confirmation. Verified in an offline browser context: reload from `file://` worked, there were no failed requests and no request to a non-`file:` origin. The badge says “Private & offline”; it does not claim encryption.

## Financial data consistency approach

All totals come from `state.transactions` through `app/finance.js`. Income/expense totals, budget actuals, category shares, goal balances, bill payment status and the six-month chart are recomputed on render. Savings contributions/withdrawals are transfers tied to goals and excluded from income/expense; bill payments appear once as expenses linked to a bill cycle. The demo ledger spans August–November 2026, so the six-month series ending in November explicitly labels June and July as having no income/expense activity. Verified baseline: 51 transactions, income `$8,450.00`, expenses `$4,178.90`, planned `$5,070.00`, spent `$4,178.90`, remaining `$891.10`, goals `$6,530.00`, balance `$26,354.11`.

## How to run

```sh
node serve.ts
```

Then open `http://127.0.0.1:8080`, or open `app/index.html` directly. `node main.ts` writes the submission output; set `MAKEFUN_OUTPUT_DIR` to use a directory other than `/output`.

## Browser QA viewport coverage

Verified viewports: **1440×900**, **1280×800**, **1024×768**, **768×1024**, **430×932**, **390×844** and **360×800**. Checks covered zero horizontal overflow, three-zone desktop rail behavior, compact tablet sidebar, dedicated mobile bottom navigation, orbit visibility and touch targets, label/core/planet clearance, and offline reload.

## Test commands and actual results

- `node --test tests/finance.test.js` — **PASS**, 6 tests, 0 failures.
- `node qa/orbit-planet-label-qa.cjs` — **PASS**, 11 checks, 0 failures (label stack, movement together, structure, hover/focus/click, 0s/5s/10s captures).
- `node qa/orbit-v2-motion-qa.cjs` — **PASS**, 71 checks, 0 failures (motion, core animations, hover/focus/click, reduced motion, long balance, core/label clearance, all viewports, no errors or external requests).
- `node /tmp/opencode/homeledger-final-qa.cjs` — **PASS**, 18 checks, 0 failures (all ten sections, add/edit/delete, filters, budgets, bills, goals, categories, members, export/import, period setting, command palette, quick capture, offline reload, four viewports, zero console/page/network errors).
- `PLAYWRIGHT_MODULE=<cached playwright> node tests/browser-qa.cjs` — **FAIL**: `AssertionError: all desktop and mobile module links exist — 14 !== 13` at `tests/browser-qa.cjs:27`. The tracked script is from the earlier R1-era UI (it expects 13 navigation links; the current app has 14). It also expects an obsolete overview selector later. Reported as a real failure, not claimed as passing; the current QA scripts above cover the same interactions against the present source. Without `PLAYWRIGHT_MODULE`, the same script fails earlier with `Cannot find module 'playwright'` because the repository intentionally has no `package.json`.

All browser QA used a cached local Playwright module via `PLAYWRIGHT_MODULE`; the repository itself has no `package.json` or runtime dependency.

## Final screenshot inventory

Real browser captures from the current source, saved under `screenshots/`:

1. `1-living-orbit.jpg` — desktop Overview with the Living Orbit (1280×800).
2. `2-budget-planner.jpg` — desktop Budget planner (1280×800).
3. `3-transaction-ledger.jpg` — desktop Transactions (1280×800).
4. `4-mobile-overview.jpg` — mobile Overview (390×844).

QA evidence screenshots are kept separately under `qa/screenshots/`; reference packs remain under `.local/references/` and are not part of the site.

## Transcript bundle

Official CLI: `node cli/makefun.mjs bundle --repo /workspaces/homeledger-os --out /tmp/opencode/homeledger-transcripts.tar.gz --mcp codex_apps=builtin --harness opencode --harness-version 2.4.2 --provider opencode --model hy4-flash-free --effort high --notes "…"`.

Dry-run was clean before the real bundle: 3 authentic sessions discovered (two Codex build sessions and the OpenCode refinement session), 2 instruction files collected, no missing MCP/agent facts, no bundle written by the dry-run. The real bundle is `/tmp/opencode/homeledger-transcripts.tar.gz`, **26,392,717 bytes**, sha256 `2831fb500a74c4f0199c47c106409bedb1ff9e0cc20dedc42393780ea4f249bf`. Its manifest declares harness `opencode` 2.4.2, provider `opencode`, model `hy4-flash-free`, effort `high`, and records the original typed owner prompt from the first Codex session. The only bundler warning is `repo.dirty`, expected because finalization changes are intentionally uncommitted.

## Known limitations

- The bundled household is demo data; it is not a live bank connection.
- `localStorage` is per browser/device and is not encrypted; backup export is the portability mechanism.
- The seeded bill due dates are in December 2026, so bill status labels follow the browser clock as time passes.
- The tracked `tests/browser-qa.cjs` and `tests/refinement-r1.cjs` contain R1-era selectors and were not rewritten during this finalization; the untracked QA scripts above are the current evidence.
- GitHub About could not be updated: the authenticated `gh` account is `srundeng` and the remote repository belongs to it, but `gh repo edit` returned `HTTP 403: Resource not accessible by integration`. The About currently has an empty description, homepage and topics. This must be fixed by an account holder with edit permission before submission.
