(function attachFinance(root, factory) {
  const finance = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = finance;
  if (root) root.HomeLedgerFinance = finance;
})(typeof globalThis !== 'undefined' ? globalThis : this, function createFinance() {
  'use strict';

  const roundCents = (value) => Math.round((Number(value) + Number.EPSILON) * 100);

  function parseMoney(input) {
    const raw = String(input ?? '').trim().replace(/[$,\s]/g, '');
    if (!/^-?(?:\d+|\d*\.\d{1,2})$/.test(raw) || raw === '' || raw === '-') return null;
    const amount = Number(raw);
    if (!Number.isFinite(amount)) return null;
    return roundCents(amount);
  }

  function formatMoney(cents, currency = 'USD', locale = 'en-US') {
    const amount = Number(cents || 0) / 100;
    return new Intl.NumberFormat(locale, {
      style: 'currency', currency, maximumFractionDigits: currency === 'JPY' ? 0 : 2,
      minimumFractionDigits: currency === 'JPY' ? 0 : 2,
    }).format(amount);
  }

  function monthKey(date, periodStart = 1) {
    if (!isValidDate(date)) return '';
    let [year, month] = date.slice(0, 7).split('-').map(Number);
    if (Number(date.slice(8, 10)) < Number(periodStart)) {
      month -= 1;
      if (month < 1) { month = 12; year -= 1; }
    }
    return `${year}-${String(month).padStart(2, '0')}`;
  }

  function isValidDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split('-').map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
  }

  function inMonth(transaction, key, periodStart = 1) {
    return monthKey(transaction.date, periodStart) === key;
  }

  function totals(transactions, key = '', periodStart = 1) {
    return transactions.reduce((result, transaction) => {
      if (key && !inMonth(transaction, key, periodStart)) return result;
      if (transaction.type === 'income') result.income += transaction.amount;
      else if (transaction.type === 'expense') result.expenses += transaction.amount;
      else if (transaction.type === 'contribution') result.contributions += transaction.amount;
      else if (transaction.type === 'withdrawal') result.withdrawals += transaction.amount;
      result.count += 1;
      return result;
    }, { income: 0, expenses: 0, contributions: 0, withdrawals: 0, count: 0 });
  }

  function monthSeries(transactions, endKey, length = 6, periodStart = 1) {
    if (!/^\d{4}-\d{2}$/.test(endKey) || !Number.isInteger(length) || length < 1) return [];
    const [year, month] = endKey.split('-').map(Number);
    return Array.from({ length }, (_, index) => {
      const date = new Date(Date.UTC(year, month - length + index, 1));
      const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
      const monthTransactions = transactions.filter((transaction) => inMonth(transaction, key, periodStart));
      const summary = totals(monthTransactions, key, periodStart);
      return {
        key,
        ...summary,
        cashEntries: monthTransactions.filter((transaction) => transaction.type === 'income' || transaction.type === 'expense').length,
        hasCashflow: monthTransactions.some((transaction) => transaction.type === 'income' || transaction.type === 'expense'),
      };
    });
  }

  function balance(openingBalance, transactions) {
    return transactions.reduce((current, transaction) => {
      if (transaction.type === 'income') return current + transaction.amount;
      if (transaction.type === 'expense') return current - transaction.amount;
      return current;
    }, Number(openingBalance || 0));
  }

  function spendingByCategory(transactions, categories, key = '', periodStart = 1) {
    const values = new Map(categories.map((category) => [category.id, 0]));
    for (const transaction of transactions) {
      if (transaction.type !== 'expense' || (key && !inMonth(transaction, key, periodStart))) continue;
      values.set(transaction.categoryId, (values.get(transaction.categoryId) || 0) + transaction.amount);
    }
    return values;
  }

  function goalBalance(goal, transactions) {
    return transactions.reduce((amount, transaction) => {
      if (transaction.goalId !== goal.id) return amount;
      if (transaction.type === 'contribution') return amount + transaction.amount;
      if (transaction.type === 'withdrawal') return amount - transaction.amount;
      return amount;
    }, Number(goal.openingAmount || 0));
  }

  function budgetSummary(budgets, transactions, categories, key = '', periodStart = 1) {
    const actual = spendingByCategory(transactions, categories, key, periodStart);
    const lines = budgets.map((budget) => {
      const spent = actual.get(budget.categoryId) || 0;
      const planned = Number(budget.amount || 0);
      return { ...budget, planned, spent, remaining: planned - spent, utilization: planned > 0 ? spent / planned : 0 };
    });
    return {
      lines,
      planned: lines.reduce((sum, line) => sum + line.planned, 0),
      spent: lines.reduce((sum, line) => sum + line.spent, 0),
      remaining: lines.reduce((sum, line) => sum + line.remaining, 0),
    };
  }

  function sum(items, key) {
    return items.reduce((total, item) => total + Number(item[key] || 0), 0);
  }

  return { parseMoney, formatMoney, monthKey, isValidDate, totals, monthSeries, balance, spendingByCategory, goalBalance, budgetSummary, sum };
});
