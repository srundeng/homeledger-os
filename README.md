# homeledger-os

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/srundeng/homeledger-os/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/srundeng/homeledger-os/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HomeLedger OS is a private, offline-first household finance workspace. It keeps a shared ledger of income, expenses, bill payments and savings transfers, then turns that ledger into a Living Orbit, a monthly budget plan, upcoming bills, goal progress and six-month reports. Everything is calculated from the entries you record; the numbers in the reference screenshots are only a demo fixture, never hardcoded into the application.

## Run it

```sh
node serve.ts
```

Open `http://127.0.0.1:8080`. The site is plain static files in `app/`; opening `app/index.html` directly in a browser also works. No install, build step, framework or network connection is required.

## What is inside

- **Overview** — household balance, current-month money in/out/net, a data-driven Living Orbit, budget pulse and recent activity. The orbit shows every active budget envelope as a continuously orbiting planet around a breathing balance core. Hover, keyboard focus or tap a planet to inspect its spending and plan; selecting one opens its focused budget.
- **Living Orbit** — elliptical rings, staggered entrance, smooth angular motion, breathing core, ripples, rotating arcs and a liquid wave. Category icons, names and amounts move as one unit inside each planet group. Motion pauses off-screen and respects `prefers-reduced-motion`.
- **Transactions** — a searchable ledger with type, category and member filters, plus add, edit and delete. Entries are stored in integer cents.
- **Budget planner** — monthly envelope allocations, utilization, over-budget callouts, per-category focus and a previous-month comparison.
- **Bills & calendar** — recurring bills, a seven-day due strip, mark-paid/undo actions that post or remove a linked ledger expense, and payment history.
- **Savings goals** — goals with contributions and withdrawals that update progress without inflating income or expenses.
- **Reports** — a six-month cashflow chart from actual dated transactions, category shares, plan-vs-actual rows and an explicit reconciliation line. Months without activity are labelled, not fabricated.
- **Categories & Members** — edit the vocabulary and household attribution used throughout the workspace.
- **Quick capture & command palette** — `Q` opens a transaction drawer, `Ctrl/⌘ K` opens jump-to-anything.
- **Settings** — currency, budget period start day, household name, JSON backup export/import and demo reset.

## Using it

Start on Overview to see the month at a glance. Add an entry with **Add entry** or `Q`; it immediately updates the orbit, budgets, bills and reports. Use the month selector to move through recent periods, click an orbit planet to focus its envelope, mark a bill paid when it is settled, and record goal contributions as transfers. Export a backup from Settings if you want to move the household to another browser. Data lives in this browser's `localStorage` only; the app makes no external requests.

---

<sub>Entered on [make.fun](https://make.fun/?ref=cqgzdeqr&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
