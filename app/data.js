/* Hearth & Ledger - household data for the Alvarez family.
   Every figure below is the single source of truth for the whole site:
   dashboard, planner, tracker, goals and bills all read from here,
   so the numbers agree on every page. */

export const HOUSEHOLD = {
  name: 'The Alvarez Family',
  members: '2 adults + 2 children',
  monthLabel: 'November 2026',
  income: 4800,
  currency: 'USD',
};

/* Planned monthly budget. The eight spending lines add to 4,300 and
   savings adds 500, so planned total is exactly the 4,800 take-home. */
export const PLAN = [
  { id: 'rent', label: 'Rent', amount: 1600, color: '#1d4a38', note: '2-bed apartment, due on the 1st' },
  { id: 'groceries', label: 'Groceries', amount: 720, color: '#4c8a5f', note: 'About $180 a week for four' },
  { id: 'utilities', label: 'Utilities', amount: 310, color: '#e8a33d', note: 'Electric, water and internet' },
  { id: 'transport', label: 'Transport', amount: 380, color: '#7a9e7e', note: 'Fuel, bus passes and parking' },
  { id: 'childcare', label: 'Childcare', amount: 650, color: '#c96f3b', note: 'After-school care, two children' },
  { id: 'subscriptions', label: 'Subscriptions', amount: 86, color: '#8a7bb8', note: 'Streaming, gym and music' },
  { id: 'dining', label: 'Dining out', amount: 240, color: '#d9a441', note: 'One family meal out a week' },
  { id: 'misc', label: 'Miscellaneous', amount: 314, color: '#9aa5a0', note: 'Pharmacy, school bits and odds' },
];

export const SAVINGS_PLAN = 500;

export function plannedSpendingTotal() {
  return PLAN.reduce((sum, line) => sum + line.amount, 0);
}

export function plannedTotal() {
  return plannedSpendingTotal() + SAVINGS_PLAN;
}

/* 50/30/20 buckets for this household. Needs run high here because
   rent plus childcare alone are $2,250, so the honest split is
   76% needs / 13% wants / 10% savings, not a textbook 50/30/20. */
export const BUCKETS = {
  needs: ['rent', 'groceries', 'utilities', 'transport', 'childcare'],
  wants: ['dining', 'subscriptions', 'misc'],
  savings: ['savings'],
};

/* November expenses so far, newest last. Category totals:
   rent 1600, groceries 674, utilities 310, transport 162,
   childcare 650, subscriptions 86, dining 82, savings 500,
   misc 110. Grand total spent: $4,174 of $4,800, $626 left. */
export const EXPENSES_SEED = [
  { id: 'e01', date: '2026-11-01', label: 'November rent', category: 'rent', amount: 1600 },
  { id: 'e02', date: '2026-11-02', label: 'Weekly groceries - Market Fresh', category: 'groceries', amount: 168 },
  { id: 'e03', date: '2026-11-03', label: 'Electric bill', category: 'utilities', amount: 142 },
  { id: 'e04', date: '2026-11-04', label: 'Childcare, week 1', category: 'childcare', amount: 325 },
  { id: 'e05', date: '2026-11-05', label: 'Fuel - Shell station', category: 'transport', amount: 46 },
  { id: 'e06', date: '2026-11-07', label: 'Weekly groceries - Market Fresh', category: 'groceries', amount: 154 },
  { id: 'e07', date: '2026-11-08', label: 'Streaming bundle', category: 'subscriptions', amount: 32 },
  { id: 'e08', date: '2026-11-09', label: 'Pizza night with the kids', category: 'dining', amount: 38 },
  { id: 'e09', date: '2026-11-11', label: 'Internet bill', category: 'utilities', amount: 79 },
  { id: 'e10', date: '2026-11-12', label: 'Bus passes, two adults', category: 'transport', amount: 64 },
  { id: 'e11', date: '2026-11-14', label: 'Weekly groceries - Market Fresh', category: 'groceries', amount: 187 },
  { id: 'e12', date: '2026-11-15', label: 'Childcare, week 2', category: 'childcare', amount: 325 },
  { id: 'e13', date: '2026-11-16', label: 'Pharmacy - cold medicine', category: 'misc', amount: 42 },
  { id: 'e14', date: '2026-11-18', label: 'Transfer to emergency fund', category: 'savings', amount: 500 },
  { id: 'e15', date: '2026-11-19', label: 'Weekly groceries - Market Fresh', category: 'groceries', amount: 165 },
  { id: 'e16', date: '2026-11-20', label: 'Takeout tacos', category: 'dining', amount: 44 },
  { id: 'e17', date: '2026-11-21', label: 'Water bill', category: 'utilities', amount: 89 },
  { id: 'e18', date: '2026-11-22', label: 'Gym membership', category: 'subscriptions', amount: 29 },
  { id: 'e19', date: '2026-11-24', label: 'Music streaming', category: 'subscriptions', amount: 25 },
  { id: 'e20', date: '2026-11-25', label: 'Fuel - Shell station', category: 'transport', amount: 52 },
  { id: 'e21', date: '2026-11-26', label: 'School supplies - notebooks', category: 'misc', amount: 68 },
];

/* Monthly totals actually spent, June to October, plus November so
   far. Used by the six-month trend chart on the dashboard. */
export const MONTHLY_TOTALS = [
  { month: 'Jun', spent: 4612 },
  { month: 'Jul', spent: 4588 },
  { month: 'Aug', spent: 4701 },
  { month: 'Sep', spent: 4655 },
  { month: 'Oct', spent: 4729 },
  { month: 'Nov', spent: 4174, note: 'so far' },
];

/* Savings goals. Saved amounts are lifetime totals across the
   family, not this month alone. */
export const GOALS_SEED = [
  { id: 'g1', name: 'Emergency fund', target: 6000, saved: 3850, note: 'Three months of rent and bills, for the unexpected.' },
  { id: 'g2', name: 'Summer holiday', target: 1200, saved: 640, note: 'A week by the coast next July, kids included.' },
  { id: 'g3', name: 'New fridge', target: 900, saved: 310, note: 'The old one hums louder every winter.' },
];

/* Bills for December, the next cycle. Paid flags start false except
   the ones already settled. */
export const BILLS_SEED = [
  { id: 'b1', name: 'Rent', amount: 1600, due: '2026-12-01', category: 'rent', paid: false },
  { id: 'b2', name: 'Childcare, week 1', amount: 325, due: '2026-12-04', category: 'childcare', paid: false },
  { id: 'b3', name: 'Internet bill', amount: 79, due: '2026-12-08', category: 'utilities', paid: false },
  { id: 'b4', name: 'Electric bill', amount: 142, due: '2026-12-12', category: 'utilities', paid: false },
  { id: 'b5', name: 'Streaming bundle', amount: 32, due: '2026-12-08', category: 'subscriptions', paid: false },
  { id: 'b6', name: 'Childcare, week 2', amount: 325, due: '2026-12-18', category: 'childcare', paid: false },
  { id: 'b7', name: 'Water bill', amount: 89, due: '2026-12-20', category: 'utilities', paid: false },
  { id: 'b8', name: 'Transfer to emergency fund', amount: 500, due: '2026-12-18', category: 'savings', paid: false },
  { id: 'b9', name: 'Gym membership', amount: 29, due: '2026-12-22', category: 'subscriptions', paid: false },
  { id: 'b10', name: 'Music streaming', amount: 25, due: '2026-12-24', category: 'subscriptions', paid: false },
];

export function money(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

export function money2(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

export function categoryLabel(id) {
  if (id === 'savings') return 'Savings';
  const line = PLAN.find((p) => p.id === id);
  return line ? line.label : id;
}

/* Sum what the family actually spent per category from an expense
   list, so the dashboard and tracker always agree with each other. */
export function spentByCategory(expenses) {
  const totals = {};
  for (const line of PLAN) totals[line.id] = 0;
  totals.savings = 0;
  for (const e of expenses) {
    if (totals[e.category] === undefined) totals[e.category] = 0;
    totals[e.category] += Number(e.amount) || 0;
  }
  return totals;
}

export function totalSpent(expenses) {
  return expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
}

export function categoryColor(id) {
  if (id === 'savings') return '#2e7d5b';
  const line = PLAN.find((p) => p.id === id);
  return line ? line.color : '#9aa5a0';
}
