'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const finance = require('../app/finance.js');

test('money parsing keeps decimal values in integer cents', () => {
  assert.equal(finance.parseMoney('1,204.09'), 120409);
  assert.equal(finance.parseMoney('0.1'), 10);
  assert.equal(finance.parseMoney('-8.25'), -825);
  assert.equal(finance.parseMoney('2.999'), null);
  assert.equal(finance.parseMoney('not money'), null);
});

test('date validation rejects impossible dates and month keys stay stable', () => {
  assert.equal(finance.isValidDate('2026-02-28'), true);
  assert.equal(finance.isValidDate('2026-02-29'), false);
  assert.equal(finance.isValidDate('2026-13-01'), false);
  assert.equal(finance.monthKey('2026-11-28'), '2026-11');
});

test('six-month reporting uses actual ledger totals and keeps empty months explicit', () => {
  const transactions = [
    { type: 'income', amount: 845000, date: '2026-11-01' },
    { type: 'expense', amount: 417890, date: '2026-11-12' },
    { type: 'contribution', amount: 55000, date: '2026-11-20' },
    { type: 'income', amount: 500000, date: '2026-08-01' },
    { type: 'expense', amount: 190000, date: '2026-08-04' },
  ];
  const series = finance.monthSeries(transactions, '2026-11', 6);
  assert.deepEqual(series.map((month) => month.key), ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11']);
  assert.equal(series[0].hasCashflow, false);
  assert.equal(series[0].income, 0);
  assert.equal(series[0].expenses, 0);
  assert.equal(series[0].cashEntries, 0);
  assert.equal(series[2].income, 500000);
  assert.equal(series[2].expenses, 190000);
  assert.equal(series[5].income - series[5].expenses, 427110);
  assert.equal(series[5].contributions, 55000);
  assert.equal(finance.monthSeries(transactions.filter((item) => item.date !== '2026-11-01'), '2026-11', 6)[5].income, 0, 'edited or deleted transactions are reflected on recomputation');
});

test('income and expenses reconcile while savings transfers stay separate', () => {
  const transactions = [
    { type: 'income', amount: 410000, date: '2026-11-01' },
    { type: 'expense', amount: 17325, date: '2026-11-02' },
    { type: 'contribution', amount: 5000, date: '2026-11-03' },
    { type: 'withdrawal', amount: 1000, date: '2026-11-04' },
    { type: 'expense', amount: 20000, date: '2026-10-31' },
  ];
  assert.deepEqual(finance.totals(transactions, '2026-11'), {
    income: 410000, expenses: 17325, contributions: 5000, withdrawals: 1000, count: 4,
  });
  assert.equal(finance.balance(90000, transactions), 462675);
});

test('budget actuals only include posted expenses and always reconcile by category', () => {
  const categories = [{ id: 'home' }, { id: 'food' }];
  const budgets = [{ categoryId: 'home', amount: 180000 }, { categoryId: 'food', amount: 50000 }];
  const transactions = [
    { type: 'expense', categoryId: 'home', amount: 180000, date: '2026-11-01' },
    { type: 'expense', categoryId: 'food', amount: 21125, date: '2026-11-04' },
    { type: 'contribution', categoryId: 'food', amount: 10000, date: '2026-11-06' },
    { type: 'income', categoryId: 'home', amount: 500000, date: '2026-11-15' },
  ];
  const report = finance.budgetSummary(budgets, transactions, categories, '2026-11');
  assert.equal(report.planned, 230000);
  assert.equal(report.spent, 201125);
  assert.equal(report.remaining, 28875);
  assert.equal(report.lines[1].utilization, 0.4225);
});

test('goal balances react to edits and deletions in the transaction source', () => {
  const goal = { id: 'coast', openingAmount: 10000 };
  let transactions = [
    { id: 'a', type: 'contribution', goalId: 'coast', amount: 5000 },
    { id: 'b', type: 'withdrawal', goalId: 'coast', amount: 1250 },
  ];
  assert.equal(finance.goalBalance(goal, transactions), 13750);
  transactions = transactions.map((item) => item.id === 'a' ? { ...item, amount: 7000 } : item);
  assert.equal(finance.goalBalance(goal, transactions), 15750);
  transactions = transactions.filter((item) => item.id !== 'b');
  assert.equal(finance.goalBalance(goal, transactions), 17000);
});
