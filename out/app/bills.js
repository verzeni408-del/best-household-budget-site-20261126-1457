/* Hearth & Ledger - bills and reminders.
   Bills persist in localStorage; marking one paid flips its state
   and updates the unpaid total, so the family always knows what
   still has to go out this month. */

import { BILLS_SEED, money } from './data.js';
import { loadStored, saveStored, billsKey } from './tracker.js';

export function loadBills() {
  return loadStored(billsKey(), BILLS_SEED);
}

export function saveBills(list) {
  saveStored(billsKey(), list);
}

export function toggleBill(list, id) {
  return list.map((b) => (b.id === id ? { ...b, paid: !b.paid } : b));
}

export function billsTotals(list) {
  const unpaid = list.filter((b) => !b.paid);
  const paid = list.filter((b) => b.paid);
  return {
    total: list.reduce((sum, b) => sum + b.amount, 0),
    unpaidTotal: unpaid.reduce((sum, b) => sum + b.amount, 0),
    paidTotal: paid.reduce((sum, b) => sum + b.amount, 0),
    unpaidCount: unpaid.length,
    paidCount: paid.length,
  };
}

export function dueLabel(due) {
  const today = new Date('2026-11-26T12:00:00');
  const d = new Date(due + 'T12:00:00');
  const days = Math.round((d - today) / 86400000);
  if (days < 0) return 'overdue by ' + (-days) + 'd';
  if (days === 0) return 'due today';
  if (days === 1) return 'due tomorrow';
  return 'due in ' + days + 'd';
}

export function billRow(b) {
  const label = dueLabel(b.due);
  const soon = !b.paid && label.indexOf('due in') === 0 && parseInt(label.replace('due in ', ''), 10) <= 7;
  const pillClass = b.paid ? 'pill paid' : (soon ? 'pill due-soon' : 'pill');
  const pillText = b.paid ? 'Paid' : label;
  return '<li><span class="' + pillClass + '">' + pillText + '</span>' +
    '<span class="bill-name">' + b.name + '</span>' +
    '<span class="bill-due">' + b.due + '</span>' +
    '<span class="bill-amt">' + money(b.amount) + '</span>' +
    '<button type="button" class="secondary" data-toggle-bill="' + b.id + '">' +
    (b.paid ? 'Mark unpaid' : 'Mark paid') + '</button></li>';
}

export function billsListHtml(list) {
  const sorted = list.slice().sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));
  return '<ul class="bill-list">' + sorted.map(billRow).join('') + '</ul>';
}

/* The next bill still unpaid, for the dashboard's upcoming-bills
   card. Returns null when everything is settled. */
export function nextUnpaidBill(list) {
  const unpaid = list.filter((b) => !b.paid).sort((a, b) => (a.due < b.due ? -1 : 1));
  return unpaid.length ? unpaid[0] : null;
}
