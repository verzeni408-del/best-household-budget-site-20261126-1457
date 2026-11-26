/* Hearth & Ledger - monthly budget planner math.
   Given an income and a budget per category, work out the totals,
   what is left unassigned, and how the plan splits across the
   50/30/20 buckets (needs / wants / savings). */

import { BUCKETS, PLAN, SAVINGS_PLAN } from './data.js';

export function defaultBudget() {
  const budget = {};
  for (const line of PLAN) budget[line.id] = line.amount;
  budget.savings = SAVINGS_PLAN;
  return budget;
}

export function bucketTotals(budget) {
  const totals = { needs: 0, wants: 0, savings: 0 };
  for (const id of BUCKETS.needs) totals.needs += Number(budget[id]) || 0;
  for (const id of BUCKETS.wants) totals.wants += Number(budget[id]) || 0;
  for (const id of BUCKETS.savings) totals.savings += Number(budget[id]) || 0;
  return totals;
}

export function planSummary(income, budget) {
  const planned = Object.values(budget).reduce((sum, v) => sum + (Number(v) || 0), 0);
  const left = income - planned;
  const buckets = bucketTotals(budget);
  const shares = {
    needs: income ? Math.round((buckets.needs / income) * 100) : 0,
    wants: income ? Math.round((buckets.wants / income) * 100) : 0,
    savings: income ? Math.round((buckets.savings / income) * 100) : 0,
  };
  const overLines = PLAN.filter((line) => (Number(budget[line.id]) || 0) < 0)
    .map((line) => line.label);
  return { planned, left, buckets, shares, overLines };
}

export function bucketBarHtml(shares) {
  const needs = Math.max(0, Math.min(100, shares.needs));
  const wants = Math.max(0, Math.min(100, shares.wants));
  const savings = Math.max(0, Math.min(100, shares.savings));
  return '<div class="bucket-bar" role="img" aria-label="Budget split: ' + needs + '% needs, ' + wants + '% wants, ' + savings + '% savings">' +
    '<span style="width:' + needs + '%;background:#1d4a38"></span>' +
    '<span style="width:' + wants + '%;background:#e8a33d"></span>' +
    '<span style="width:' + savings + '%;background:#4c8a5f"></span></div>' +
    '<div class="bucket-legend"><span><b>' + needs + '%</b> needs (target 50%)</span>' +
    '<span><b>' + wants + '%</b> wants (target 30%)</span>' +
    '<span><b>' + savings + '%</b> savings (target 20%)</span></div>';
}

export function ruleExplanation() {
  return '<p>The 50/30/20 rule is a starting point, not a verdict. ' +
    'Aim for about 50% of take-home pay on needs, 30% on wants and 20% on savings. ' +
    'For the Alvarez family the honest split is different: rent ($1,600) plus childcare ($650) ' +
    'already take $2,250 of the $4,800 income, so needs land at 76%. That is normal for a family ' +
    'with two small children in a city. The lever that still works is wants: dining out ($240), ' +
    'subscriptions ($86) and miscellaneous ($314) add to $640, or 13%, and savings hold at $500, or 10%. ' +
    'When needs run high, protect the savings line first and trim wants one line at a time.</p>';
}

/* Warning text when the plan spends more than the income, naming
   the exact gap so the family knows how much to trim. */
export function overBudgetWarning(summary, income) {
  if (summary.left >= 0) {
    return '<div class="alert ok">Your plan fits the income. ' +
      (summary.left > 0 ? moneyLeftText(summary.left) + ' is unassigned - give it a job, even if that job is savings.' : 'Every dollar has a job.') +
      '</div>';
  }
  return '<div class="alert warn">Over budget by ' + moneyText(-summary.left) +
    '. Trim that much from the lines above, or the month will end in the red.</div>';
}

function moneyLeftText(n) {
  return '$' + Number(n).toLocaleString('en-US');
}

function moneyText(n) {
  return '$' + Number(n).toLocaleString('en-US');
}
