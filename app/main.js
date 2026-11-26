/* Hearth & Ledger - router and boot.
   Hash routes map to the six pages. After each render, wire up the
   controls on that page: planner inputs, expense form and delete
   buttons, goal add buttons, bill toggles, and the expense filter. */

import { HOUSEHOLD, PLAN, SAVINGS_PLAN, money, spentByCategory } from './data.js';
import {
  dashboardView, plannerView, expensesView, goalsView, billsView, guideView,
} from './views.js';
import {
  loadExpenses, saveExpenses, addExpense, deleteExpense,
  expenseRows, trackerTotals,
} from './tracker.js';
import { defaultBudget, planSummary, bucketBarHtml, overBudgetWarning } from './planner.js';
import { loadGoals, saveGoals, addToGoal } from './goals.js';
import { loadBills, saveBills, toggleBill, billsTotals, billsListHtml } from './bills.js';

const app = document.getElementById('app');
const navLinks = Array.prototype.slice.call(document.querySelectorAll('.main-nav a'));

const ROUTES = {
  '': dashboardView,
  '/': dashboardView,
  '/planner': plannerView,
  '/expenses': expensesView,
  '/goals': goalsView,
  '/bills': billsView,
  '/guide': guideView,
};

function currentRoute() {
  const hash = window.location.hash || '#/';
  const path = hash.slice(1);
  return ROUTES[path] ? path : '/';
}

function render() {
  const route = currentRoute();
  const view = ROUTES[route] || dashboardView;
  app.innerHTML = view();
  for (const link of navLinks) {
    const href = link.getAttribute('href');
    link.classList.toggle('active', href === '#' + route || (route === '/' && href === '#/'));
  }
  wirePage(route);
  window.scrollTo(0, 0);
}

function wirePage(route) {
  if (route === '/planner') wirePlanner();
  if (route === '/expenses') wireExpenses();
  if (route === '/goals') wireGoals();
  if (route === '/bills') wireBills();
}

function wirePlanner() {
  const incomeInput = document.getElementById('income-input');
  const budgetInputs = Array.prototype.slice.call(document.querySelectorAll('[data-budget]'));
  const spentCells = {};
  Array.prototype.slice.call(document.querySelectorAll('[data-spent-for]')).forEach((el) => {
    spentCells[el.getAttribute('data-spent-for')] = el;
  });

  function readBudget() {
    const budget = {};
    for (const input of budgetInputs) budget[input.getAttribute('data-budget')] = Number(input.value) || 0;
    return budget;
  }

  function refresh() {
    const income = Number(incomeInput.value) || 0;
    const budget = readBudget();
    const summary = planSummary(income, budget);
    const plannedEl = document.querySelector('[data-summary="planned"]');
    const leftEl = document.querySelector('[data-summary="left"]');
    if (plannedEl) plannedEl.textContent = money(summary.planned);
    if (leftEl) leftEl.textContent = money(summary.left);
    const warnEl = document.querySelector('[data-warning]');
    if (warnEl) warnEl.innerHTML = overBudgetWarning(summary, income);
    const bucketEl = document.querySelector('[data-buckets]');
    if (bucketEl) bucketEl.innerHTML = bucketBarHtml(summary.shares);
    const byCat = spentByCategory(loadExpenses());
    for (const id of Object.keys(spentCells)) {
      const planLine = PLAN.find((p) => p.id === id);
      const plannedAmt = id === 'savings' ? SAVINGS_PLAN : (planLine ? planLine.amount : 0);
      const spent = byCat[id] || 0;
      spentCells[id].textContent = money(spent) + ' of ' + money(plannedAmt);
      spentCells[id].classList.toggle('over', spent > plannedAmt);
    }
  }

  incomeInput.addEventListener('input', refresh);
  for (const input of budgetInputs) input.addEventListener('input', refresh);
  refresh();
}

function wireExpenses() {
  const filterSelect = document.getElementById('filter-select');
  const form = document.getElementById('add-expense-form');
  const note = document.querySelector('[data-form-note]');

  function refreshTable() {
    const expenses = loadExpenses();
    const filter = filterSelect.value;
    expensesView.currentFilter = filter;
    const shown = filter === 'all' ? expenses : expenses.filter((e) => e.category === filter);
    const sorted = shown.slice().sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    const tableEl = document.querySelector('[data-expense-table]');
    const totalsEl = document.querySelector('[data-expense-totals]');
    if (tableEl) tableEl.innerHTML = expenseRowsHtml(sorted);
    if (totalsEl) totalsEl.innerHTML = totalsHtml(expenses);
    wireDeleteButtons();
  }

  function wireDeleteButtons() {
    const buttons = Array.prototype.slice.call(document.querySelectorAll('[data-delete]'));
    for (const btn of buttons) {
      btn.addEventListener('click', () => {
        const next = deleteExpense(loadExpenses(), btn.getAttribute('data-delete'));
        saveExpenses(next);
        refreshTable();
      });
    }
  }

  filterSelect.addEventListener('change', refreshTable);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const fields = {
      date: document.getElementById('exp-date').value,
      label: document.getElementById('exp-label').value,
      category: document.getElementById('exp-category').value,
      amount: document.getElementById('exp-amount').value,
    };
    if (!fields.label.trim() || !(Number(fields.amount) > 0) || !fields.date) {
      if (note) note.textContent = 'Fill in the date, a description and an amount above $0.';
      return;
    }
    saveExpenses(addExpense(loadExpenses(), fields));
    if (note) note.textContent = 'Added ' + money(Number(fields.amount)) + ' for ' + fields.label.trim() + '.';
    form.reset();
    document.getElementById('exp-date').value = '2026-11-26';
    refreshTable();
  });
  wireDeleteButtons();
}

/* The table and totals HTML are re-built through the tracker
   module's pure renderers, so main.js only owns the wiring. */
function expenseRowsHtml(list) { return expenseRows(list); }
function totalsHtml(list) { return trackerTotals(list); }

function wireGoals() {
  const buttons = Array.prototype.slice.call(document.querySelectorAll('[data-add-goal]'));
  for (const btn of buttons) {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-add-goal');
      const input = document.querySelector('[data-goal-input="' + id + '"]');
      const amount = input ? Number(input.value) : 0;
      if (!(amount > 0)) return;
      saveGoals(addToGoal(loadGoals(), id, amount));
      render();
    });
  }
}

function wireBills() {
  const buttons = Array.prototype.slice.call(document.querySelectorAll('[data-toggle-bill]'));
  for (const btn of buttons) {
    btn.addEventListener('click', () => {
      const next = toggleBill(loadBills(), btn.getAttribute('data-toggle-bill'));
      saveBills(next);
      render();
    });
  }
}

document.getElementById('household-line').textContent =
  HOUSEHOLD.name + ' - ' + HOUSEHOLD.members + ' - take-home ' + money(HOUSEHOLD.income) + '/month';

window.addEventListener('hashchange', render);
render();
