/* Hearth & Ledger - savings goals.
   Goals persist in localStorage; adding money updates the saved
   amount and the progress bar, and a finished goal gets a
   congratulatory note instead of an add form. */

import { GOALS_SEED, money, pct } from './data.js';
import { loadStored, saveStored, goalsKey } from './tracker.js';
import { progressBar } from './charts.js';

export function loadGoals() {
  return loadStored(goalsKey(), GOALS_SEED);
}

export function saveGoals(list) {
  saveStored(goalsKey(), list);
}

export function addToGoal(list, id, amount) {
  const add = Math.round(Number(amount) * 100) / 100;
  if (!(add > 0)) return list;
  return list.map((g) => {
    if (g.id !== id) return g;
    return { ...g, saved: Math.round((g.saved + add) * 100) / 100 };
  });
}

export function goalCard(g) {
  const p = pct(g.saved, g.target);
  const done = g.saved >= g.target;
  const remaining = Math.max(0, g.target - g.saved);
  let html = '<div class="card"><div class="goal-head"><h2>' + g.name + '</h2><span><strong>' + p + '%</strong></span></div>' +
    '<p class="goal-amounts"><strong>' + money(g.saved) + '</strong> saved of ' + money(g.target) +
    (done ? ' &middot; goal reached!' : ' &middot; ' + money(remaining) + ' to go') + '</p>' +
    progressBar(p, done ? '#4c8a5f' : '#e8a33d') +
    '<p class="goal-note">' + g.note + '</p>';
  if (done) {
    html += '<div class="alert ok">Fully funded. Move the next $50 to the next goal on the list.</div>';
  } else {
    html += '<div class="goal-add"><label for="add-' + g.id + '" style="margin:0">Add to this goal</label>' +
      '<input id="add-' + g.id + '" type="number" min="1" step="1" value="50" data-goal-input="' + g.id + '">' +
      '<button type="button" data-add-goal="' + g.id + '">Add money</button></div>';
  }
  html += '</div>';
  return html;
}

export function goalsSummary(list) {
  const saved = list.reduce((sum, g) => sum + g.saved, 0);
  const target = list.reduce((sum, g) => sum + g.target, 0);
  return { saved, target, percent: pct(saved, target) };
}

/* A short tip under the goals, tied to the family's actual numbers:
   the $500 monthly savings transfer is what moves these bars. */
export function goalsTip() {
  return '<p class="lede">The family moves $500 into savings on the 18th of every month. ' +
    'At that pace the emergency fund reaches its $6,000 target in about four more months, ' +
    'and the new fridge is about seven $50 top-ups away.</p>';
}
