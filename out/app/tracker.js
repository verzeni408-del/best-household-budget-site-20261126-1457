/* Hearth & Ledger - expense tracker state.
   Expenses live in localStorage under one key, seeded from data.js
   on first visit. Add, delete and filter all re-render the table
   and the totals, so the tracker always agrees with the dashboard. */

import { EXPENSES_SEED, PLAN, categoryLabel, money, totalSpent } from './data.js';

const STORAGE_KEY = 'hearth-ledger-expenses-v1';
const GOALS_KEY = 'hearth-ledger-goals-v1';
const BILLS_KEY = 'hearth-ledger-bills-v1';

export function loadExpenses() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EXPENSES_SEED.map((e) => ({ ...e }));
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return EXPENSES_SEED.map((e) => ({ ...e }));
    return parsed;
  } catch (err) {
    return EXPENSES_SEED.map((e) => ({ ...e }));
  }
}

export function saveExpenses(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (err) {
    /* Storage full or blocked: the page still works in memory. */
  }
}

export function loadStored(key, seed) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return seed.map((item) => ({ ...item }));
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return seed.map((item) => ({ ...item }));
    return parsed;
  } catch (err) {
    return seed.map((item) => ({ ...item }));
  }
}

export function saveStored(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch (err) {
    /* Storage full or blocked: the page still works in memory. */
  }
}

export function goalsKey() { return GOALS_KEY; }
export function billsKey() { return BILLS_KEY; }

export function addExpense(list, fields) {
  const amount = Math.round(Number(fields.amount) * 100) / 100;
  const item = {
    id: 'e' + Date.now().toString(36),
    date: fields.date,
    label: fields.label.trim(),
    category: fields.category,
    amount,
  };
  const next = list.concat([item]);
  next.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return next;
}

export function deleteExpense(list, id) {
  return list.filter((e) => e.id !== id);
}

export function filterExpenses(list, category) {
  if (!category || category === 'all') return list;
  return list.filter((e) => e.category === category);
}

export function categoryOptions(selected) {
  const opts = PLAN.map((p) => '<option value="' + p.id + '"' + (selected === p.id ? ' selected' : '') + '>' + p.label + '</option>').join('');
  return opts + '<option value="savings"' + (selected === 'savings' ? ' selected' : '') + '>Savings</option>';
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function expenseRows(list) {
  if (list.length === 0) {
    return '<p class="empty-note">No expenses in this category yet. Add one below and it will show up here.</p>';
  }
  const rows = list.map((e) => {
    return '<tr><td>' + escapeHtml(e.date) + '</td><td>' + escapeHtml(e.label) + '</td><td>' +
      escapeHtml(categoryLabel(e.category)) + '</td><td class="num">' + money(e.amount) +
      '</td><td><button class="danger" data-delete="' + escapeHtml(e.id) + '" type="button">Delete</button></td></tr>';
  }).join('');
  return '<div class="table-wrap"><table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>' +
    rows + '</tbody></table></div>';
}

export function trackerTotals(list) {
  const spent = totalSpent(list);
  const left = 4800 - spent;
  const leftText = left >= 0 ? money(left) + ' left' : money(-left) + ' over budget';
  return '<div class="totals-line"><span>Spent so far in November</span><span>' + money(spent) + ' of $4,800 &middot; ' + leftText + '</span></div>';
}

/* A one-line per-category summary, used above the tracker table so
   the family sees at a glance which lines are nearly spent. */
export function categorySpendSummary(list, plan) {
  const spent = {};
  for (const e of list) spent[e.category] = (spent[e.category] || 0) + (Number(e.amount) || 0);
  const lines = plan.map((p) => {
    const s = spent[p.id] || 0;
    const over = s > p.amount;
    return '<span' + (over ? ' class="over"' : '') + '>' + p.label + ': ' + money(s) + ' / ' + money(p.amount) + '</span>';
  });
  return '<p class="empty-note" style="margin:0 0 12px">' + lines.join(' &middot; ') + '</p>';
}
