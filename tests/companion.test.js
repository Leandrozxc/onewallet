'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const Money = require('../src/money.js');
const Domain = require('../src/domain.js');
const Companion = require('../src/companion.js');

const sampleState = () => ({
  fullName: 'Juan Dela Cruz',
  paydayMode: 'bimonthly',
  customPayday: '',
  budgets: { Food: 1500 },
  savingsGoal: { name: 'Emergency Buffer', target: 5000 },
  w: [
    { id: 1, n: 'GCash', b: 1200 },
    { id: 2, n: 'Maya', b: 2100 },
    { id: 3, n: 'GoTyme', b: 800 }
  ],
  b: [
    { id: 1, n: 'Home Wi-Fi', a: 1299, d: 'Dec 12', dueDate: '2026-12-12' },
    { id: 2, n: 'Spotify', a: 200, d: 'Dec 16', dueDate: '2026-12-16' }
  ],
  t: [
    { id: 1, w: 1, a: -189, c: 'Food', s: 'Jollibee', d: '2026-12-07' },
    { id: 2, w: 2, a: 12000, c: 'Income', s: 'Payroll', d: '2026-12-07' },
    { id: 3, w: 1, a: -1650, c: 'Food', s: 'Grocery Run', d: '2026-12-06' }
  ]
});

test('Ollie Mascot SVG: renders all 5 accessible expressions cleanly in light and dark modes', () => {
  for (const exp of Companion.EXPRESSIONS) {
    const lightSvg = Companion.renderOllie(exp, { size: 48, dark: false });
    const darkSvg = Companion.renderOllie(exp, { size: 32, dark: true });
    assert.ok(lightSvg.includes('<svg') && lightSvg.includes(`Ollie the otter (${exp})`));
    assert.ok(darkSvg.includes('width="32"') && darkSvg.includes('#17223B'));
  }
});

test('Ollie Dashboard Brief: adapts expression to real financial state without fabricating data', () => {
  const s = sampleState();
  // Food spend (1839) > Food budget (1500) -> caring, non-judgmental nudge
  const briefOver = Companion.buildDashboardBrief(s, '2026-12-07', 10);
  assert.equal(briefOver.expression, 'caring');
  assert.ok(briefOver.greeting.includes('Good morning, Juan'));
  assert.ok(briefOver.headline.includes('Food'));
  assert.ok(briefOver.headline.includes('1,839.00'));

  // Empty wallets -> waving onboarding
  const emptyBrief = Companion.buildDashboardBrief({ ...s, w: [], t: [], b: [] }, '2026-12-07', 15);
  assert.equal(emptyBrief.expression, 'waving');
  assert.ok(emptyBrief.greeting.includes('Good afternoon'));
});

test('Ollie Conversational Engine: grounds affordability, bills, budgets, and savings in actual data', () => {
  const s = sampleState();

  const afford = Companion.reply('Can I afford 100?', s, '2026-12-07');
  assert.ok(afford.text.includes('100.00'));
  assert.ok(afford.basis.length > 0);

  const bills = Companion.reply('What bills are coming up?', s, '2026-12-07');
  assert.ok(bills.text.includes('Home Wi-Fi'));
  assert.ok(bills.text.includes('1,499.00'));

  const budgets = Companion.reply('Check my budgets', s, '2026-12-07');
  assert.equal(budgets.expression, 'caring');
  assert.ok(budgets.text.includes('Food'));
  assert.equal(/failed|shame|bad habit/i.test(budgets.text), false);

  const savings = Companion.reply('How can I save more?', s, '2026-12-07');
  assert.ok(savings.text.includes('Emergency Buffer'));
  assert.ok(savings.basis.includes('not investment advice'));
});
