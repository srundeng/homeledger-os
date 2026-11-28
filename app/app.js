(function startHomeLedger() {
  'use strict';

  const Finance = window.HomeLedgerFinance;
  const STORAGE_KEY = 'homeledger-os.household.v1';
  const DEMO_MONTH = '2026-11';
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const seed = {
    version: 1,
    settings: { currency: 'USD', periodStart: 1, householdName: 'Harper household', theme: 'ivory' },
    openingBalance: 850000,
    accounts: [
      { id: 'checking', name: 'Joint checking', kind: 'Checking' },
      { id: 'savings', name: 'Family savings', kind: 'Savings' },
      { id: 'cash', name: 'Household cash', kind: 'Cash' },
    ],
    members: [
      { id: 'morgan', name: 'Morgan Harper', role: 'Household owner', initials: 'MH', tone: 'olive' },
      { id: 'alex', name: 'Alex Harper', role: 'Household member', initials: 'AH', tone: 'rust' },
      { id: 'riley', name: 'Riley Harper', role: 'Family member', initials: 'RH', tone: 'blue' },
    ],
    categories: [
      { id: 'home', name: 'Home', icon: '⌂', color: '#83a994' },
      { id: 'food', name: 'Food & market', icon: '◔', color: '#d7b678' },
      { id: 'utilities', name: 'Utilities', icon: 'ϟ', color: '#92b1a4' },
      { id: 'transport', name: 'Transport', icon: '↗', color: '#9ea8bd' },
      { id: 'care', name: 'Family care', icon: '✿', color: '#c98172' },
      { id: 'health', name: 'Health', icon: '＋', color: '#9bb9a4' },
      { id: 'lifestyle', name: 'Lifestyle', icon: '✳', color: '#d6b987' },
      { id: 'subscriptions', name: 'Subscriptions', icon: '◉', color: '#a7aac1' },
      { id: 'giving', name: 'Giving', icon: '♡', color: '#d39b8b' },
      { id: 'household', name: 'Household', icon: '▧', color: '#b4a589' },
      { id: 'income', name: 'Income', icon: '↙', color: '#83a994' },
    ],
    budgets: [
      { categoryId: 'home', amount: 184000 }, { categoryId: 'food', amount: 85000 },
      { categoryId: 'utilities', amount: 36000 }, { categoryId: 'transport', amount: 42000 },
      { categoryId: 'care', amount: 61000 }, { categoryId: 'health', amount: 18000 },
      { categoryId: 'lifestyle', amount: 32000 }, { categoryId: 'subscriptions', amount: 9000 },
      { categoryId: 'giving', amount: 15000 }, { categoryId: 'household', amount: 25000 },
    ],
    goals: [
      { id: 'reserve', name: 'Quiet water reserve', purpose: 'Six months of breathing room', target: 900000, openingAmount: 290000, icon: '◉', color: '#83a994' },
      { id: 'coast', name: 'Coastline week', purpose: 'A slow summer by the sea', target: 420000, openingAmount: 175000, icon: '⌁', color: '#d6b987' },
      { id: 'school', name: 'Riley’s next chapter', purpose: 'Learning fund', target: 300000, openingAmount: 108000, icon: '✳', color: '#c98172' },
    ],
    bills: [
      { id: 'rent', name: 'Willow Lane rent', amount: 180000, categoryId: 'home', accountId: 'checking', nextDue: '2026-12-01', frequency: 'Monthly', autopay: true, icon: '⌂' },
      { id: 'power', name: 'Electric & gas', amount: 16800, categoryId: 'utilities', accountId: 'checking', nextDue: '2026-12-04', frequency: 'Monthly', autopay: false, icon: 'ϟ' },
      { id: 'internet', name: 'Home internet', amount: 7900, categoryId: 'utilities', accountId: 'checking', nextDue: '2026-12-07', frequency: 'Monthly', autopay: true, icon: '⌁' },
      { id: 'carebill', name: 'Juniper after-school', amount: 58000, categoryId: 'care', accountId: 'checking', nextDue: '2026-12-15', frequency: 'Monthly', autopay: false, icon: '✿' },
      { id: 'phone', name: 'Family mobile plan', amount: 11600, categoryId: 'utilities', accountId: 'checking', nextDue: '2026-12-18', frequency: 'Monthly', autopay: true, icon: '◉' },
      { id: 'insurance', name: 'Home & auto cover', amount: 14200, categoryId: 'transport', accountId: 'checking', nextDue: '2026-12-20', frequency: 'Monthly', autopay: true, icon: '◇' },
      { id: 'water', name: 'Water service', amount: 4800, categoryId: 'utilities', accountId: 'checking', nextDue: '2026-12-23', frequency: 'Monthly', autopay: false, icon: '≈' },
    ],
    transactions: [
      { id: 'aug-salary-m', type: 'income', amount: 485000, date: '2026-08-01', description: 'Morgan · Cedar Studio', categoryId: 'income', accountId: 'checking', memberId: 'morgan', note: 'Monthly pay' },
      { id: 'aug-salary-a', type: 'income', amount: 334000, date: '2026-08-15', description: 'Alex · Northline Works', categoryId: 'income', accountId: 'checking', memberId: 'alex', note: 'Monthly pay' },
      { id: 'aug-rent', type: 'expense', amount: 180000, date: '2026-08-01', description: 'Willow Lane rent', categoryId: 'home', accountId: 'checking', memberId: 'morgan', billId: 'rent', billCycle: '2026-08' },
      { id: 'aug-market', type: 'expense', amount: 41200, date: '2026-08-03', description: 'Juniper Market', categoryId: 'food', accountId: 'checking', memberId: 'alex' },
      { id: 'aug-power', type: 'expense', amount: 15400, date: '2026-08-04', description: 'Electric & gas', categoryId: 'utilities', accountId: 'checking', memberId: 'morgan', billId: 'power', billCycle: '2026-08' },
      { id: 'aug-care', type: 'expense', amount: 58000, date: '2026-08-15', description: 'Juniper after-school', categoryId: 'care', accountId: 'checking', memberId: 'morgan', billId: 'carebill', billCycle: '2026-08' },
      { id: 'aug-groceries', type: 'expense', amount: 26800, date: '2026-08-19', description: 'Green Basket Co-op', categoryId: 'food', accountId: 'checking', memberId: 'morgan' },
      { id: 'aug-fuel', type: 'expense', amount: 9200, date: '2026-08-22', description: 'Harbor Fuel', categoryId: 'transport', accountId: 'checking', memberId: 'alex' },
      { id: 'aug-dinner', type: 'expense', amount: 13800, date: '2026-08-25', description: 'Saffron Table', categoryId: 'lifestyle', accountId: 'checking', memberId: 'alex' },
      { id: 'aug-stream', type: 'expense', amount: 1899, date: '2026-08-27', description: 'Northstar Video', categoryId: 'subscriptions', accountId: 'checking', memberId: 'morgan' },

      { id: 'sep-salary-m', type: 'income', amount: 502000, date: '2026-09-01', description: 'Morgan · Cedar Studio', categoryId: 'income', accountId: 'checking', memberId: 'morgan', note: 'Monthly pay' },
      { id: 'sep-salary-a', type: 'income', amount: 316000, date: '2026-09-15', description: 'Alex · Northline Works', categoryId: 'income', accountId: 'checking', memberId: 'alex', note: 'Monthly pay' },
      { id: 'sep-rent', type: 'expense', amount: 180000, date: '2026-09-01', description: 'Willow Lane rent', categoryId: 'home', accountId: 'checking', memberId: 'morgan', billId: 'rent', billCycle: '2026-09' },
      { id: 'sep-market', type: 'expense', amount: 48500, date: '2026-09-03', description: 'Juniper Market', categoryId: 'food', accountId: 'checking', memberId: 'alex' },
      { id: 'sep-power', type: 'expense', amount: 17300, date: '2026-09-04', description: 'Electric & gas', categoryId: 'utilities', accountId: 'checking', memberId: 'morgan', billId: 'power', billCycle: '2026-09' },
      { id: 'sep-care', type: 'expense', amount: 58000, date: '2026-09-15', description: 'Juniper after-school', categoryId: 'care', accountId: 'checking', memberId: 'morgan', billId: 'carebill', billCycle: '2026-09' },
      { id: 'sep-groceries', type: 'expense', amount: 29600, date: '2026-09-18', description: 'Green Basket Co-op', categoryId: 'food', accountId: 'checking', memberId: 'morgan' },
      { id: 'sep-water', type: 'expense', amount: 5100, date: '2026-09-21', description: 'Water service', categoryId: 'utilities', accountId: 'checking', memberId: 'morgan', billId: 'water', billCycle: '2026-09' },
      { id: 'sep-train', type: 'expense', amount: 15400, date: '2026-09-23', description: 'Metro monthly pass', categoryId: 'transport', accountId: 'checking', memberId: 'alex' },
      { id: 'sep-books', type: 'expense', amount: 8500, date: '2026-09-25', description: 'Little Finch Books', categoryId: 'household', accountId: 'checking', memberId: 'riley' },
      { id: 'sep-giving', type: 'expense', amount: 5000, date: '2026-09-27', description: 'Community pantry', categoryId: 'giving', accountId: 'checking', memberId: 'morgan' },

      { id: 'oct-salary-m', type: 'income', amount: 510000, date: '2026-10-01', description: 'Morgan · Cedar Studio', categoryId: 'income', accountId: 'checking', memberId: 'morgan', note: 'Monthly pay' },
      { id: 'oct-salary-a', type: 'income', amount: 316000, date: '2026-10-15', description: 'Alex · Northline Works', categoryId: 'income', accountId: 'checking', memberId: 'alex', note: 'Monthly pay' },
      { id: 'oct-rent', type: 'expense', amount: 180000, date: '2026-10-01', description: 'Willow Lane rent', categoryId: 'home', accountId: 'checking', memberId: 'morgan', billId: 'rent', billCycle: '2026-10' },
      { id: 'oct-market', type: 'expense', amount: 52200, date: '2026-10-02', description: 'Juniper Market', categoryId: 'food', accountId: 'checking', memberId: 'alex' },
      { id: 'oct-power', type: 'expense', amount: 16300, date: '2026-10-04', description: 'Electric & gas', categoryId: 'utilities', accountId: 'checking', memberId: 'morgan', billId: 'power', billCycle: '2026-10' },
      { id: 'oct-care', type: 'expense', amount: 58000, date: '2026-10-15', description: 'Juniper after-school', categoryId: 'care', accountId: 'checking', memberId: 'morgan', billId: 'carebill', billCycle: '2026-10' },
      { id: 'oct-grocery', type: 'expense', amount: 31600, date: '2026-10-18', description: 'Green Basket Co-op', categoryId: 'food', accountId: 'checking', memberId: 'morgan' },
      { id: 'oct-phone', type: 'expense', amount: 11600, date: '2026-10-18', description: 'Family mobile plan', categoryId: 'utilities', accountId: 'checking', memberId: 'alex', billId: 'phone', billCycle: '2026-10' },
      { id: 'oct-fuel', type: 'expense', amount: 11800, date: '2026-10-21', description: 'Harbor Fuel', categoryId: 'transport', accountId: 'checking', memberId: 'alex' },
      { id: 'oct-clinic', type: 'expense', amount: 7600, date: '2026-10-22', description: 'Willow Family Dental', categoryId: 'health', accountId: 'checking', memberId: 'riley' },
      { id: 'oct-supply', type: 'expense', amount: 12400, date: '2026-10-25', description: 'Corner Hardware', categoryId: 'household', accountId: 'checking', memberId: 'morgan' },
      { id: 'oct-meal', type: 'expense', amount: 9500, date: '2026-10-28', description: 'Little Fern Café', categoryId: 'lifestyle', accountId: 'checking', memberId: 'alex' },
      { id: 'oct-reserve', type: 'contribution', amount: 25000, date: '2026-10-30', description: 'Quiet water reserve', categoryId: 'home', accountId: 'savings', memberId: 'morgan', goalId: 'reserve' },

      { id: 'nov-salary-m', type: 'income', amount: 510000, date: '2026-11-01', description: 'Morgan · Cedar Studio', categoryId: 'income', accountId: 'checking', memberId: 'morgan', note: 'Monthly pay' },
      { id: 'nov-rent', type: 'expense', amount: 180000, date: '2026-11-01', description: 'Willow Lane rent', categoryId: 'home', accountId: 'checking', memberId: 'morgan', billId: 'rent', billCycle: '2026-11' },
      { id: 'nov-power', type: 'expense', amount: 16800, date: '2026-11-04', description: 'Electric & gas', categoryId: 'utilities', accountId: 'checking', memberId: 'morgan', billId: 'power', billCycle: '2026-11' },
      { id: 'nov-market', type: 'expense', amount: 48350, date: '2026-11-05', description: 'Juniper Market', categoryId: 'food', accountId: 'checking', memberId: 'alex' },
      { id: 'nov-internet', type: 'expense', amount: 7900, date: '2026-11-07', description: 'Home internet', categoryId: 'utilities', accountId: 'checking', memberId: 'morgan', billId: 'internet', billCycle: '2026-11' },
      { id: 'nov-goal-reserve', type: 'contribution', amount: 30000, date: '2026-11-08', description: 'Quiet water reserve', categoryId: 'home', accountId: 'savings', memberId: 'morgan', goalId: 'reserve' },
      { id: 'nov-grocery', type: 'expense', amount: 32140, date: '2026-11-10', description: 'Green Basket Co-op', categoryId: 'food', accountId: 'checking', memberId: 'morgan' },
      { id: 'nov-salary-a', type: 'income', amount: 335000, date: '2026-11-15', description: 'Alex · Northline Works', categoryId: 'income', accountId: 'checking', memberId: 'alex', note: 'Monthly pay' },
      { id: 'nov-care', type: 'expense', amount: 58000, date: '2026-11-15', description: 'Juniper after-school', categoryId: 'care', accountId: 'checking', memberId: 'morgan', billId: 'carebill', billCycle: '2026-11' },
      { id: 'nov-phone', type: 'expense', amount: 11600, date: '2026-11-18', description: 'Family mobile plan', categoryId: 'utilities', accountId: 'checking', memberId: 'alex', billId: 'phone', billCycle: '2026-11' },
      { id: 'nov-train', type: 'expense', amount: 16200, date: '2026-11-19', description: 'Metro monthly pass', categoryId: 'transport', accountId: 'checking', memberId: 'alex' },
      { id: 'nov-grocery2', type: 'expense', amount: 25900, date: '2026-11-20', description: 'Market Square Produce', categoryId: 'food', accountId: 'checking', memberId: 'morgan' },
      { id: 'nov-goal-coast', type: 'contribution', amount: 15000, date: '2026-11-22', description: 'Coastline week', categoryId: 'lifestyle', accountId: 'savings', memberId: 'alex', goalId: 'coast' },
      { id: 'nov-dental', type: 'expense', amount: 7800, date: '2026-11-23', description: 'Willow Family Dental', categoryId: 'health', accountId: 'checking', memberId: 'riley' },
      { id: 'nov-water', type: 'expense', amount: 4800, date: '2026-11-24', description: 'Water service', categoryId: 'utilities', accountId: 'checking', memberId: 'morgan', billId: 'water', billCycle: '2026-11' },
      { id: 'nov-cafe', type: 'expense', amount: 8400, date: '2026-11-26', description: 'Little Fern Café', categoryId: 'lifestyle', accountId: 'checking', memberId: 'alex' },
      { id: 'nov-goal-school', type: 'contribution', amount: 10000, date: '2026-11-27', description: 'Riley’s next chapter', categoryId: 'care', accountId: 'savings', memberId: 'morgan', goalId: 'school' },
    ],
  };

  const state = loadState();
  const ui = {
    route: location.hash.replace(/^#\/?/, '') || 'overview',
    viewMonth: DEMO_MONTH,
    focusCategory: '',
    transactionSearch: '',
    transactionType: 'all',
    transactionCategory: 'all',
    transactionMember: 'all',
    commandIndex: 0,
    commandQuery: '',
    commandItems: [],
    drawerContext: '',
  };

  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function loadState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (parsed && parsed.version === 1 && Array.isArray(parsed.transactions) && Array.isArray(parsed.categories)) return parsed;
    } catch (error) { /* A damaged local backup falls back to the bundled household sample. */ }
    return clone(seed);
  }
  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    updateCounts();
  }
  function currentMonth() { return ui.viewMonth || DEMO_MONTH; }
  function money(value) { return Finance.formatMoney(value, state.settings.currency); }
  function amountInput(cents) { return (Number(cents || 0) / 100).toFixed(2); }
  function newId(prefix) { return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`; }
  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  }
  function category(id) { return state.categories.find((item) => item.id === id) || { id: '', name: 'Unsorted', icon: '◌', color: '#a6b3a7' }; }
  function member(id) { return state.members.find((item) => item.id === id) || { id: '', name: 'Household', initials: 'HH', tone: 'blue' }; }
  function account(id) { return state.accounts.find((item) => item.id === id) || { id: '', name: 'Joint checking' }; }
  function dateNow() { return new Date().toISOString().slice(0, 10); }
  function dateLabel(date, options = {}) {
    if (!Finance.isValidDate(date)) return 'No date';
    return new Intl.DateTimeFormat('en-US', { month: options.month || 'short', day: 'numeric', year: options.year ? 'numeric' : undefined, timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
  }
  function monthLabel(key, format = 'long') {
    const [year, month] = key.split('-').map(Number);
    return new Intl.DateTimeFormat('en-US', { month: format, year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(year, month - 1, 1)));
  }
  function monthOptions() {
    const [year, month] = currentMonth().split('-').map(Number);
    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date(Date.UTC(year, month - 1 - index, 1));
      const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
      return `<option value="${key}" ${key === currentMonth() ? 'selected' : ''}>${esc(monthLabel(key))}</option>`;
    }).join('');
  }
  function periodKey(date) { return Finance.monthKey(date, state.settings.periodStart); }
  function currentTotals(key = currentMonth()) { return Finance.totals(state.transactions, key, state.settings.periodStart); }
  function actualSpend(key = currentMonth()) { return Finance.spendingByCategory(state.transactions, state.categories, key, state.settings.periodStart); }
  function budgetData(key = currentMonth()) {
    const monthBudgets = getBudgets(key);
    const activeBudgets = ui.focusCategory ? monthBudgets.filter((line) => line.categoryId === ui.focusCategory) : monthBudgets;
    return Finance.budgetSummary(activeBudgets, state.transactions, state.categories, key, state.settings.periodStart);
  }
  function getBudgets(key) {
    if (state.budgetHistory && Array.isArray(state.budgetHistory[key])) return state.budgetHistory[key];
    return state.budgets;
  }
  function householdBalance() { return Finance.balance(state.openingBalance, state.transactions); }
  function categoryName(id) { return category(id).name; }
  function eventTypeLabel(type) {
    return ({ income: 'Income', expense: 'Expense', contribution: 'Contribution', withdrawal: 'Withdrawal' })[type] || type;
  }
  function signedAmount(transaction) {
    if (transaction.type === 'income') return `+${money(transaction.amount)}`;
    if (transaction.type === 'withdrawal') return `+${money(transaction.amount)}`;
    if (transaction.type === 'contribution') return `−${money(transaction.amount)}`;
    return `−${money(transaction.amount)}`;
  }
  function amountClass(type) {
    return type === 'income' ? 'amount-income' : (type === 'contribution' || type === 'withdrawal' ? 'amount-transfer' : 'amount-expense');
  }
  function trendPercent(current, previous) {
    if (!previous) return current ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
  }
  function budgetProgressClass(utilization) { return utilization >= 1 ? 'over' : (utilization >= .78 ? 'warn' : ''); }
  function budgetProgressWidth(utilization) { return `${Math.max(0, Math.min(100, utilization * 100))}%`; }
  function typeIcon(type) { return ({ income: '↙', expense: '↗', contribution: '✳', withdrawal: '↗' })[type] || '◌'; }
  function statusForBill(bill) {
    const cycle = Finance.monthKey(bill.nextDue);
    const paid = state.transactions.some((transaction) => transaction.billId === bill.id && (transaction.billCycle || Finance.monthKey(transaction.date)) === cycle && transaction.type === 'expense');
    if (paid) return { label: 'Paid early', className: 'paid', paid: true };
    const delta = Math.ceil((new Date(`${bill.nextDue}T12:00:00Z`) - new Date(`${dateNow()}T12:00:00Z`)) / 86400000);
    if (delta < 0) return { label: `${Math.abs(delta)} days late`, className: 'overdue', paid: false };
    if (delta <= 3) return { label: delta === 0 ? 'Due today' : `Due in ${delta}d`, className: 'due', paid: false };
    return { label: 'Upcoming', className: 'upcoming', paid: false };
  }
  function updateCounts() {
    const count = document.getElementById('transaction-count');
    if (count) count.textContent = String(state.transactions.length);
    document.querySelectorAll('[data-route]').forEach((link) => link.classList.toggle('active', link.dataset.route === ui.route));
  }
  function changeRoute(route, options = {}) {
    if (!route) return;
    ui.route = route;
    if (!options.keepFocus && route !== 'budget') ui.focusCategory = '';
    if (location.hash !== `#/${route}`) history.replaceState(null, '', `#/${route}`);
    render();
    window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'instant' : 'smooth' });
  }
  function render() {
    const labels = { overview: 'Overview', transactions: 'Transactions', budget: 'Budget planner', bills: 'Bills & calendar', goals: 'Savings goals', reports: 'Financial reports', categories: 'Categories', household: 'Household members', settings: 'Settings' };
    const label = labels[ui.route] || labels.overview;
    if (!labels[ui.route]) ui.route = 'overview';
    document.getElementById('page-label').textContent = label;
    document.getElementById('mobile-month').querySelector('span').textContent = monthLabel(currentMonth());
    document.title = `${label} · HomeLedger OS`;
    updateCounts();
    const page = document.getElementById('page-content');
    const rail = document.getElementById('intelligence');
    page.innerHTML = renderRoute();
    rail.innerHTML = renderIntelligence();
    bindPageControls();
  }

  function renderRoute() {
    switch (ui.route) {
      case 'transactions': return renderTransactions();
      case 'budget': return renderBudget();
      case 'bills': return renderBills();
      case 'goals': return renderGoals();
      case 'reports': return renderReports();
      case 'categories': return renderCategories();
      case 'household': return renderHousehold();
      case 'settings': return renderSettings();
      default: return renderOverview();
    }
  }

  function renderHeading(title, subtitle, action = '') {
    return `<div class="page-heading"><div><div class="eyebrow"><i></i> THE LIVING ORBIT</div><h1>${title}</h1><p>${subtitle}</p></div><div class="heading-actions">${action}</div></div>`;
  }
  function renderMonthPicker() {
    return `<select class="month-select" id="month-select" aria-label="Budget month">${monthOptions()}</select>`;
  }
  function sparkline() {
    const vals = ['17,24 35,19 52,20 69,13 87,18 104,8 118,10'];
    return `<svg class="balance-spark" viewBox="0 0 120 34" aria-hidden="true"><path d="M${vals[0]}" fill="none" stroke="#a4c1a6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 24 C31 25 34 14 51 20 S72 8 87 18 S101 8 118 10" fill="none" stroke="#e9b978" stroke-width="1" opacity=".8"/></svg>`;
  }
  function renderOverview() {
    const totals = currentTotals();
    const previous = currentTotals(previousMonth(currentMonth()));
    const net = totals.income - totals.expenses;
    const title = renderHeading('A clear view of home.', 'Your money has a shape. See where it is moving this month.', renderMonthPicker());
    return `${title}
      <section class="balance-card" aria-label="Household balance">
        <div class="balance-main"><div class="balance-label"><i></i> Household balance</div><div class="balance-value">${money(householdBalance())}</div><div class="balance-sub"><span class="trend-pill">↗ ${trendPercent(householdBalance(), Finance.balance(state.openingBalance, state.transactions.filter((t) => t.date < `${currentMonth()}-01`)))}% this month</span><span>Across ${state.accounts.length} accounts</span></div></div>
        <div class="balance-side"><div><div class="balance-side-label">Net cash flow</div><strong>${net >= 0 ? '+' : '−'}${money(Math.abs(net))}</strong><small>${monthLabel(currentMonth())}</small></div>${sparkline()}</div>
      </section>
      <section class="summary-grid" aria-label="Monthly summary">
        <article class="card summary-card"><div class="summary-label"><span class="summary-mark income">↙</span> Money in</div><div class="summary-value">${money(totals.income)}<small>${signedTrend(totals.income, previous.income)} vs last month</small></div></article>
        <article class="card summary-card"><div class="summary-label"><span class="summary-mark expense">↗</span> Money out</div><div class="summary-value">${money(totals.expenses)}<small>${signedTrend(totals.expenses, previous.expenses, true)} vs last month</small></div></article>
        <article class="card summary-card"><div class="summary-label"><span class="summary-mark flow">⌁</span> Left to direct</div><div class="summary-value">${money(net)}<small>${net >= 0 ? 'a positive month so far' : 'spending is ahead of income'}</small></div></article>
      </section>
      ${renderOrbit()}
      <div class="dashboard-lower"><section class="card budget-mini"><div class="card-head"><div><h2>Budget pulse</h2><p>${money(budgetData().spent)} of ${money(budgetData().planned)} allocated</p></div><button class="text-link" data-go="budget">Open planner ↗</button></div>${renderBudgetRows(4)}</section>
      <section class="card activity-mini"><div class="card-head"><div><h2>Recent movement</h2><p>Latest household activity</p></div><button class="text-link" data-go="transactions">See history ↗</button></div>${renderActivity(4)}</section></div>`;
  }
  function previousMonth(key) {
    const [year, month] = key.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 2, 1));
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
  }
  function signedTrend(current, previous, inverse = false) {
    const difference = current - previous;
    const percent = previous ? Math.round(Math.abs(difference / previous) * 100) : (current ? 100 : 0);
    const positive = inverse ? difference <= 0 : difference >= 0;
    return `<span style="color:${positive ? '#648267' : '#b36b5d'}">${difference >= 0 ? '↑' : '↓'} ${percent}%</span>`;
  }
  function renderOrbit() {
    const data = budgetData();
    const totals = currentTotals();
    const nodes = data.lines.filter((line) => line.spent > 0 || line.planned > 0).slice(0, 8);
    const positions = [[50, 16], [75, 26], [86, 57], [72, 83], [47, 88], [24, 76], [16, 47], [30, 22]];
    const paths = `<ellipse class="orbit-path" cx="50%" cy="52%" rx="41%" ry="39%" transform="rotate(-8 50% 52%)"/><ellipse class="orbit-path alt" cx="50%" cy="52%" rx="32%" ry="48%" transform="rotate(29 50% 52%)"/><path class="orbit-path" d="M7% 56% C25% 8%, 55% 11%, 94% 52% C82% 91%, 43% 99%, 9% 61%"/><path class="orbit-link" d="M18% 49% Q33% 34% 50% 52% M75% 27% Q67% 44% 50% 52% M72% 82% Q60% 68% 50% 52% M25% 76% Q34% 63% 50% 52%"/>`;
    const bubbles = nodes.map((line, index) => {
      const point = positions[index % positions.length];
      const info = category(line.categoryId);
      const size = line.utilization > 1 ? 43 : (line.utilization > .75 ? 39 : 35);
      return `<button class="orbit-node ${line.utilization > .88 ? 'node-alert' : ''}" data-focus-category="${esc(line.categoryId)}" style="left:${point[0]}%;top:${point[1]}%;--node-size:${size}px;--node-color:${esc(info.color)}" aria-label="${esc(info.name)}, spent ${money(line.spent)} of ${money(line.planned)}"><span class="node-disc">${esc(info.icon)}</span><span class="node-name">${esc(info.name)}</span><span class="node-value">${money(line.spent)}</span></button>`;
    }).join('');
    const particles = REDUCED_MOTION ? '' : `<circle class="orbit-flow" r="2.3"><animateMotion dur="13s" repeatCount="indefinite" path="M25 108 C98 8 342 12 416 104 C355 210 100 211 25 108"/></circle><circle class="orbit-flow flow-expense" r="1.8"><animateMotion dur="10s" repeatCount="indefinite" path="M410 130 C321 30 105 32 24 112 C105 193 323 202 410 130"/></circle>`;
    return `<section class="card orbit-card"><div class="orbit-title"><div><h2>Living Orbit</h2><p>Category movement around your household balance</p></div><div class="orbit-legend"><span><i></i>Inflow</span><span><i></i>Outflow</span></div></div><div class="orbit-stage"><svg viewBox="0 0 440 230" preserveAspectRatio="none" aria-hidden="true"><ellipse class="orbit-path" cx="220" cy="119" rx="177" ry="86" transform="rotate(-8 220 119)"/><ellipse class="orbit-path alt" cx="220" cy="119" rx="135" ry="102" transform="rotate(29 220 119)"/><path class="orbit-path" d="M31 129 C62 29 193 18 404 118 C372 212 207 225 37 139"/><path class="orbit-link" d="M66 114 Q138 72 220 119 M330 59 Q294 92 220 119 M318 189 Q276 154 220 119 M105 178 Q151 143 220 119"/>${particles}</svg><div class="orbit-center"><small>Harper home</small><strong>${money(householdBalance())}</strong><span>${money(totals.income - totals.expenses)} net this month</span></div>${bubbles}</div><div class="orbit-footer"><span><b>${data.lines.length}</b> active envelopes</span><span>Choose an orbit to focus its budget ↗</span></div></section>`;
  }
  function renderBudgetRows(limit = 100) {
    const data = budgetData();
    const lines = [...data.lines].sort((a, b) => b.utilization - a.utilization).slice(0, limit);
    if (!lines.length) return `<div class="empty-state"><span>◒</span><b>No category selected</b><p>Add a category budget to begin planning.</p></div>`;
    return lines.map((line) => {
      const info = category(line.categoryId);
      return `<div class="budget-row"><span class="budget-category"><i class="category-swatch" style="--swatch:${esc(info.color)}"></i>${esc(info.name)}</span><span class="progress-track"><i class="progress-fill ${budgetProgressClass(line.utilization)}" style="width:${budgetProgressWidth(line.utilization)};--fill:${esc(info.color)}"></i></span><span class="budget-amount">${money(line.spent)} / ${money(line.planned)}</span></div>`;
    }).join('');
  }
  function renderActivity(limit = 6) {
    const items = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit);
    if (!items.length) return `<div class="empty-state"><span>⇄</span><b>No movement yet</b><p>Your next transaction will appear here.</p></div>`;
    return `<div class="activity-list">${items.map((transaction) => `<div class="activity-item"><span class="activity-icon">${typeIcon(transaction.type)}</span><span class="activity-copy"><b>${esc(transaction.description)}</b><small>${esc(categoryName(transaction.categoryId))} · ${dateLabel(transaction.date)}</small></span><strong class="${amountClass(transaction.type)}">${signedAmount(transaction)}</strong></div>`).join('')}</div>`;
  }

  function renderIntelligence() {
    const data = budgetData();
    const alerts = data.lines.filter((line) => line.utilization >= .78).sort((a, b) => b.utilization - a.utilization);
    const uncategorized = state.transactions.filter((t) => !category(t.categoryId).id).length;
    const [periodYear, periodMonth] = currentMonth().split('-').map(Number);
    const monthEnd = new Date(Date.UTC(periodYear, periodMonth, Number(state.settings.periodStart) - 1, 12));
    const endDays = Math.max(0, Math.ceil((monthEnd - new Date(`${dateNow()}T12:00:00Z`)) / 86400000));
    const insightContent = [];
    if (alerts[0]) {
      const top = alerts[0];
      insightContent.push(`<article class="insight ${top.utilization >= 1 ? 'alert' : 'warning'}"><strong>${esc(categoryName(top.categoryId))} ${top.utilization >= 1 ? 'is over its plan' : 'is nearing its limit'}</strong><p>${money(top.spent)} of ${money(top.planned)} used. ${top.remaining >= 0 ? `${money(top.remaining)} remains.` : `${money(Math.abs(top.remaining))} beyond the envelope.`}</p><button data-go="budget">Review this envelope ↗</button></article>`);
    } else {
      insightContent.push(`<article class="insight"><strong>Room to breathe</strong><p>Every budget envelope is below 78% utilization. ${money(data.remaining)} is still unspent.</p></article>`);
    }
    if (endDays <= 4 && endDays >= 0) insightContent.push(`<article class="insight warning"><strong>${endDays === 0 ? 'Month closes today' : `${endDays} days to month close`}</strong><p>${money(data.remaining)} remains across your current envelopes.</p></article>`);
    if (uncategorized) insightContent.push(`<article class="insight warning"><strong>${uncategorized} transaction${uncategorized === 1 ? '' : 's'} need a category</strong><p>Assign a category so your monthly picture stays accurate.</p><button data-go="transactions">Tidy activity ↗</button></article>`);
    if (!alerts.length && endDays > 4) insightContent.push(`<article class="insight"><strong>Steady rhythm</strong><p>Income is ${money(currentTotals().income)} so far, with a net flow of ${money(currentTotals().income - currentTotals().expenses)}.</p><button data-go="reports">Explore the trend ↗</button></article>`);
    const bills = [...state.bills].sort((a, b) => a.nextDue.localeCompare(b.nextDue)).slice(0, 3);
    const nextGoal = [...state.goals].sort((a, b) => Finance.goalBalance(a, state.transactions) / a.target - Finance.goalBalance(b, state.transactions) / b.target)[0];
    const goalAmount = nextGoal ? Finance.goalBalance(nextGoal, state.transactions) : 0;
    return `<section class="card intelligence-card"><div class="intel-title"><span class="intel-orb">✳</span><span><h2>Money, with context</h2><small>Signals from your household data</small></span></div><div class="intel-content">${insightContent.join('')}<div class="insight-foot">Updated from ${state.transactions.length} household entries · stored on this device</div></div></section>
      <section class="card intelligence-card"><div class="card-head"><div><h2>On the horizon</h2><p>Next scheduled payments</p></div><button class="text-link" data-go="bills">All bills ↗</button></div><div class="bill-list">${bills.map((bill) => `<div class="bill-row"><span class="bill-date"><b>${String(Number(bill.nextDue.slice(8))).padStart(2, '0')}</b><small>${new Date(`${bill.nextDue}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' })}</small></span><span class="bill-copy"><b>${esc(bill.name)}</b><small>${statusForBill(bill).label}</small></span><strong>${money(bill.amount)}</strong></div>`).join('')}</div></section>
      ${nextGoal ? `<section class="card intelligence-card"><div class="card-head"><div><h2>Small steps, together</h2><p>Your nearest milestone</p></div><button class="text-link" data-go="goals">Goals ↗</button></div><div class="intel-goal"><div class="intel-goal-head"><b>${esc(nextGoal.name)}</b><span>${Math.min(100, Math.round(goalAmount / nextGoal.target * 100))}%</span></div><span class="progress-track"><i class="progress-fill" style="width:${Math.min(100, goalAmount / nextGoal.target * 100)}%"></i></span><small>${money(goalAmount)} of ${money(nextGoal.target)} · ${money(Math.max(0, nextGoal.target - goalAmount))} to go</small></div><div class="rail-household">${state.members.map((person) => `<span class="avatar avatar-${esc(person.tone)}">${esc(person.initials)}</span>`).join('')}<small>${state.members.length} people in this orbit</small></div></section>` : ''}`;
  }

  function renderTransactions() {
    const totals = currentTotals();
    const heading = renderHeading('Every move, accounted for.', 'A shared, searchable ledger of the small decisions and big ones.', `<button class="button button-primary" data-action="add-transaction"><span>＋</span> Add transaction</button>`);
    const search = esc(ui.transactionSearch);
    let transactions = [...state.transactions].filter((transaction) => !ui.transactionType || ui.transactionType === 'all' || transaction.type === ui.transactionType)
      .filter((transaction) => ui.transactionCategory === 'all' || transaction.categoryId === ui.transactionCategory)
      .filter((transaction) => ui.transactionMember === 'all' || transaction.memberId === ui.transactionMember)
      .filter((transaction) => !search || `${transaction.description} ${categoryName(transaction.categoryId)} ${member(transaction.memberId).name}`.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => b.date.localeCompare(a.date));
    const rows = transactions.map((transaction) => {
      const cat = category(transaction.categoryId);
      return `<tr><td class="primary-cell">${esc(transaction.description)}${transaction.note ? `<small class="cell-sub">${esc(transaction.note)}</small>` : ''}</td><td>${dateLabel(transaction.date, { year: true })}</td><td><span class="table-category"><i class="category-swatch" style="--swatch:${esc(cat.color)}"></i>${esc(cat.name)}</span></td><td>${esc(member(transaction.memberId).name.split(' ')[0] || 'Household')}</td><td><span class="type-badge ${esc(transaction.type)}">${esc(eventTypeLabel(transaction.type))}</span></td><td><span class="${amountClass(transaction.type)}">${signedAmount(transaction)}</span></td><td><span class="row-actions"><button class="icon-button small" data-edit-transaction="${esc(transaction.id)}" aria-label="Edit ${esc(transaction.description)}">✎</button><button class="icon-button small" data-delete-transaction="${esc(transaction.id)}" aria-label="Delete ${esc(transaction.description)}">×</button></span></td></tr>`;
    }).join('');
    return `${heading}<div class="stat-strip"><div class="stat-chip"><small>Income this month</small><b class="positive">${money(totals.income)}</b></div><div class="stat-chip"><small>Expenses this month</small><b>${money(totals.expenses)}</b></div><div class="stat-chip"><small>Net movement</small><b class="${totals.income - totals.expenses >= 0 ? 'positive' : ''}">${money(totals.income - totals.expenses)}</b></div></div>
      <div class="toolbar"><label class="search-box"><span>⌕</span><input id="transaction-search" placeholder="Search people, places, categories…" value="${search}" aria-label="Search transactions"></label><select id="transaction-type" aria-label="Filter by transaction type"><option value="all">All activity</option><option value="income" ${ui.transactionType === 'income' ? 'selected' : ''}>Income</option><option value="expense" ${ui.transactionType === 'expense' ? 'selected' : ''}>Expenses</option><option value="contribution" ${ui.transactionType === 'contribution' ? 'selected' : ''}>Contributions</option><option value="withdrawal" ${ui.transactionType === 'withdrawal' ? 'selected' : ''}>Withdrawals</option></select><select id="transaction-category" aria-label="Filter by category"><option value="all">Every category</option>${state.categories.map((item) => `<option value="${esc(item.id)}" ${ui.transactionCategory === item.id ? 'selected' : ''}>${esc(item.name)}</option>`).join('')}</select><select id="transaction-member" aria-label="Filter by household member"><option value="all">Everyone</option>${state.members.map((person) => `<option value="${esc(person.id)}" ${ui.transactionMember === person.id ? 'selected' : ''}>${esc(person.name)}</option>`).join('')}</select></div>
      <section class="card table-card"><div class="table-topline"><b>Household ledger</b><small>${transactions.length} matching ${transactions.length === 1 ? 'entry' : 'entries'}</small></div>${transactions.length ? `<table class="data-table"><thead><tr><th>What</th><th>Date</th><th>Category</th><th>Member</th><th>Type</th><th>Amount</th><th></th></tr></thead><tbody>${rows}</tbody></table>` : `<div class="empty-state"><span>⌕</span><b>No matching entries</b><p>Try a different filter, or add an entry to the ledger.</p><button class="button button-soft" data-action="add-transaction">Add a transaction</button></div>`}</section>`;
  }

  function renderBudget() {
    const data = budgetData();
    const prev = Finance.budgetSummary(getBudgets(previousMonth(currentMonth())), state.transactions, state.categories, previousMonth(currentMonth()), state.settings.periodStart);
    const heading = renderHeading(ui.focusCategory ? `${esc(categoryName(ui.focusCategory))}, in focus.` : 'Give each dollar a direction.', ui.focusCategory ? 'A focused workspace for this household envelope.' : 'A plan is a conversation with the month. Adjust it as life moves.', `<button class="button button-soft" data-action="edit-budgets">✎ Edit plan</button>${ui.focusCategory ? '<button class="button button-quiet" data-action="clear-focus">Show all</button>' : ''}${renderMonthPicker()}`);
    const lines = data.lines.map((line) => {
      const info = category(line.categoryId);
      const leftText = line.remaining >= 0 ? `${money(line.remaining)} left` : `${money(Math.abs(line.remaining))} over`;
      return `<div class="budget-line"><span class="budget-line-name"><i class="category-swatch" style="--swatch:${esc(info.color)}"></i><button data-focus-category="${esc(info.id)}">${esc(info.name)}</button></span><span class="budget-line-progress"><span class="progress-track"><i class="progress-fill ${budgetProgressClass(line.utilization)}" style="width:${budgetProgressWidth(line.utilization)};--fill:${esc(info.color)}"></i></span><small>${Math.round(line.utilization * 100)}% used · ${leftText}</small></span><span class="budget-numbers"><b>${money(line.spent)}</b>of ${money(line.planned)}</span><button class="icon-button small" data-edit-budget="${esc(line.categoryId)}" aria-label="Edit ${esc(info.name)} budget">✎</button></div>`;
    }).join('');
    const overs = data.lines.filter((line) => line.remaining < 0);
    return `${heading}<div class="stat-strip"><div class="stat-chip"><small>Planned spending</small><b>${money(data.planned)}</b></div><div class="stat-chip"><small>Spent so far</small><b>${money(data.spent)}</b></div><div class="stat-chip"><small>Still available</small><b class="${data.remaining >= 0 ? 'positive' : ''}">${money(data.remaining)}</b></div></div>
      ${overs.length ? `<div class="callout"><span>△</span><div><strong>${overs.length} envelope${overs.length === 1 ? '' : 's'} ${overs.length === 1 ? 'is' : 'are'} beyond plan.</strong> ${overs.map((line) => `${esc(categoryName(line.categoryId))} by ${money(Math.abs(line.remaining))}`).join(' · ')}. Shift the plan or review recent spending.</div></div>` : ''}
      <section class="card section-card"><div class="card-head"><div><h2>${esc(monthLabel(currentMonth()))} envelopes</h2><p>Planned allocation compared with posted expenses</p></div><span class="tiny">${getBudgets(currentMonth()).length} categories</span></div>${lines || '<div class="empty-state"><span>◒</span><b>No envelopes</b><p>Set a plan for at least one category to get started.</p></div>'}<div class="setting-row"><div class="setting-copy"><b>Previous month comparison</b><small>${monthLabel(previousMonth(currentMonth()))} planned ${money(prev.planned)} · spent ${money(prev.spent)}</small></div><b class="${data.spent <= prev.spent ? 'positive' : ''}" style="font-size:9px">${data.spent <= prev.spent ? '↓' : '↑'} ${Math.abs(trendPercent(data.spent, prev.spent))}% spend</b></div></section>
      <div class="callout"><span>✳</span><div><strong>Budget is an allocation, not a second expense.</strong> Savings contributions are tracked as transfers and stay separate from spending totals.</div></div>`;
  }

  function renderBills() {
    const heading = renderHeading('The month, before it arrives.', 'Recurring commitments, due dates, and payment records in one place.', `<button class="button button-primary" data-action="add-bill"><span>＋</span> Add bill</button>`);
    const sorted = [...state.bills].sort((a, b) => a.nextDue.localeCompare(b.nextDue));
    const dates = sorted.slice(0, 7).map((bill) => Number(bill.nextDue.slice(8)));
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(); date.setDate(date.getDate() + index);
      const day = date.getDate();
      const month = date.toLocaleDateString('en-US', { month: 'short' });
      return `<div class="calendar-day ${index === 0 ? 'today' : ''} ${dates.includes(day) ? 'has-event' : ''}"><small>${index === 0 ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' })}</small><b>${day}</b></div>`;
    }).join('');
    const total = sorted.reduce((sum, bill) => sum + bill.amount, 0);
    const paidNov = state.transactions.filter((transaction) => transaction.billId && (transaction.billCycle || '').startsWith(currentMonth())).reduce((sum, transaction) => sum + transaction.amount, 0);
    return `${heading}<div class="stat-strip"><div class="stat-chip"><small>Next cycle scheduled</small><b>${money(total)}</b></div><div class="stat-chip"><small>Paid this month</small><b class="positive">${money(paidNov)}</b></div><div class="stat-chip"><small>Recurring items</small><b>${state.bills.length}</b></div></div>
      <section class="card section-card"><div class="card-head"><div><h2>Coming up</h2><p>Seven-day view · recurring payments</p></div><button class="text-link" data-action="add-bill">＋ Schedule a bill</button></div><div class="calendar-strip">${days}</div><div class="bill-grid">${sorted.map((bill) => {
        const status = statusForBill(bill); const cat = category(bill.categoryId);
        return `<article class="bill-manage-row"><div><span class="table-category"><i class="category-swatch" style="--swatch:${esc(cat.color)}"></i><b style="font-size:9px;color:#53645a">${esc(bill.name)}</b></span><small class="cell-sub">${esc(bill.frequency)} · ${bill.autopay ? 'Auto-pay enabled' : 'Manual payment'} · ${esc(account(bill.accountId).name)}</small></div><span class="bill-date-label">${dateLabel(bill.nextDue, { month: 'short', year: true })}</span><span class="bill-amount">${money(bill.amount)}</span><span class="bill-manage-actions"><span class="status-badge ${status.className}">${status.label}</span>${status.paid ? `<button class="button button-quiet" data-unpay-bill="${esc(bill.id)}">Undo</button>` : `<button class="button button-soft" data-pay-bill="${esc(bill.id)}">Mark paid</button>`}<button class="icon-button small" data-edit-bill="${esc(bill.id)}" aria-label="Edit ${esc(bill.name)}">✎</button></span></article>`;
      }).join('')}</div></section>
      <section class="card section-card"><div class="card-head"><div><h2>Payment history</h2><p>Payments reconciled to their bill cycle</p></div><button class="text-link" data-go="transactions">Full ledger ↗</button></div>${renderBillHistory()}</section>`;
  }
  function renderBillHistory() {
    const paid = state.transactions.filter((transaction) => transaction.billId).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
    if (!paid.length) return `<div class="empty-state"><span>▣</span><b>No bill payments yet</b><p>When you mark a bill paid, its payment is reconciled in the ledger.</p></div>`;
    return `<div class="activity-list">${paid.map((transaction) => `<div class="activity-item"><span class="activity-icon">✓</span><span class="activity-copy"><b>${esc(transaction.description)}</b><small>${esc(transaction.billCycle || monthLabel(Finance.monthKey(transaction.date)))} cycle · ${dateLabel(transaction.date)}</small></span><strong class="amount-expense">${money(transaction.amount)}</strong></div>`).join('')}</div>`;
  }

  function renderGoals() {
    const totalSaved = state.goals.reduce((sum, goal) => sum + Math.max(0, Finance.goalBalance(goal, state.transactions)), 0);
    const goalMarkup = state.goals.map((goal) => {
      const amount = Finance.goalBalance(goal, state.transactions);
      const percent = goal.target ? Math.min(100, Math.max(0, Math.round(amount / goal.target * 100))) : 0;
      return `<article class="card goal-card" style="--goal-color:${esc(goal.color)}"><div class="goal-head"><span class="goal-symbol" style="color:${esc(goal.color)}">${esc(goal.icon)}</span><span class="status-badge upcoming">${percent}% there</span></div><h2>${esc(goal.name)}</h2><p>${esc(goal.purpose)}</p><div class="goal-progress"><span class="progress-track"><i class="progress-fill" style="width:${percent}%;--fill:${esc(goal.color)}"></i></span></div><div class="goal-amounts"><b>${money(amount)}</b><span>of ${money(goal.target)}</span></div><div class="goal-actions"><button class="button button-soft" data-goal-contribution="${esc(goal.id)}">＋ Add contribution</button><button class="button button-quiet" data-goal-withdraw="${esc(goal.id)}">Withdraw</button><button class="icon-button small" data-edit-goal="${esc(goal.id)}" aria-label="Edit ${esc(goal.name)}">✎</button></div></article>`;
    }).join('');
    const history = state.transactions.filter((transaction) => transaction.goalId).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7);
    return `${renderHeading('Make room for what matters.', 'Goals are household plans with a name, a number, and a next step.', `<button class="button button-primary" data-action="add-goal"><span>＋</span> New goal</button>`)}
      <div class="stat-strip"><div class="stat-chip"><small>Across all goals</small><b>${money(totalSaved)}</b></div><div class="stat-chip"><small>Goal contributions this month</small><b class="positive">${money(currentTotals().contributions)}</b></div><div class="stat-chip"><small>Goals in motion</small><b>${state.goals.length}</b></div></div>
      <div class="goal-grid">${goalMarkup || `<section class="card empty-state"><span>✳</span><b>Choose your first milestone</b><p>Start a shared savings goal and give the household something to grow toward.</p><button class="button button-primary" data-action="add-goal">Create a goal</button></section>`}</div>
      <section class="card section-card" style="margin-top:12px"><div class="card-head"><div><h2>Goal movement</h2><p>Contributions and withdrawals flow through the ledger</p></div><button class="text-link" data-go="transactions">See all activity ↗</button></div>${history.length ? `<div class="activity-list">${history.map((transaction) => `<div class="activity-item"><span class="activity-icon">${typeIcon(transaction.type)}</span><span class="activity-copy"><b>${esc(transaction.description)}</b><small>${dateLabel(transaction.date)} · ${esc(member(transaction.memberId).name.split(' ')[0])}</small></span><strong class="${amountClass(transaction.type)}">${signedAmount(transaction)}</strong></div>`).join('')}</div>` : `<div class="empty-state"><span>✳</span><b>No goal movement yet</b><p>Contributions and withdrawals will be tracked here and in your ledger.</p></div>`}</section>`;
  }

  function monthSeries() {
    const [year, month] = currentMonth().split('-').map(Number);
    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date(Date.UTC(year, month - 6 + index, 1));
      const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
      return { key, label: monthLabel(key, 'short'), ...Finance.totals(state.transactions, key, state.settings.periodStart) };
    });
  }
  function renderTrendChart() {
    const series = monthSeries();
    const max = Math.max(1, ...series.map((month) => Math.max(month.income, month.expenses)));
    const y = (value) => 150 - (value / max) * 122;
    const x = (index) => 35 + index * 66;
    const incomePath = series.map((month, index) => `${index ? 'L' : 'M'}${x(index)} ${y(month.income)}`).join(' ');
    const expensePath = series.map((month, index) => `${index ? 'L' : 'M'}${x(index)} ${y(month.expenses)}`).join(' ');
    const grid = [0, 1, 2, 3].map((line) => `<line class="chart-gridline" x1="22" y1="${28 + line * 41}" x2="390" y2="${28 + line * 41}"/>`).join('');
    const labels = series.map((month, index) => `<text class="chart-label" x="${x(index)}" y="173" text-anchor="middle">${esc(month.label)}</text>`).join('');
    const points = series.map((month, index) => `<circle class="chart-point" cx="${x(index)}" cy="${y(month.income)}" r="3.2"/>`).join('');
    return `<svg class="chart-svg" viewBox="0 0 410 180" role="img" aria-label="Six month income and expense trend">${grid}<path d="${incomePath}" class="chart-line-income"/><path d="${expensePath}" class="chart-line-expense"/>${points}${labels}</svg>`;
  }
  function renderReports() {
    const totals = currentTotals();
    const budget = Finance.budgetSummary(getBudgets(currentMonth()), state.transactions, state.categories, currentMonth(), state.settings.periodStart);
    const spend = Finance.spendingByCategory(state.transactions, state.categories, currentMonth(), state.settings.periodStart);
    const ranked = [...state.categories].filter((item) => (spend.get(item.id) || 0) > 0).sort((a, b) => (spend.get(b.id) || 0) - (spend.get(a.id) || 0)).slice(0, 6);
    const maxSpend = Math.max(1, ...ranked.map((item) => spend.get(item.id) || 0));
    const categoryBars = ranked.map((item) => `<div class="report-bar-row"><span>${esc(item.name)}</span><span class="report-bar-bg"><i style="width:${(spend.get(item.id) / maxSpend) * 100}%;--bar-color:${esc(item.color)}"></i></span><b>${money(spend.get(item.id))}</b></div>`).join('');
    const budgetLines = budget.lines.slice().sort((a, b) => b.spent - a.spent).slice(0, 6).map((line) => `<div class="report-bar-row"><span>${esc(categoryName(line.categoryId))}</span><span class="report-bar-bg"><i style="width:${Math.min(100, line.planned ? line.spent / line.planned * 100 : 0)}%;--bar-color:${line.utilization >= 1 ? 'var(--terra)' : 'var(--sage)'}"></i></span><b>${Math.round(line.utilization * 100)}%</b></div>`).join('');
    return `${renderHeading('Read the rhythm, not just the receipt.', 'Actuals come from posted household entries. Transfers stay outside spending.', renderMonthPicker())}
      <div class="stat-strip"><div class="stat-chip"><small>Income</small><b class="positive">${money(totals.income)}</b></div><div class="stat-chip"><small>Expenses</small><b>${money(totals.expenses)}</b></div><div class="stat-chip"><small>Cash flow</small><b class="${totals.income >= totals.expenses ? 'positive' : ''}">${money(totals.income - totals.expenses)}</b></div></div>
      <section class="card chart-card"><div class="card-head"><div><h2>Cashflow over time</h2><p>Six-month view · ${monthLabel(currentMonth())} is the selected close</p></div><div class="chart-legend"><span><i></i>Income</span><span><i></i>Expenses</span></div></div>${renderTrendChart()}</section>
      <div class="report-grid"><section class="card section-card"><div class="card-head"><div><h2>Where spending went</h2><p>${monthLabel(currentMonth())} posted expenses</p></div></div><div class="report-list">${categoryBars || '<div class="empty-state"><span>⌁</span><b>No expenses in this month</b><p>Post an expense to build the breakdown.</p></div>'}</div></section>
      <section class="card section-card"><div class="card-head"><div><h2>Plan vs actual</h2><p>${money(budget.spent)} of ${money(budget.planned)} allocated</p></div></div><div class="report-list">${budgetLines}</div></section></div>
      <section class="card section-card" style="margin-top:11px"><div class="card-head"><div><h2>Reconciliation notes</h2><p>How this workspace keeps the numbers consistent</p></div></div><div class="privacy-note">Income and expense totals are derived from the transaction ledger. Savings contributions and withdrawals are transfers tied to goals; they change goal progress but do not inflate household income or expenses. Bill payments appear once as expenses and are linked to their recurring bill cycle.</div></section>`;
  }

  function renderCategories() {
    const markup = state.categories.map((item) => {
      const used = state.transactions.filter((transaction) => transaction.categoryId === item.id).length;
      const spent = actualSpend().get(item.id) || 0;
      return `<article class="category-card" style="--cat-color:${esc(item.color)}"><span class="category-icon">${esc(item.icon)}</span><span><b>${esc(item.name)}</b><small>${used} entries · ${money(spent)} this month</small></span><span class="row-actions"><button class="icon-button small" data-edit-category="${esc(item.id)}" aria-label="Edit ${esc(item.name)}">✎</button><button class="icon-button small" data-delete-category="${esc(item.id)}" aria-label="Delete ${esc(item.name)}">×</button></span></article>`;
    }).join('');
    return `${renderHeading('A language for every kind of move.', 'Shape the household categories that give every orbit its meaning.', `<button class="button button-primary" data-action="add-category"><span>＋</span> New category</button>`)}<section class="card section-card"><div class="card-head"><div><h2>Household categories</h2><p>${state.categories.length} categories · used by budgets, reports, and entries</p></div></div><div class="category-grid">${markup}</div></section><div class="callout"><span>◈</span><div><strong>Keep the ledger connected.</strong> Categories used by transactions cannot be deleted; recategorize those entries first.</div></div>`;
  }

  function renderHousehold() {
    const members = state.members.map((person) => {
      const txs = state.transactions.filter((transaction) => transaction.memberId === person.id);
      const month = txs.filter((transaction) => periodKey(transaction.date) === currentMonth());
      const exp = month.filter((transaction) => transaction.type === 'expense').reduce((sum, transaction) => sum + transaction.amount, 0);
      return `<article class="member-card"><span class="avatar avatar-${esc(person.tone)}">${esc(person.initials)}</span><span class="member-card-copy"><b>${esc(person.name)}</b><small>${esc(person.role)}</small></span><span class="member-activity"><b>${month.length} entries this month</b><small>${money(exp)} expenses · ${txs.length} all-time</small></span><span class="row-actions"><button class="icon-button small" data-edit-member="${esc(person.id)}" aria-label="Edit ${esc(person.name)}">✎</button><button class="icon-button small" data-delete-member="${esc(person.id)}" aria-label="Remove ${esc(person.name)}">×</button></span></article>`;
    }).join('');
    return `${renderHeading('A household is a shared picture.', 'See the people behind the plan and the activity they bring to it.', `<button class="button button-primary" data-action="add-member"><span>＋</span> Add member</button>`)}<div class="stat-strip"><div class="stat-chip"><small>People in this household</small><b>${state.members.length}</b></div><div class="stat-chip"><small>Entries this month</small><b>${state.transactions.filter((t) => periodKey(t.date) === currentMonth()).length}</b></div><div class="stat-chip"><small>Shared household balance</small><b>${money(householdBalance())}</b></div></div><section class="card section-card"><div class="card-head"><div><h2>People & activity</h2><p>Activity is attributed at entry time and rolls up into household totals</p></div></div><div class="member-list">${members}</div></section><section class="card section-card"><div class="card-head"><div><h2>Household accounts</h2><p>Accounts are labels for where money lives</p></div></div>${state.accounts.map((item) => `<div class="setting-row"><div class="setting-copy"><b>${esc(item.name)}</b><small>${esc(item.kind)} · selected on transaction entry</small></div><span class="status-badge upcoming">Local account</span></div>`).join('')}</section>`;
  }

  function renderSettings() {
    return `${renderHeading('Make the workspace feel like yours.', 'These preferences and every ledger entry stay in this browser.', '')}<div class="settings-grid"><section class="card section-card"><div class="card-head"><div><h2>Household preferences</h2><p>Display conventions for every module</p></div></div><div class="setting-row"><span class="setting-copy"><b>Currency</b><small>Used for amounts, budgets, and reports</small></span><select id="setting-currency"><option value="USD" ${state.settings.currency === 'USD' ? 'selected' : ''}>USD · US Dollar</option><option value="EUR" ${state.settings.currency === 'EUR' ? 'selected' : ''}>EUR · Euro</option><option value="GBP" ${state.settings.currency === 'GBP' ? 'selected' : ''}>GBP · Pound sterling</option><option value="CAD" ${state.settings.currency === 'CAD' ? 'selected' : ''}>CAD · Canadian dollar</option><option value="AUD" ${state.settings.currency === 'AUD' ? 'selected' : ''}>AUD · Australian dollar</option><option value="JPY" ${state.settings.currency === 'JPY' ? 'selected' : ''}>JPY · Yen</option></select></div><div class="setting-row"><span class="setting-copy"><b>Budget period begins</b><small>Monthly calendar start day</small></span><select id="setting-period">${Array.from({ length: 28 }, (_, index) => `<option value="${index + 1}" ${state.settings.periodStart === index + 1 ? 'selected' : ''}>Day ${index + 1}</option>`).join('')}</select></div><div class="setting-row"><span class="setting-copy"><b>Household name</b><small>Shown across the workspace</small></span><button class="button button-quiet" data-action="edit-household-name">Edit name</button></div></section>
      <section class="card section-card"><div class="card-head"><div><h2>Local data</h2><p>Portable backup and clear ownership</p></div></div><div class="privacy-note">HomeLedger OS works without a network connection. This device holds the only saved copy unless you export a backup.</div><div class="setting-actions"><button class="button button-soft" data-action="export-data">⇩ Export backup</button><button class="button button-quiet" data-action="import-data">⇧ Import backup</button><input id="import-file" type="file" accept="application/json,.json" hidden><button class="button button-danger" data-action="reset-data">Reset demo data</button></div><div class="setting-row"><div class="setting-copy"><b>Saved on this device</b><small>${state.transactions.length} transactions · ${state.goals.length} goals · Last saved ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</small></div><span class="status-badge paid">Offline</span></div></section></div>
      <section class="card section-card" style="margin-top:11px"><div class="card-head"><div><h2>Workspace shortcuts</h2><p>Keep your hands on the ledger</p></div></div><div class="setting-row"><div class="setting-copy"><b>Command palette</b><small>Search modules and actions from anywhere</small></div><kbd>Ctrl K</kbd></div><div class="setting-row"><div class="setting-copy"><b>Quick capture</b><small>Open a transaction drawer without losing your page</small></div><kbd>Q</kbd></div><div class="setting-row"><div class="setting-copy"><b>Reduced motion</b><small>${REDUCED_MOTION ? 'Your device preference is respected.' : 'Motion is active; your device preference can turn it off.'}</small></div><span class="status-badge upcoming">System setting</span></div></section>`;
  }

  function bindPageControls() {
    const monthSelect = document.getElementById('month-select');
    if (monthSelect) monthSelect.addEventListener('change', () => { ui.viewMonth = monthSelect.value; render(); });
    const search = document.getElementById('transaction-search');
    if (search) search.addEventListener('input', () => {
      ui.transactionSearch = search.value;
      const cursor = search.selectionStart;
      render();
      const next = document.getElementById('transaction-search');
      next?.focus(); next?.setSelectionRange(cursor, cursor);
    });
    const typeFilter = document.getElementById('transaction-type');
    if (typeFilter) typeFilter.addEventListener('change', () => { ui.transactionType = typeFilter.value; render(); });
    const categoryFilter = document.getElementById('transaction-category');
    if (categoryFilter) categoryFilter.addEventListener('change', () => { ui.transactionCategory = categoryFilter.value; render(); });
    const memberFilter = document.getElementById('transaction-member');
    if (memberFilter) memberFilter.addEventListener('change', () => { ui.transactionMember = memberFilter.value; render(); });
    const currency = document.getElementById('setting-currency');
    if (currency) currency.addEventListener('change', () => { state.settings.currency = currency.value; save(); render(); toast(`Currency changed to ${currency.value}.`); });
    const period = document.getElementById('setting-period');
    if (period) period.addEventListener('change', () => { state.settings.periodStart = Number(period.value); save(); toast(`Budget period starts on day ${period.value}.`); });
    const importFile = document.getElementById('import-file');
    if (importFile) importFile.addEventListener('change', (event) => { handleImport(event.target.files[0]); event.target.value = ''; });
  }

  function showDrawer(options) {
    const root = document.getElementById('overlay-root');
    const mobile = window.matchMedia('(max-width: 700px)').matches;
    root.innerHTML = `<div class="overlay-backdrop" data-close-overlay><section class="drawer ${mobile ? 'mobile-sheet' : ''}" role="dialog" aria-modal="true" aria-labelledby="drawer-title"><header class="drawer-head"><div><h2 id="drawer-title">${esc(options.title)}</h2><p>${esc(options.subtitle || 'This change stays in your household ledger.')}</p></div><button class="icon-button" type="button" data-close-drawer aria-label="Close">×</button></header><form id="drawer-form" class="drawer-form"><div class="drawer-body">${options.body}<div class="form-error" id="form-error" role="alert"></div></div><footer class="drawer-foot">${options.deleteLabel ? `<button class="button button-danger" type="button" id="drawer-delete">${esc(options.deleteLabel)}</button>` : '<span></span>'}<span class="right-actions"><button class="button button-quiet" type="button" data-close-drawer>Cancel</button><button class="button button-primary" type="submit">${esc(options.submitLabel || 'Save changes')}</button></span></footer></form></section></div>`;
    const dialog = root.querySelector('.drawer');
    const first = dialog.querySelector('input:not([type=hidden]),select,textarea');
    first?.focus();
    root.querySelectorAll('[data-close-drawer]').forEach((button) => button.addEventListener('click', closeDrawer));
    root.querySelector('[data-close-overlay]')?.addEventListener('click', (event) => { if (event.target === event.currentTarget) closeDrawer(); });
    root.querySelector('#drawer-form').addEventListener('submit', (event) => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(event.currentTarget).entries());
      try {
        const saved = options.onSave(data);
        if (saved !== false) { closeDrawer(); render(); }
      } catch (error) { showFormError(error.message || 'Please check the values and try again.'); }
    });
    const deleteButton = root.querySelector('#drawer-delete');
    if (deleteButton) deleteButton.addEventListener('click', () => {
      if (!window.confirm(options.deleteConfirm || 'Remove this item?')) return;
      options.onDelete?.(); closeDrawer(); render();
    });
    document.addEventListener('keydown', drawerEscape, { once: true });
    function drawerEscape(event) { if (event.key === 'Escape') closeDrawer(); }
  }
  function closeDrawer() { document.getElementById('overlay-root').innerHTML = ''; }
  function showFormError(message) {
    const error = document.getElementById('form-error');
    if (error) { error.textContent = message; error.classList.add('show'); }
    toast(message, true);
  }
  function toast(message, isError = false) {
    const region = document.getElementById('toast-region');
    const item = document.createElement('div');
    item.className = `toast ${isError ? 'error' : ''}`;
    item.innerHTML = `<i>${isError ? '!' : '✓'}</i><span>${esc(message)}</span>`;
    region.append(item);
    window.setTimeout(() => item.remove(), 3200);
  }
  function optionsHtml(items, selected, labelKey = 'name', valueKey = 'id') {
    return items.map((item) => `<option value="${esc(item[valueKey])}" ${item[valueKey] === selected ? 'selected' : ''}>${esc(item[labelKey])}</option>`).join('');
  }
  function transactionDrawer(existing = null, preset = {}) {
    const selectedType = preset.type || existing?.type || 'expense';
    const selectedGoal = preset.goalId || existing?.goalId || state.goals[0]?.id || '';
    const categories = state.categories.filter((item) => item.id !== 'income');
    const dateDefault = existing?.date || dateNow();
    const initialCategory = existing?.categoryId || preset.categoryId || (selectedType === 'income' ? 'income' : categories[0]?.id || '');
    const body = `<div class="form-grid"><div class="form-field full"><label>Entry kind</label><div class="type-switch" id="entry-type-switch">${[['expense', 'Expense'], ['income', 'Income'], ['contribution', 'Save'], ['withdrawal', 'Use goal']].map(([value, label]) => `<button type="button" data-entry-type="${value}" class="${selectedType === value ? 'active' : ''}">${label}</button>`).join('')}</div><input type="hidden" name="type" id="entry-type" value="${esc(selectedType)}"></div>
      <div class="form-field full"><label for="entry-description">${selectedType === 'income' ? 'Source' : selectedType === 'expense' ? 'What was it?' : 'Goal movement'}</label><input id="entry-description" name="description" maxlength="80" required value="${esc(existing?.description || preset.description || (selectedType === 'contribution' || selectedType === 'withdrawal' ? state.goals.find((goal) => goal.id === selectedGoal)?.name || '' : ''))}" placeholder="e.g. Juniper Market"></div>
      <div class="form-field"><label for="entry-amount">Amount</label><input id="entry-amount" name="amount" inputmode="decimal" type="number" min="0.01" step="0.01" required value="${esc(amountInput(existing?.amount || preset.amount || 0))}" placeholder="0.00"></div>
      <div class="form-field"><label for="entry-date">Date</label><input id="entry-date" name="date" type="date" max="${dateNow()}" required value="${esc(dateDefault)}"></div>
      <div class="form-field" id="entry-category-field"><label for="entry-category">Category</label><select id="entry-category" name="categoryId">${selectedType === 'income' ? '<option value="income">Income</option>' : optionsHtml(categories, initialCategory)}</select></div>
      <div class="form-field" id="entry-member-field"><label for="entry-member">Household member</label><select id="entry-member" name="memberId"><option value="">Household</option>${optionsHtml(state.members, existing?.memberId || preset.memberId || state.members[0]?.id)}</select></div>
      <div class="form-field" id="entry-account-field"><label for="entry-account">Account</label><select id="entry-account" name="accountId">${optionsHtml(state.accounts, existing?.accountId || preset.accountId || state.accounts[0]?.id)}</select></div>
      <div class="form-field" id="entry-goal-field"><label for="entry-goal">Savings goal</label><select id="entry-goal" name="goalId">${optionsHtml(state.goals, selectedGoal)}</select></div>
      <div class="form-field full"><label for="entry-note">Note <span class="muted">(optional)</span></label><input id="entry-note" name="note" maxlength="120" value="${esc(existing?.note || '')}" placeholder="Add a little context"></div>
      <div class="form-field full"><div class="field-hint">${selectedType === 'contribution' || selectedType === 'withdrawal' ? 'Goal movement updates progress without counting as household income or spending.' : 'This entry updates real household totals, budgets, and reports.'}</div></div></div>`;
    showDrawer({
      title: existing ? 'Edit ledger entry' : (preset.title || 'Capture a money moment'),
      subtitle: existing ? 'Changes flow through reports and goal progress.' : 'Add it here and it updates the whole household picture.',
      submitLabel: existing ? 'Save entry' : 'Add to ledger', body,
      onSave: (data) => {
        const amount = Finance.parseMoney(data.amount);
        if (!data.description.trim()) throw new Error('Add a name or source for this entry.');
        if (amount === null || amount <= 0) throw new Error('Enter a positive amount with up to two decimal places.');
        if (!Finance.isValidDate(data.date)) throw new Error('Choose a real calendar date.');
        if (data.date > dateNow()) throw new Error('A transaction date cannot be in the future.');
        const type = data.type;
        const goal = state.goals.find((item) => item.id === data.goalId);
        if ((type === 'contribution' || type === 'withdrawal') && !goal) throw new Error('Choose an active savings goal.');
        if (type === 'withdrawal') {
          const available = Finance.goalBalance(goal, state.transactions.filter((item) => item.id !== existing?.id));
          if (amount > available) throw new Error(`Only ${money(available)} is available in this goal.`);
        }
        const transaction = {
          ...(existing || {}), id: existing?.id || newId('tx'), type, amount, date: data.date,
          description: data.description.trim(), categoryId: type === 'income' ? 'income' : (type === 'contribution' || type === 'withdrawal' ? (goal ? goal.categoryId || categoryForGoal(goal) : '') : data.categoryId),
          accountId: data.accountId || state.accounts[0]?.id || '', memberId: data.memberId || '', note: data.note.trim(),
        };
        if (type === 'contribution' || type === 'withdrawal') transaction.goalId = goal.id;
        else delete transaction.goalId;
        if (existing?.billId && type !== 'expense') { delete transaction.billId; delete transaction.billCycle; }
        if (existing) state.transactions = state.transactions.map((item) => item.id === existing.id ? transaction : item);
        else state.transactions.unshift(transaction);
        save(); toast(existing ? 'Ledger entry updated.' : 'Entry added to your household ledger.'); return true;
      },
    });
    const typeHidden = document.getElementById('entry-type');
    document.querySelectorAll('[data-entry-type]').forEach((button) => button.addEventListener('click', () => {
      typeHidden.value = button.dataset.entryType;
      document.querySelectorAll('[data-entry-type]').forEach((item) => item.classList.toggle('active', item === button));
      syncTransactionFields(typeHidden.value);
      const desc = document.getElementById('entry-description');
      if (!existing && (typeHidden.value === 'contribution' || typeHidden.value === 'withdrawal')) desc.value = state.goals.find((goal) => goal.id === document.getElementById('entry-goal').value)?.name || '';
    }));
    document.getElementById('entry-goal')?.addEventListener('change', () => {
      const desc = document.getElementById('entry-description');
      if (!existing && (typeHidden.value === 'contribution' || typeHidden.value === 'withdrawal')) desc.value = state.goals.find((goal) => goal.id === document.getElementById('entry-goal').value)?.name || '';
    });
    syncTransactionFields(selectedType);
  }
  function categoryForGoal(goal) {
    const possible = ({ reserve: 'home', coast: 'lifestyle', school: 'care' })[goal.id];
    return state.categories.some((item) => item.id === possible) ? possible : state.categories[0]?.id || '';
  }
  function syncTransactionFields(type) {
    const goalType = type === 'contribution' || type === 'withdrawal';
    const categoryField = document.getElementById('entry-category-field');
    const goalField = document.getElementById('entry-goal-field');
    const memberField = document.getElementById('entry-member-field');
    if (!categoryField || !goalField) return;
    categoryField.style.display = goalType ? 'none' : '';
    goalField.style.display = goalType ? '' : 'none';
    memberField.style.display = type === 'income' ? '' : '';
    const select = document.getElementById('entry-category');
    if (select && type === 'income' && select.innerHTML.indexOf('value="income"') === -1) select.innerHTML = '<option value="income">Income</option>';
    if (select && type !== 'income' && select.innerHTML.indexOf('value="income"') !== -1) select.innerHTML = optionsHtml(state.categories.filter((item) => item.id !== 'income'), category(select.value).id || state.categories[0]?.id);
  }
  function openAddTransaction(preset = {}) { transactionDrawer(null, preset); }

  function budgetDrawer(categoryId = '') {
    const budgets = getBudgets(currentMonth());
    const selected = categoryId ? budgets.find((line) => line.categoryId === categoryId) : null;
    const categoryRows = selected ? [selected] : budgets;
    const body = `<div class="form-grid"><div class="form-field full"><div class="field-hint">Plan for ${esc(monthLabel(currentMonth()))}. Editing an allocation never changes recorded expenses.</div></div>${categoryRows.map((line) => `<div class="form-field full"><label for="budget-${esc(line.categoryId)}">${esc(categoryName(line.categoryId))} allocation</label><input type="number" min="0" step="0.01" inputmode="decimal" name="${esc(line.categoryId)}" id="budget-${esc(line.categoryId)}" value="${amountInput(line.amount)}" required></div>`).join('')}</div>`;
    showDrawer({ title: selected ? `Plan ${categoryName(selected.categoryId)}` : 'Adjust the monthly plan', subtitle: 'Category allocations are kept separate from actual spending.', submitLabel: 'Save plan', body, onSave: (data) => {
      const next = budgets.map((line) => {
        if (!(line.categoryId in data)) return line;
        const amount = Finance.parseMoney(data[line.categoryId]);
        if (amount === null || amount < 0) throw new Error(`Enter a valid allocation for ${categoryName(line.categoryId)}.`);
        return { ...line, amount };
      });
      state.budgetHistory = state.budgetHistory || {};
      state.budgetHistory[currentMonth()] = next;
      if (currentMonth() === DEMO_MONTH) state.budgets = clone(next);
      save(); toast('Monthly allocations updated.');
    }});
  }

  function goalDrawer(existing = null) {
    const body = `<div class="form-grid"><div class="form-field full"><label for="goal-name">Goal name</label><input id="goal-name" name="name" maxlength="50" required value="${esc(existing?.name || '')}" placeholder="A name that feels like yours"></div><div class="form-field full"><label for="goal-purpose">What is it for?</label><input id="goal-purpose" name="purpose" maxlength="90" value="${esc(existing?.purpose || '')}" placeholder="A little context for the household"></div><div class="form-field"><label for="goal-target">Target amount</label><input id="goal-target" name="target" type="number" min="0.01" step="0.01" inputmode="decimal" required value="${amountInput(existing?.target || 0)}"></div><div class="form-field"><label for="goal-start">Already saved</label><input id="goal-start" name="openingAmount" type="number" min="0" step="0.01" inputmode="decimal" value="${amountInput(existing?.openingAmount || 0)}"></div><div class="form-field"><label for="goal-icon">Symbol</label><select id="goal-icon" name="icon">${['✳', '◉', '⌁', '◇', '♡', '⌂'].map((icon) => `<option ${icon === (existing?.icon || '✳') ? 'selected' : ''}>${icon}</option>`).join('')}</select></div><div class="form-field"><label for="goal-color">Orbit color</label><select id="goal-color" name="color">${['#83a994', '#d6b987', '#c98172', '#9ea8bd', '#9bb9a4'].map((color) => `<option value="${color}" ${color === (existing?.color || '#83a994') ? 'selected' : ''}>${color}</option>`).join('')}</select></div></div>`;
    showDrawer({ title: existing ? 'Refine this goal' : 'Name a new goal', subtitle: 'Progress is calculated from its opening amount and ledger transfers.', submitLabel: existing ? 'Save goal' : 'Create goal', body, deleteLabel: existing ? 'Delete goal' : '', deleteConfirm: 'Delete this goal? It can only be deleted if it has no recorded movements.', onDelete: () => {
      if (state.transactions.some((transaction) => transaction.goalId === existing.id)) { toast('This goal has recorded movements. Remove those entries first.', true); return; }
      state.goals = state.goals.filter((goal) => goal.id !== existing.id); save(); toast('Goal removed.');
    }, onSave: (data) => {
      const target = Finance.parseMoney(data.target); const openingAmount = Finance.parseMoney(data.openingAmount || '0');
      if (!data.name.trim()) throw new Error('Give this goal a name.');
      if (target === null || target <= 0 || openingAmount === null || openingAmount < 0) throw new Error('Use a positive target and a zero or positive starting amount.');
      if (existing) Object.assign(existing, { name: data.name.trim(), purpose: data.purpose.trim(), target, openingAmount, icon: data.icon, color: data.color });
      else state.goals.push({ id: newId('goal'), name: data.name.trim(), purpose: data.purpose.trim(), target, openingAmount, icon: data.icon, color: data.color });
      save(); toast(existing ? 'Goal details saved.' : 'New goal added.');
    }});
  }

  function billDrawer(existing = null) {
    const body = `<div class="form-grid"><div class="form-field full"><label for="bill-name">Bill name</label><input id="bill-name" name="name" maxlength="60" required value="${esc(existing?.name || '')}" placeholder="e.g. Water service"></div><div class="form-field"><label for="bill-amount">Expected amount</label><input id="bill-amount" name="amount" type="number" min="0.01" step="0.01" inputmode="decimal" required value="${amountInput(existing?.amount || 0)}"></div><div class="form-field"><label for="bill-due">Next due date</label><input id="bill-due" name="nextDue" type="date" required value="${esc(existing?.nextDue || '2026-12-01')}"></div><div class="form-field"><label for="bill-category">Category</label><select id="bill-category" name="categoryId">${optionsHtml(state.categories.filter((item) => item.id !== 'income'), existing?.categoryId || 'utilities')}</select></div><div class="form-field"><label for="bill-account">Pay from</label><select id="bill-account" name="accountId">${optionsHtml(state.accounts, existing?.accountId || state.accounts[0]?.id)}</select></div><div class="form-field"><label for="bill-frequency">Repeats</label><select id="bill-frequency" name="frequency">${['Monthly', 'Weekly', 'Every 2 weeks', 'Quarterly', 'Yearly', 'One-time'].map((value) => `<option ${value === (existing?.frequency || 'Monthly') ? 'selected' : ''}>${value}</option>`).join('')}</select></div><div class="form-field"><label for="bill-autopay">Payment method</label><select id="bill-autopay" name="autopay"><option value="false" ${existing?.autopay ? '' : 'selected'}>Manual payment</option><option value="true" ${existing?.autopay ? 'selected' : ''}>Auto-pay</option></select></div></div>`;
    showDrawer({ title: existing ? 'Edit recurring bill' : 'Add a recurring bill', subtitle: 'Track the due date and reconcile each payment once.', submitLabel: existing ? 'Save bill' : 'Schedule bill', body, deleteLabel: existing ? 'Remove bill' : '', deleteConfirm: 'Remove this recurring bill? Existing transaction records will stay in the ledger.', onDelete: () => { state.bills = state.bills.filter((bill) => bill.id !== existing.id); save(); toast('Recurring bill removed.'); }, onSave: (data) => {
      const amount = Finance.parseMoney(data.amount);
      if (!data.name.trim()) throw new Error('Add a name for this bill.');
      if (amount === null || amount <= 0) throw new Error('Enter a positive expected amount.');
      if (!Finance.isValidDate(data.nextDue)) throw new Error('Choose a real due date.');
      const values = { name: data.name.trim(), amount, nextDue: data.nextDue, categoryId: data.categoryId, accountId: data.accountId, frequency: data.frequency, autopay: data.autopay === 'true' };
      if (existing) Object.assign(existing, values);
      else state.bills.push({ ...values, id: newId('bill'), icon: category(data.categoryId).icon });
      save(); toast(existing ? 'Recurring bill updated.' : 'Bill added to the calendar.');
    }});
  }

  function payBill(bill) {
    const cycle = Finance.monthKey(bill.nextDue);
    if (state.transactions.some((transaction) => transaction.billId === bill.id && (transaction.billCycle || Finance.monthKey(transaction.date)) === cycle && transaction.type === 'expense')) return toast('This bill is already reconciled for that cycle.', true);
    state.transactions.unshift({ id: newId('tx'), type: 'expense', amount: bill.amount, date: dateNow(), description: bill.name, categoryId: bill.categoryId, accountId: bill.accountId, memberId: '', billId: bill.id, billCycle: cycle, note: `Paid early for ${monthLabel(cycle)}` });
    save(); render(); toast(`${bill.name} reconciled as a ledger expense.`);
  }
  function unpayBill(bill) {
    const cycle = Finance.monthKey(bill.nextDue);
    const payment = state.transactions.find((transaction) => transaction.billId === bill.id && (transaction.billCycle || Finance.monthKey(transaction.date)) === cycle && transaction.type === 'expense');
    if (!payment) return;
    if (!window.confirm(`Undo the ${money(payment.amount)} payment for ${bill.name}? The expense will be removed.`)) return;
    state.transactions = state.transactions.filter((transaction) => transaction.id !== payment.id);
    save(); render(); toast('Bill payment and linked expense removed.');
  }

  function categoryDrawer(existing = null) {
    const colors = ['#83a994', '#d7b678', '#c98172', '#9ea8bd', '#9bb9a4', '#d6b987', '#b4a589'];
    const icons = ['⌂', '◔', 'ϟ', '↗', '✿', '＋', '✳', '◉', '♡', '▧', '◇', '≈'];
    const body = `<div class="form-grid"><div class="form-field full"><label for="category-name">Category name</label><input id="category-name" name="name" maxlength="35" required value="${esc(existing?.name || '')}" placeholder="e.g. Home care"></div><div class="form-field"><label for="category-icon">Symbol</label><select id="category-icon" name="icon">${icons.map((icon) => `<option ${icon === (existing?.icon || '◈') ? 'selected' : ''}>${icon}</option>`).join('')}</select></div><div class="form-field"><label for="category-color">Orbit color</label><select id="category-color" name="color">${colors.map((color) => `<option value="${color}" ${color === (existing?.color || colors[0]) ? 'selected' : ''}>${color}</option>`).join('')}</select></div></div>`;
    showDrawer({ title: existing ? 'Edit category' : 'Create a category', subtitle: 'Categories organize your budget, reports, and orbit nodes.', submitLabel: existing ? 'Save category' : 'Add category', body, deleteLabel: existing && existing.id !== 'income' ? 'Delete category' : '', deleteConfirm: 'Delete this category? It must have no transactions or budget allocation.', onDelete: () => {
      const inPlan = (lines) => Array.isArray(lines) && lines.some((line) => line.categoryId === existing.id && line.amount > 0);
      if (state.transactions.some((transaction) => transaction.categoryId === existing.id) || inPlan(state.budgets) || Object.values(state.budgetHistory || {}).some(inPlan)) { toast('This category is in use. Reassign entries and set its allocations to zero first.', true); return; }
      state.categories = state.categories.filter((item) => item.id !== existing.id);
      state.budgets = state.budgets.filter((line) => line.categoryId !== existing.id);
      for (const key of Object.keys(state.budgetHistory || {})) state.budgetHistory[key] = state.budgetHistory[key].filter((line) => line.categoryId !== existing.id);
      save(); toast('Category removed.');
    }, onSave: (data) => {
      if (!data.name.trim()) throw new Error('Give this category a name.');
      if (state.categories.some((item) => item.name.toLowerCase() === data.name.trim().toLowerCase() && item.id !== existing?.id)) throw new Error('A category with that name already exists.');
      if (existing) Object.assign(existing, { name: data.name.trim(), icon: data.icon, color: data.color });
      else {
        const id = newId('category');
        state.categories.push({ id, name: data.name.trim(), icon: data.icon, color: data.color });
        state.budgets.push({ categoryId: id, amount: 0 });
      }
      save(); toast(existing ? 'Category updated.' : 'Category created with an unallocated envelope.');
    }});
  }

  function memberDrawer(existing = null) {
    const tones = ['olive', 'rust', 'blue'];
    const body = `<div class="form-grid"><div class="form-field full"><label for="member-name">Full name</label><input id="member-name" name="name" maxlength="50" required value="${esc(existing?.name || '')}" placeholder="Household member"></div><div class="form-field full"><label for="member-role">Household role</label><input id="member-role" name="role" maxlength="40" required value="${esc(existing?.role || 'Household member')}" placeholder="Household member"></div><div class="form-field"><label for="member-tone">Avatar tone</label><select id="member-tone" name="tone">${tones.map((tone) => `<option ${tone === (existing?.tone || 'olive') ? 'selected' : ''}>${tone}</option>`).join('')}</select></div></div>`;
    showDrawer({ title: existing ? 'Edit household member' : 'Invite a household presence', subtitle: 'Member labels make activity easier to understand.', submitLabel: existing ? 'Save member' : 'Add member', body, deleteLabel: existing && existing.role !== 'Household owner' ? 'Remove member' : '', deleteConfirm: 'Remove this person? They must have no attributed transactions.', onDelete: () => {
      if (state.transactions.some((transaction) => transaction.memberId === existing.id)) { toast('This member has ledger activity. Keep their history attributed accurately.', true); return; }
      state.members = state.members.filter((item) => item.id !== existing.id); save(); toast('Household member removed.');
    }, onSave: (data) => {
      if (!data.name.trim()) throw new Error('Enter a name for this member.');
      const initials = data.name.trim().split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase();
      const values = { name: data.name.trim(), role: data.role.trim(), tone: data.tone, initials };
      if (existing) Object.assign(existing, values);
      else state.members.push({ ...values, id: newId('member') });
      save(); toast(existing ? 'Member details updated.' : 'Household member added.');
    }});
  }

  function editHouseholdName() {
    const body = `<div class="form-grid"><div class="form-field full"><label for="household-name">Household workspace name</label><input id="household-name" name="name" maxlength="45" required value="${esc(state.settings.householdName)}"></div></div>`;
    showDrawer({ title: 'Name your home', subtitle: 'This label appears in the workspace navigation.', body, submitLabel: 'Save name', onSave: (data) => {
      if (!data.name.trim()) throw new Error('Enter a household name.');
      state.settings.householdName = data.name.trim(); save(); document.querySelectorAll('.switcher-copy b').forEach((node) => { node.textContent = state.settings.householdName; }); toast('Household name updated.');
    }});
  }

  function exportBackup() {
    const backup = { format: 'homeledger-backup/1', exportedAt: new Date().toISOString(), data: state };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = `homeledger-backup-${dateNow()}.json`; link.click();
    URL.revokeObjectURL(url); toast('Household backup exported.');
  }
  function importBackup() { document.getElementById('import-file')?.click(); }
  async function handleImport(file) {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const incoming = parsed?.format === 'homeledger-backup/1' ? parsed.data : parsed;
      if (!incoming || incoming.version !== 1 || !Array.isArray(incoming.transactions) || !Array.isArray(incoming.categories) || !Array.isArray(incoming.budgets) || !Array.isArray(incoming.goals) || !Array.isArray(incoming.bills) || !Array.isArray(incoming.members)) throw new Error('That file is not a HomeLedger OS backup.');
      if (incoming.transactions.some((transaction) => !Number.isInteger(transaction.amount) || transaction.amount < 0 || !Finance.isValidDate(transaction.date))) throw new Error('The backup contains an invalid amount or date.');
      if (!window.confirm('Import this backup and replace the data stored on this device?')) return;
      for (const key of Object.keys(state)) delete state[key];
      Object.assign(state, incoming); save(); render(); toast('Backup restored to this device.');
    } catch (error) { toast(error.message || 'Unable to read that backup.', true); }
  }
  function resetDemo() {
    if (!window.confirm('Restore the original Harper household sample? Your local changes will be replaced.')) return;
    for (const key of Object.keys(state)) delete state[key];
    Object.assign(state, clone(seed)); localStorage.removeItem(STORAGE_KEY);
    ui.viewMonth = DEMO_MONTH; ui.focusCategory = ''; ui.transactionSearch = ''; ui.transactionType = 'all';
    ui.transactionCategory = 'all'; ui.transactionMember = 'all';
    save(); render(); toast('Demo household restored.');
  }

  function handleAction(action) {
    if (action === 'add-transaction') return openAddTransaction();
    if (action === 'edit-budgets') return budgetDrawer();
    if (action === 'clear-focus') { ui.focusCategory = ''; render(); return; }
    if (action === 'add-bill') return billDrawer();
    if (action === 'add-goal') return goalDrawer();
    if (action === 'add-category') return categoryDrawer();
    if (action === 'add-member') return memberDrawer();
    if (action === 'edit-household-name') return editHouseholdName();
    if (action === 'export-data') return exportBackup();
    if (action === 'import-data') return importBackup();
    if (action === 'reset-data') return resetDemo();
  }
  function handleClick(event) {
    const target = event.target.closest('button,a');
    if (!target) return;
    if (target.matches('[data-route]')) {
      event.preventDefault();
      if (document.querySelector('#overlay-root .drawer')) closeDrawer();
      changeRoute(target.dataset.route); return;
    }
    if (target.dataset.go) { changeRoute(target.dataset.go, { keepFocus: true }); return; }
    if (target.dataset.action) { handleAction(target.dataset.action); return; }
    if (target.dataset.focusCategory) { ui.focusCategory = target.dataset.focusCategory; changeRoute('budget', { keepFocus: true }); return; }
    if (target.id === 'sidebar-quick' || target.id === 'top-add' || target.id === 'mobile-capture' || target.id === 'mobile-nav-add') { openAddTransaction(); return; }
    if (target.id === 'command-trigger') { openCommandPalette(); return; }
    if (target.id === 'mobile-more') { openMoreMenu(); return; }
    if (target.id === 'profile-menu') { changeRoute('settings'); return; }
    if (target.id === 'notification-button') { toast('Your household is up to date.'); return; }
    if (target.dataset.editTransaction) { transactionDrawer(state.transactions.find((item) => item.id === target.dataset.editTransaction)); return; }
    if (target.dataset.deleteTransaction) {
      const transaction = state.transactions.find((item) => item.id === target.dataset.deleteTransaction);
      if (transaction && window.confirm(`Delete “${transaction.description}” from the ledger? Related goal progress or bill status will update.`)) {
        state.transactions = state.transactions.filter((item) => item.id !== transaction.id); save(); render(); toast('Ledger entry deleted.');
      }
      return;
    }
    if (target.dataset.editBudget) { budgetDrawer(target.dataset.editBudget); return; }
    if (target.dataset.payBill) { const bill = state.bills.find((item) => item.id === target.dataset.payBill); if (bill) payBill(bill); return; }
    if (target.dataset.unpayBill) { const bill = state.bills.find((item) => item.id === target.dataset.unpayBill); if (bill) unpayBill(bill); return; }
    if (target.dataset.editBill) { billDrawer(state.bills.find((item) => item.id === target.dataset.editBill)); return; }
    if (target.dataset.goalContribution) { const goal = state.goals.find((item) => item.id === target.dataset.goalContribution); if (goal) openAddTransaction({ type: 'contribution', goalId: goal.id, description: goal.name, title: `Add to ${goal.name}` }); return; }
    if (target.dataset.goalWithdraw) { const goal = state.goals.find((item) => item.id === target.dataset.goalWithdraw); if (goal) openAddTransaction({ type: 'withdrawal', goalId: goal.id, description: goal.name, title: `Use ${goal.name}` }); return; }
    if (target.dataset.editGoal) { goalDrawer(state.goals.find((item) => item.id === target.dataset.editGoal)); return; }
    if (target.dataset.editCategory) { categoryDrawer(state.categories.find((item) => item.id === target.dataset.editCategory)); return; }
    if (target.dataset.deleteCategory) {
      const item = state.categories.find((categoryItem) => categoryItem.id === target.dataset.deleteCategory);
      if (!item || item.id === 'income') return toast('The income category is required by the ledger.', true);
      const usedInPlan = (lines) => Array.isArray(lines) && lines.some((line) => line.categoryId === item.id && line.amount > 0);
      if (state.transactions.some((transaction) => transaction.categoryId === item.id) || usedInPlan(state.budgets) || Object.values(state.budgetHistory || {}).some(usedInPlan)) return toast('Category is in use. Edit its envelope or reassign entries before deletion.', true);
      if (window.confirm(`Delete the unused ${item.name} category?`)) { state.categories = state.categories.filter((categoryItem) => categoryItem.id !== item.id); state.budgets = state.budgets.filter((line) => line.categoryId !== item.id); for (const key of Object.keys(state.budgetHistory || {})) state.budgetHistory[key] = state.budgetHistory[key].filter((line) => line.categoryId !== item.id); save(); render(); toast('Category deleted.'); }
      return;
    }
    if (target.dataset.editMember) { memberDrawer(state.members.find((item) => item.id === target.dataset.editMember)); return; }
    if (target.dataset.deleteMember) {
      const person = state.members.find((item) => item.id === target.dataset.deleteMember);
      if (!person || person.role === 'Household owner') return toast('The household owner cannot be removed.', true);
      if (state.transactions.some((transaction) => transaction.memberId === person.id)) return toast('This member has attributed entries. Keep their history intact.', true);
      if (window.confirm(`Remove ${person.name} from the household?`)) { state.members = state.members.filter((item) => item.id !== person.id); save(); render(); toast('Household member removed.'); }
      return;
    }
  }

  function openMoreMenu() {
    const links = [['reports', 'Financial reports', '⌁'], ['goals', 'Savings goals', '✳'], ['categories', 'Categories', '◈'], ['household', 'Household members', '♧'], ['settings', 'Settings', '⚙']];
    const body = `<div class="command-results">${links.map(([route, label, icon]) => `<a href="#/${route}" data-route="${route}" class="command-option"><span class="nav-icon">${icon}</span>${label}<span style="margin-left:auto">↗</span></a>`).join('')}</div>`;
    showDrawer({ title: 'More of your workspace', subtitle: 'Open a financial module and keep your place in the household.', body, submitLabel: 'Done', onSave: () => {} });
  }

  const commands = [
    { label: 'Go to Overview', hint: 'G O', icon: '◌', action: () => changeRoute('overview') },
    { label: 'Go to Transactions', hint: '', icon: '⇄', action: () => changeRoute('transactions') },
    { label: 'Go to Budget planner', hint: '', icon: '◒', action: () => changeRoute('budget') },
    { label: 'Go to Bills & calendar', hint: '', icon: '▣', action: () => changeRoute('bills') },
    { label: 'Go to Savings goals', hint: '', icon: '✳', action: () => changeRoute('goals') },
    { label: 'Go to Reports', hint: '', icon: '⌁', action: () => changeRoute('reports') },
    { label: 'Go to Categories', hint: '', icon: '◈', action: () => changeRoute('categories') },
    { label: 'Go to Household members', hint: '', icon: '♧', action: () => changeRoute('household') },
    { label: 'Go to Settings', hint: '', icon: '⚙', action: () => changeRoute('settings') },
    { label: 'Quick capture transaction', hint: 'Q', icon: '＋', action: () => openAddTransaction() },
    { label: 'Add a savings goal', hint: '', icon: '✳', action: () => goalDrawer() },
    { label: 'Export household backup', hint: '', icon: '⇩', action: () => exportBackup() },
  ];
  function openCommandPalette() {
    const root = document.getElementById('overlay-root');
    ui.commandQuery = ''; ui.commandIndex = 0;
    root.innerHTML = `<div class="command-backdrop" id="command-backdrop"><section class="command-palette" role="dialog" aria-modal="true" aria-label="Command palette"><div class="command-search"><span>⌕</span><input id="command-input" placeholder="Where would you like to go?" autocomplete="off"><kbd>ESC</kbd></div><div class="command-group-label">Workspace</div><div class="command-results" id="command-results"></div><div class="palette-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> move</span><span><kbd>↵</kbd> open</span><span><kbd>esc</kbd> close</span></div></section></div>`;
    const input = document.getElementById('command-input'); input.focus();
    input.addEventListener('input', () => { ui.commandQuery = input.value; ui.commandIndex = 0; renderCommands(); });
    input.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault(); ui.commandIndex = Math.max(0, Math.min(ui.commandItems.length - 1, ui.commandIndex + (event.key === 'ArrowDown' ? 1 : -1))); renderCommands();
      } else if (event.key === 'Enter') { event.preventDefault(); ui.commandItems[ui.commandIndex]?.action(); closeDrawer(); }
      else if (event.key === 'Escape') closeDrawer();
    });
    root.querySelector('#command-backdrop').addEventListener('click', (event) => { if (event.target.id === 'command-backdrop') closeDrawer(); });
    renderCommands();
  }
  function renderCommands() {
    ui.commandItems = commands.filter((item) => !ui.commandQuery || item.label.toLowerCase().includes(ui.commandQuery.toLowerCase()));
    const container = document.getElementById('command-results');
    if (!container) return;
    container.innerHTML = ui.commandItems.length ? ui.commandItems.map((item, index) => `<div class="command-option ${index === ui.commandIndex ? 'active' : ''}" data-command-index="${index}"><span class="nav-icon">${item.icon}</span>${esc(item.label)}${item.hint ? `<kbd>${esc(item.hint)}</kbd>` : ''}</div>`).join('') : '<div class="command-empty">No matching commands</div>';
    container.querySelectorAll('[data-command-index]').forEach((node) => node.addEventListener('click', () => { const item = ui.commandItems[Number(node.dataset.commandIndex)]; closeDrawer(); item?.action(); }));
    container.querySelectorAll('[data-command-index]').forEach((node) => node.addEventListener('mousemove', () => { ui.commandIndex = Number(node.dataset.commandIndex); renderCommands(); }));
  }

  function attachGlobalHandlers() {
    document.addEventListener('click', handleClick);
    window.addEventListener('hashchange', () => { const route = location.hash.replace(/^#\/?/, '') || 'overview'; if (route !== ui.route) changeRoute(route); });
    window.addEventListener('keydown', (event) => {
      const tag = event.target?.tagName?.toLowerCase();
      const typing = ['input', 'textarea', 'select'].includes(tag) || event.target?.isContentEditable;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); openCommandPalette(); }
      else if (!typing && event.key.toLowerCase() === 'q' && !event.metaKey && !event.ctrlKey) { event.preventDefault(); openAddTransaction(); }
      else if (event.key === 'Escape' && document.getElementById('overlay-root').innerHTML) closeDrawer();
    });
  }

  function boot() {
    document.querySelectorAll('.switcher-copy b').forEach((node) => { node.textContent = state.settings.householdName; });
    attachGlobalHandlers();
    if (!state.budgetHistory) state.budgetHistory = { '2026-10': clone(state.budgets).map((line) => ({ ...line, amount: line.categoryId === 'food' ? 80000 : line.categoryId === 'lifestyle' ? 30000 : line.amount })) };
    save(); render();
  }
  boot();
})();

