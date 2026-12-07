'use strict';

const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');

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

test('Ollie Official Assets: all 8 transparent PNG poses exist on disk and render accessible images', () => {
  const required = ['default', 'happy', 'thinking', 'excited', 'concerned', 'sleeping', 'waving', 'insights'];
  for (const pose of required) {
    const filePath = path.resolve(__dirname, `../assets/ollie/ollie-${pose}.png`);
    assert.ok(fs.existsSync(filePath), `Missing official asset: ${filePath}`);
    assert.ok(fs.statSync(filePath).size > 10000, `Asset too small: ${filePath}`);

    const html = Companion.renderOllie(pose, { size: 48, dark: true });
    assert.ok(html.includes(`./assets/ollie/ollie-${pose}.png`));
    assert.ok(html.includes('alt="Ollie the otter'));
  }
});

test('Ollie Dashboard Brief: adapts pose to real financial state without fabricating data', () => {
  const s = sampleState();
  // Food spend (1839) > Food budget (1500) -> concerned, non-judgmental nudge
  const briefOver = Companion.buildDashboardBrief(s, '2026-12-07', 10);
  assert.equal(briefOver.pose, 'concerned');
  assert.ok(briefOver.greeting.includes('Good morning, Juan'));
  assert.ok(briefOver.headline.includes('Food'));
  assert.ok(briefOver.headline.includes('1,839.00'));

  // Empty wallets -> waving onboarding
  const emptyBrief = Companion.buildDashboardBrief({ ...s, w: [], t: [], b: [] }, '2026-12-07', 15);
  assert.equal(emptyBrief.pose, 'waving');
  assert.ok(emptyBrief.greeting.includes('Good afternoon'));
});

test('Ollie Multi-Turn Conversation: answers all 5 suggested prompts + follow-ups strictly from real data', () => {
  const s = sampleState();

  const week = Companion.reply('Where did my money go this week?', s, '2026-12-07');
  assert.equal(week.pose, 'insights');
  assert.ok(week.text.includes('1,839.00'));

  const safe = Companion.reply('How much can I safely spend today?', s, '2026-12-07');
  assert.ok(safe.text.includes('/day'));
  assert.ok(safe.basis.length > 0);

  const bills = Companion.reply('What bills are coming up?', s, '2026-12-07');
  assert.ok(bills.text.includes('Home Wi-Fi'));
  assert.ok(bills.text.includes('1,499.00'));

  const budgets = Companion.reply('Check my budgets', s, '2026-12-07');
  assert.equal(budgets.pose, 'concerned');
  assert.ok(budgets.text.includes('Food'));
  assert.equal(/failed|shame|bad habit/i.test(budgets.text), false);

  // Follow-up referencing previous Ollie turn ("Yes, show me")
  const followUp = Companion.reply('Yes, show me', s, '2026-12-07', [{ role: 'ollie', text: budgets.text }]);
  assert.equal(followUp.pose, 'insights');
  assert.ok(followUp.text.includes('Grocery Run'));

  const savings = Companion.reply('How can I save more next month?', s, '2026-12-07');
  assert.ok(savings.text.includes('Emergency Buffer'));
  assert.ok(savings.basis.includes('not investment advice'));

  const health = Companion.reply('Summarize my financial health.', s, '2026-12-07');
  assert.equal(health.pose, 'insights');
  assert.ok(health.text.includes('4,100.00'));
});
