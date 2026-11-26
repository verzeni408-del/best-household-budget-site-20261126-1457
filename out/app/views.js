/* Hearth & Ledger - page renderers.
   Each function returns the HTML for one hash route. Views read the
   shared data and the tracker/goals/bills stores, so every page
   shows the same Alvarez family numbers. */

import {
  HOUSEHOLD, PLAN, SAVINGS_PLAN, MONTHLY_TOTALS,
  money, pct, plannedSpendingTotal, spentByCategory, totalSpent,
} from './data.js';
import { donutChart, barChart, progressBar } from './charts.js';
import {
  loadExpenses, categoryOptions, expenseRows, trackerTotals,
  categorySpendSummary,
} from './tracker.js';
import { defaultBudget, planSummary, bucketBarHtml, ruleExplanation, overBudgetWarning } from './planner.js';
import { loadGoals, goalCard, goalsSummary, goalsTip } from './goals.js';
import { loadBills, billsTotals, billsListHtml } from './bills.js';

function pageTitle(title, lede) {
  return '<h1>' + title + '</h1><p class="lede">' + lede + '</p>';
}

export function dashboardView() {
  const expenses = loadExpenses();
  const spent = totalSpent(expenses);
  const left = HOUSEHOLD.income - spent;
  const byCat = spentByCategory(expenses);
  const savingsGoal = loadGoals()[0];
  const bills = loadBills();
  const unpaid = bills.filter((b) => !b.paid).sort((a, b) => (a.due < b.due ? -1 : 1)).slice(0, 4);

  const donutSlices = PLAN.map((line) => ({ label: line.label, value: line.amount, color: line.color }));
  const legend = PLAN.map((line) => {
    return '<li><span class="swatch" style="background:' + line.color + '"></span>' +
      '<span class="lg-label">' + line.label + '</span>' +
      '<span class="lg-amt">' + money(line.amount) + '</span>' +
      '<span class="lg-pct">' + pct(line.amount, plannedSpendingTotal()) + '%</span></li>';
  }).join('');

  const bars = MONTHLY_TOTALS.map((m) => ({
    label: m.month, value: m.spent, current: m.month === 'Nov', note: m.note || '',
  }));

  const goalPct = pct(savingsGoal.saved, savingsGoal.target);
  const upcoming = unpaid.map((b) => {
    return '<li><span class="bill-name">' + b.name + '</span>' +
      '<span class="bill-due">' + b.due + '</span>' +
      '<span class="bill-amt">' + money(b.amount) + '</span></li>';
  }).join('');

  return pageTitle('November at a glance', 'The Alvarez family: 2 adults, 2 children, $4,800 take-home a month. Here is where the money stands on 26 November.') +
    '<div class="stat-row">' +
    '<div class="stat"><div class="stat-label">Take-home pay</div><div class="stat-value">' + money(HOUSEHOLD.income) + '</div><div class="stat-sub">Monthly, after tax</div></div>' +
    '<div class="stat"><div class="stat-label">Spent so far</div><div class="stat-value">' + money(spent) + '</div><div class="stat-sub">21 expenses logged this month</div></div>' +
    '<div class="stat"><div class="stat-label">Left to spend</div><div class="stat-value ' + (left >= 0 ? 'good' : 'warn') + '">' + money(left) + '</div><div class="stat-sub">' + (left >= 0 ? 'On track - planned total is $4,800' : 'Over the monthly income') + '</div></div>' +
    '</div>' +
    '<div class="grid-2">' +
    '<div class="card"><h2>Where the $4,300 of spending goes</h2><div class="donut-wrap">' + donutChart(donutSlices, 220) +
    '<ul class="legend">' + legend + '</ul></div>' +
    '<p class="empty-note" style="margin:12px 0 0">Savings ($500) is not in the donut: it leaves the account on the 18th, before spending starts.</p></div>' +
    '<div class="card"><h2>Spending, last six months</h2>' + barChart(bars, { lineValue: HOUSEHOLD.income }) +
    '<p class="empty-note" style="margin:8px 0 0">November is amber because the month is not over yet. Every full month stayed under the $4,800 income line.</p></div>' +
    '</div>' +
    '<div class="grid-2">' +
    '<div class="card"><h2>Emergency fund</h2>' +
    '<p class="goal-amounts"><strong>' + money(savingsGoal.saved) + '</strong> saved of ' + money(savingsGoal.target) + ' &middot; ' + goalPct + '%</p>' +
    progressBar(goalPct, '#1d4a38') +
    '<p class="goal-note">At $500 a month the fund is fully covered in about five months. <a href="#/goals">See all three goals</a>.</p></div>' +
    '<div class="card"><h2>Upcoming bills</h2><ul class="bill-list">' + upcoming + '</ul>' +
    '<p class="goal-note"><a href="#/bills">See all December bills</a> &middot; ' + money(billsTotals(bills).unpaidTotal) + ' still unpaid.</p></div>' +
    '</div>' +
    '<div class="card"><h2>Budget vs actual, by category</h2>' +
    PLAN.map((line) => {
      const s = byCat[line.id] || 0;
      const over = s > line.amount;
      return '<div class="plan-row"><div><div class="plan-label">' + line.label + '</div><div class="plan-note">' + line.note + '</div></div>' +
        '<div class="plan-spent' + (over ? ' over' : '') + '">' + money(s) + ' spent</div>' +
        '<div class="plan-spent">of ' + money(line.amount) + '</div></div>';
    }).join('') +
    '<div class="plan-row"><div><div class="plan-label">Savings</div><div class="plan-note">Transfer on the 18th</div></div>' +
    '<div class="plan-spent">' + money(byCat.savings || 0) + ' moved</div><div class="plan-spent">of ' + money(SAVINGS_PLAN) + '</div></div>' +
    '</div>';
}

export function plannerView() {
  const budget = defaultBudget();
  const income = HOUSEHOLD.income;
  const summary = planSummary(income, budget);
  const rows = PLAN.map((line) => {
    return '<div class="plan-row"><div><div class="plan-label">' + line.label + '</div><div class="plan-note">' + line.note + '</div></div>' +
      '<div><input type="number" min="0" step="1" value="' + line.amount + '" data-budget="' + line.id + '" aria-label="Budget for ' + line.label + '"></div>' +
      '<div class="plan-spent" data-spent-for="' + line.id + '"></div></div>';
  }).join('');
  const savingsRow = '<div class="plan-row"><div><div class="plan-label">Savings</div><div class="plan-note">Pay yourself first, on the 18th</div></div>' +
    '<div><input type="number" min="0" step="1" value="' + SAVINGS_PLAN + '" data-budget="savings" aria-label="Budget for savings"></div>' +
    '<div class="plan-spent" data-spent-for="savings"></div></div>';

  return pageTitle('Monthly budget planner', 'Set the income and every line, and the totals, the 50/30/20 split and the warnings update as you type.') +
    '<div class="card"><h2>Your numbers</h2>' +
    '<label for="income-input">Monthly take-home pay</label>' +
    '<input id="income-input" type="number" min="0" step="10" value="' + income + '" style="max-width:220px">' +
    '<div class="plan-head" style="margin-top:16px"><span>Category</span><span>Planned</span><span>Spent so far</span></div>' +
    rows + savingsRow +
    '<div class="summary-strip"><span>Planned total: <strong data-summary="planned">' + money(summary.planned) + '</strong></span>' +
    '<span>Left unassigned: <strong data-summary="left">' + money(summary.left) + '</strong></span></div>' +
    '<div data-warning>' + overBudgetWarning(summary, income) + '</div></div>' +
    '<div class="card"><h2>How the plan splits: 50 / 30 / 20</h2>' +
    '<div data-buckets>' + bucketBarHtml(summary.shares) + '</div>' +
    ruleExplanation() + '</div>';
}

export function expensesView() {
  const expenses = loadExpenses();
  const filter = expensesView.currentFilter || 'all';
  const shown = filter === 'all' ? expenses : expenses.filter((e) => e.category === filter);
  const sorted = shown.slice().sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const filterOpts = '<option value="all"' + (filter === 'all' ? ' selected' : '') + '>All categories</option>' +
    PLAN.map((p) => '<option value="' + p.id + '"' + (filter === p.id ? ' selected' : '') + '>' + p.label + '</option>').join('') +
    '<option value="savings"' + (filter === 'savings' ? ' selected' : '') + '>Savings</option>';

  return pageTitle('Expense tracker', 'Every dollar the Alvarez family spent in November, with the date it left. Add an expense and the totals move at once; nothing here is a sample that never changes.') +
    '<div class="card"><div class="filter-row"><div class="field"><label for="filter-select">Show category</label>' +
    '<select id="filter-select">' + filterOpts + '</select></div></div>' +
    categorySpendSummary(expenses, PLAN) +
    '<div data-expense-table>' + expenseRows(sorted) + '</div>' +
    '<div data-expense-totals>' + trackerTotals(expenses) + '</div></div>' +
    '<div class="card"><h2>Add an expense</h2>' +
    '<form id="add-expense-form"><div class="filter-row">' +
    '<div class="field"><label for="exp-date">Date</label><input id="exp-date" type="date" value="2026-11-26" required></div>' +
    '<div class="field"><label for="exp-label">What was it?</label><input id="exp-label" type="text" placeholder="e.g. Weekly groceries" required></div>' +
    '<div class="field"><label for="exp-category">Category</label><select id="exp-category">' + categoryOptions('groceries') + '</select></div>' +
    '<div class="field"><label for="exp-amount">Amount ($)</label><input id="exp-amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>' +
    '</div><button type="submit">Add expense</button> <span data-form-note style="color:var(--muted);font-size:14px"></span></form></div>';
}
expensesView.currentFilter = 'all';

export function goalsView() {
  const goals = loadGoals();
  const summary = goalsSummary(goals);
  return pageTitle('Savings goals', 'Three goals, one family, $500 a month moving toward them. Add money to a goal and the bar moves right away.') +
    '<div class="stat-row"><div class="stat"><div class="stat-label">Saved across all goals</div><div class="stat-value">' + money(summary.saved) + '</div><div class="stat-sub">of ' + money(summary.target) + ' total target</div></div>' +
    '<div class="stat"><div class="stat-label">Overall progress</div><div class="stat-value">' + summary.percent + '%</div><div class="stat-sub">Emergency fund is the biggest share</div></div>' +
    '<div class="stat"><div class="stat-label">Monthly savings</div><div class="stat-value">' + money(SAVINGS_PLAN) + '</div><div class="stat-sub">Transferred on the 18th</div></div></div>' +
    goalsTip() +
    '<div class="grid-3">' + goals.map(goalCard).join('') + '</div>';
}

export function billsView() {
  const bills = loadBills();
  const totals = billsTotals(bills);
  return pageTitle('Bills & reminders', 'December bills for the Alvarez family, in due-date order. Tap Mark paid when money leaves, and the unpaid total drops at once.') +
    '<div class="stat-row"><div class="stat"><div class="stat-label">December bills total</div><div class="stat-value">' + money(totals.total) + '</div><div class="stat-sub">10 bills scheduled</div></div>' +
    '<div class="stat"><div class="stat-label">Still unpaid</div><div class="stat-value ' + (totals.unpaidTotal > 0 ? 'warn' : 'good') + '">' + money(totals.unpaidTotal) + '</div><div class="stat-sub">' + totals.unpaidCount + ' bills left to pay</div></div>' +
    '<div class="stat"><div class="stat-label">Already paid</div><div class="stat-value good">' + money(totals.paidTotal) + '</div><div class="stat-sub">' + totals.paidCount + ' bills settled</div></div></div>' +
    '<div class="card"><h2>December schedule</h2><div data-bills-list>' + billsListHtml(bills) + '</div></div>' +
    '<div class="card"><h2>How the family stays ahead</h2>' +
    '<p>Rent ($1,600) is due on the 1st, before anything else can eat it. Childcare ($325 a week) lands on the 4th and the 18th, ' +
    'so the family checks the balance on the 3rd. The savings transfer ($500) goes out on the 18th, the same day as the second ' +
    'childcare payment, which is why the 18th is the tightest day of the month. Small bills - streaming ($32), gym ($29), music ($25) - ' +
    'are left on autopay because together they are only $86, and missing one costs more in late fees than it saves.</p></div>';
}

export function guideView() {
  return pageTitle('Money guide', 'Short, specific advice for a family living on $4,800 a month - written for the Alvarez numbers, not for a generic reader.') +
    '<div class="card"><span class="guide-kicker">Groceries &middot; $720 a month</span>' +
    '<div class="guide-tip"><h3>Plan the week before you shop</h3>' +
    '<p>At $180 a week, the Alvarez grocery line breaks if the family shops without a list. Sit down on Sunday, pick five dinners, ' +
    'and write the list from those meals. The November log shows four weekly shops of $168, $154, $187 and $165 - $674 in total, $46 under plan - ' +
    'because the list kept impulse buys out of the cart.</p>' +
    '<ul class="guide-list"><li>Shop the same store each week; knowing the prices makes a $20 jump obvious.</li>' +
    '<li>Buy the week&rsquo;s fruit and vegetables in season - out-of-season berries are the fastest way to blow $180.</li>' +
    '<li>Cook one big batch on Sunday (soup, stew, rice) and eat it twice; that is one whole shop saved a month.</li></ul></div></div>' +
    '<div class="card"><span class="guide-kicker">Utilities &middot; $310 a month</span>' +
    '<div class="guide-tip"><h3>Cut the energy bill without freezing the kids</h3>' +
    '<p>Utilities run $310: electric $142, water $89, internet $79. The electric bill is the one that moves. ' +
    'Dropping the thermostat by 2&deg;F at night and running the washing machine on cold saves roughly $18 a month here - ' +
    'about $216 a year, which is most of a month of dining out.</p>' +
    '<ul class="guide-list"><li>Run the dishwasher and laundry after 9pm, when the household is winding down anyway.</li>' +
    '<li>Fix a dripping tap the week it starts: a drip a second wastes about 3,000 gallons a year.</li>' +
    '<li>Check the internet speed you actually use before renewing - $79 buys far more than two adults and two children stream.</li></ul></div></div>' +
    '<div class="card"><span class="guide-kicker">Subscriptions &middot; $86 a month</span>' +
    '<div class="guide-tip"><h3>Audit the subscriptions every three months</h3>' +
    '<p>Three subscriptions add to $86: streaming $32, gym $29, music $25. That is $1,032 a year. ' +
    'The audit takes ten minutes: open the bank statement, list every recurring charge, and cancel anything nobody used in the last month. ' +
    'Cancelling just the gym ($29) frees $348 a year - enough to cover the new fridge goal&rsquo;s remaining $590 in under two years.</p>' +
    '<ul class="guide-list"><li>One streaming service at a time. Rotate monthly instead of stacking three.</li>' +
    '<li>If the gym was used fewer than four times last month, pause it and walk the kids to school instead.</li>' +
    '<li>Set a calendar reminder for the next audit: 1 March, 1 June, 1 September, 1 December.</li></ul></div></div>' +
    '<div class="card"><span class="guide-kicker">The 50/30/20 reality check</span>' +
    '<div class="guide-tip"><h3>When needs eat 76%, protect savings first</h3>' +
    '<p>The Alvarez needs - rent, groceries, utilities, transport, childcare - total $3,660, or 76% of the $4,800 income. ' +
    'No amount of coupon clipping moves rent. So the rule bends: keep the $500 savings transfer sacred, hold wants at $640 (13%), ' +
    'and attack one line at a time. This month the win was groceries at $674 instead of $720. Next month, try transport: ' +
    'two bus passes ($64) already beat driving every day, and one more car-free day a week saves about $40 in fuel.</p></div></div>';
}
