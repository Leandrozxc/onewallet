'use strict';

/**
 * One Wallet — Official Mascot (Ollie the Otter) & Conversational Financial Companion
 *
 * Uses the 8 official Ollie character assets in assets/ollie/ derived from
 * "Meet Ollie: One Wallet Mascot Guide" and provides a 100% private, grounded,
 * multi-turn conversational financial companion built directly on OWDomain & OWMoney.
 */
(function (root, factory) {
  const api = factory(
    root.OWMoney || (typeof require === 'function' ? require('./money.js') : null),
    root.OWDomain || (typeof require === 'function' ? require('./domain.js') : null)
  );
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.OWCompanion = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function (Money, Domain) {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));

  const peso = n => (Money && typeof Money.peso === 'function' ? Money.peso(n) : '₱' + Math.abs(Number(n) || 0).toFixed(2));

  /* ============================================================================
   * 1. OFFICIAL OLLIE ASSET COLLECTION (8 POSES)
   * ============================================================================ */
  const ASSET_VER = '20261207';
  const POSES = ['default', 'happy', 'thinking', 'excited', 'concerned', 'sleeping', 'waving', 'insights'];
  const ALIASES = { friendly: 'default', caring: 'concerned', celebrating: 'excited', relaxing: 'sleeping' };

  const ASSETS = Object.fromEntries(
    POSES.map(p => [p, `./assets/ollie/ollie-${p}.png?v=${ASSET_VER}`])
  );

  const POSE_ALT = {
    default: 'Ollie the otter smiling warmly while holding his navy wallet',
    happy: 'Ollie the otter smiling happily in encouragement',
    thinking: 'Ollie the otter thinking thoughtfully about your question',
    excited: 'Ollie the otter celebrating a milestone with both paws raised',
    concerned: 'Ollie the otter with a gentle, helpful concerned expression',
    sleeping: 'Ollie the otter relaxing peacefully',
    waving: 'Ollie the otter waving hello',
    insights: 'Ollie the otter holding a financial insights summary card'
  };

  function resolvePose(pose) {
    const key = ALIASES[pose] || pose;
    return POSES.includes(key) ? key : 'default';
  }

  function renderOllie(pose = 'default', { size = 48, dark = false, cls = '', framed = true, decorative = false } = {}) {
    const p = resolvePose(pose);
    const px = Math.max(24, Math.min(160, Number(size) || 48));
    const src = ASSETS[p];
    const alt = decorative ? '' : POSE_ALT[p];
    const aria = decorative ? 'aria-hidden="true"' : '';
    const img = `<img src="${src}" width="${px}" height="${px}" alt="${esc(alt)}" ${aria} loading="lazy" decoding="async" class="w-full h-full object-contain select-none">`;

    if (!framed) {
      return `<span class="inline-flex items-center justify-center shrink-0 ${cls}" style="width:${px}px;height:${px}px">${img}</span>`;
    }
    const frameCls = dark
      ? 'bg-dark-elevated border border-dark-line'
      : 'bg-subtle border border-line';
    return `<span class="inline-flex items-center justify-center shrink-0 rounded-full overflow-hidden p-1 ${frameCls} ${cls}" style="width:${px}px;height:${px}px">${img}</span>`;
  }

  /* ============================================================================
   * 2. DASHBOARD GREETING, MILESTONES & CONTEXTUAL INSIGHTS (ACTUAL DATA ONLY)
   * ============================================================================ */
  function getTimeGreeting(hour) {
    const h = typeof hour === 'number' ? hour : new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  }

  function findUnusualTransactions(transactions) {
    const expenses = (transactions || []).filter(t => Money.toCents(t.a) < 0 && t.s !== 'Balance correction');
    if (expenses.length < 3) return [];
    const amounts = expenses.map(t => Math.abs(t.a));
    const avg = amounts.reduce((s, v) => s + v, 0) / amounts.length;
    if (avg <= 0) return [];
    return expenses
      .filter(t => Math.abs(t.a) >= avg * 1.8 && Math.abs(t.a) >= 300)
      .sort((a, b) => Math.abs(b.a) - Math.abs(a.a))
      .slice(0, 2);
  }

  function computeWeeklySpending(transactions, todayISO) {
    const cutoff = Domain.shiftDaysISO(todayISO, -6);
    const weekTxs = (transactions || []).filter(t => {
      if (!t || Money.toCents(t.a) >= 0 || t.s === 'Balance correction') return false;
      const d = String(t.d || '');
      return d >= cutoff && d <= todayISO;
    });
    const byCat = {};
    let totalCents = 0;
    for (const t of weekTxs) {
      const abs = Math.abs(Money.toCents(t.a));
      totalCents += abs;
      const cat = Domain.CATEGORIES.includes(t.c) ? t.c : 'Others';
      byCat[cat] = (byCat[cat] || 0) + abs;
    }
    const categories = Object.entries(byCat)
      .map(([category, cents]) => ({
        category,
        spent: Money.fromCents(cents),
        sharePct: totalCents > 0 ? Math.round((cents / totalCents) * 100) : 0
      }))
      .sort((a, b) => Money.toCents(b.spent) - Money.toCents(a.spent));
    const largest = [...weekTxs].sort((a, b) => Math.abs(Money.toCents(b.a)) - Math.abs(Money.toCents(a.a))).slice(0, 3);
    return {
      total: Money.fromCents(totalCents),
      count: weekTxs.length,
      categories,
      largest
    };
  }

  function computeMilestones(state, todayISO) {
    const runway = Domain.computeRunwaySummary({
      wallets: state.w,
      bills: state.b,
      transactions: state.t,
      today: todayISO,
      paydayMode: state.paydayMode,
      customPayday: state.customPayday
    });
    const insights = Domain.computeInsightsSummary(state.t, state.w, state.budgets, {
      today: todayISO,
      period: 'cycle',
      paydayMode: state.paydayMode,
      customPayday: state.customPayday
    });
    const out = [];
    const goal = state.savingsGoal && state.savingsGoal.target > 0 ? state.savingsGoal : null;
    if (goal && Money.toCents(runway.safeToSpend) >= Money.toCents(goal.target)) {
      out.push({
        id: 'savings-goal',
        pose: 'excited',
        title: `${goal.name} target reached!`,
        detail: `Your free balance (${peso(runway.safeToSpend)}) covers your ${peso(goal.target)} goal.`
      });
    }
    const distinctDays = new Set((state.t || []).map(t => t.d).filter(Boolean)).size;
    if (distinctDays >= 3) {
      out.push({
        id: 'tracking-streak',
        pose: 'happy',
        title: `Consistent tracking (${distinctDays} days logged)`,
        detail: 'Keeping regular records makes your daily allowance much more accurate.'
      });
    }
    const trackedBudgets = insights.categories.filter(c => c.budgetCap > 0);
    if (trackedBudgets.length && trackedBudgets.every(c => c.budgetPct <= 100)) {
      out.push({
        id: 'on-budget',
        pose: 'excited',
        title: 'All category limits on track',
        detail: `Every tracked budget is currently within your chosen limit this cycle.`
      });
    }
    if (state.b.length > 0 && runway.status !== 'shortfall') {
      out.push({
        id: 'bills-covered',
        pose: 'happy',
        title: 'Upcoming bills fully covered',
        detail: `${peso(runway.reservedBills)} is already set aside for ${state.b.length} upcoming bill${state.b.length === 1 ? '' : 's'}.`
      });
    }
    return out;
  }

  function buildDashboardBrief(state, todayISO, hour) {
    const firstName = String(state.fullName || 'there').trim().split(/\s+/)[0];
    const greeting = `${getTimeGreeting(hour)}, ${firstName}!`;
    const runway = Domain.computeRunwaySummary({
      wallets: state.w,
      bills: state.b,
      transactions: state.t,
      today: todayISO,
      paydayMode: state.paydayMode,
      customPayday: state.customPayday
    });
    const insights = Domain.computeInsightsSummary(state.t, state.w, state.budgets, {
      today: todayISO,
      period: 'cycle',
      paydayMode: state.paydayMode,
      customPayday: state.customPayday
    });
    const overBudgets = insights.categories.filter(c => c.budgetCap > 0 && c.budgetPct > 100);
    const goal = state.savingsGoal && state.savingsGoal.target > 0 ? state.savingsGoal : null;
    const goalPct = goal ? Math.min(100, Money.pctShare(Math.max(0, runway.safeToSpend), goal.target)) : 0;

    if (!state.w.length) {
      return {
        pose: 'waving',
        expression: 'waving',
        greeting,
        headline: 'Ready to set up your first wallet together?',
        detail: 'Add a bank account, e-wallet, or cash balance and I will calculate your daily safe-to-spend allowance automatically.',
        prompt: 'How much can I safely spend today?',
        tone: 'neutral'
      };
    }

    if (runway.status === 'shortfall') {
      return {
        pose: 'concerned',
        expression: 'concerned',
        greeting,
        headline: `Your upcoming bills are ${peso(runway.billShortfall)} above current wallet balances.`,
        detail: 'No stress—let’s review which bills are due soonest so you can prioritize or plan a partial payment.',
        prompt: 'What bills are coming up?',
        tone: 'concerned'
      };
    }

    if (overBudgets.length) {
      const top = overBudgets[0];
      return {
        pose: 'concerned',
        expression: 'concerned',
        greeting,
        headline: `Looks like ${top.category} expenses were a little higher this cycle (${peso(top.spent)} vs. your ${peso(top.budgetCap)} limit).`,
        detail: 'Want to see which purchases contributed the most?',
        prompt: `Review my ${top.category} spending`,
        tone: 'concerned'
      };
    }

    if (goal && goalPct >= 100) {
      return {
        pose: 'excited',
        expression: 'excited',
        greeting,
        headline: `Milestone reached! Your free balance covers your ${goal.name} goal (${peso(goal.target)}).`,
        detail: `You have ${peso(runway.safeToSpend)} free after setting aside ${peso(runway.reservedBills)} for upcoming bills.`,
        prompt: 'How can I save more next month?',
        tone: 'positive'
      };
    }

    if (runway.status === 'over-daily') {
      return {
        pose: 'concerned',
        expression: 'concerned',
        greeting,
        headline: `Today’s spending (${peso(runway.spentToday)}) is slightly above your ${peso(runway.dailyAllowance)} daily pace.`,
        detail: `You still have ${peso(runway.safeToSpend)} safe to spend across the next ${runway.daysLeft} day${runway.daysLeft === 1 ? '' : 's'}. A quieter tomorrow keeps things steady.`,
        prompt: 'Where did my money go this week?',
        tone: 'concerned'
      };
    }

    if (state.t.length === 0) {
      return {
        pose: 'waving',
        expression: 'waving',
        greeting,
        headline: `You have ${peso(runway.dailyAllowance)}/day safe to spend until ${Domain.formatShortDate(runway.paydayISO, todayISO)}.`,
        detail: 'Record an expense or paste a bank SMS alert and I will start spotting patterns for you.',
        prompt: 'Summarize my financial health.',
        tone: 'neutral'
      };
    }

    return {
      pose: 'waving',
      expression: 'waving',
      greeting,
      headline: `You’ve stayed within your spending allowance today (${peso(runway.remainingToday)} left of ${peso(runway.dailyAllowance)}). Keep it up!`,
      detail: `All ${state.b.length} upcoming bill${state.b.length === 1 ? '' : 's'} (${peso(runway.reservedBills)}) are already set aside before ${Domain.formatShortDate(runway.paydayISO, todayISO)}.`,
      prompt: 'Summarize my financial health.',
      tone: 'positive'
    };
  }

  /* ============================================================================
   * 3. FULL-CONVERSATION FINANCIAL ASSISTANT ENGINE (GROUNDED & MULTI-TURN)
   * ============================================================================ */
  const QUICK_PROMPTS = [
    'Where did my money go this week?',
    'How much can I safely spend today?',
    'What bills are coming up?',
    'How can I save more next month?',
    'Summarize my financial health.'
  ];

  function reply(rawQuery, state, todayISO, history = []) {
    const q = String(rawQuery || '').trim();
    const low = q.toLowerCase();
    const runway = Domain.computeRunwaySummary({
      wallets: state.w,
      bills: state.b,
      transactions: state.t,
      today: todayISO,
      paydayMode: state.paydayMode,
      customPayday: state.customPayday
    });
    const insights = Domain.computeInsightsSummary(state.t, state.w, state.budgets, {
      today: todayISO,
      period: 'cycle',
      paydayMode: state.paydayMode,
      customPayday: state.customPayday
    });
    const pdShort = Domain.formatShortDate(runway.paydayISO, todayISO);
    const lastOllie = [...(history || [])].reverse().find(m => m.role === 'ollie');

    // 0. Conversational greetings / thanks / follow-up confirmations ("yes", "show me", "tell me more")
    if (/^(hi|hello|hey|yo|good morning|good afternoon|good evening|kumusta)\b/.test(low) && low.length < 32) {
      const firstName = String(state.fullName || 'friend').trim().split(/\s+/)[0];
      return {
        pose: 'waving',
        expression: 'waving',
        text: `Hey ${firstName}! I’m Ollie. Ask me anything about your wallets, daily spending pace, upcoming bills, or where your money went this week—I’ll check your real numbers right away.`,
        basis: 'Conversational greeting',
        followUps: ['How much can I safely spend today?', 'Where did my money go this week?']
      };
    }

    if (/^(thanks|thank you|ty|salamat|awesome|nice|great|got it)\b/.test(low) && low.length < 32) {
      return {
        pose: 'happy',
        expression: 'happy',
        text: 'Anytime! Small, steady steps make a big difference. Tap me whenever you want to double-check a purchase or review your week.',
        basis: 'Conversational reply',
        followUps: ['Summarize my financial health.', 'How can I save more next month?']
      };
    }

    if (/^(yes|yeah|yep|sure|show me|tell me more|details|which purchases|what contributed)\b/.test(low) && lastOllie) {
      const prevLow = String(lastOllie.text || '').toLowerCase();
      const prevCat = Domain.CATEGORIES.find(c => prevLow.includes(c.toLowerCase()));
      if (prevCat) {
        const txs = state.t
          .filter(t => t.c === prevCat && Money.toCents(t.a) < 0 && t.s !== 'Balance correction')
          .sort((a, b) => Math.abs(Money.toCents(b.a)) - Math.abs(Money.toCents(a.a)))
          .slice(0, 4);
        if (txs.length) {
          const list = txs.map(t => `${t.s} (${peso(Math.abs(t.a))} on ${Domain.formatShortDate(t.d, todayISO)})`).join('; ');
          return {
            pose: 'insights',
            expression: 'insights',
            text: `Here are the biggest recorded ${prevCat} entries: ${list}. Would you like a quick idea on trimming this category next cycle?`,
            basis: 'Actual recorded ledger entries',
            followUps: ['How can I save more next month?', 'Check my budgets']
          };
        }
      }
      const recent = (state.t || []).filter(t => Money.toCents(t.a) < 0 && t.s !== 'Balance correction').slice(0, 4);
      if (recent.length) {
        const list = recent.map(t => `${t.s} (${peso(Math.abs(t.a))}, ${t.c})`).join('; ');
        return {
          pose: 'insights',
          expression: 'insights',
          text: `Here are your most recent recorded expenses: ${list}. Let me know if you want to check any specific category or wallet.`,
          basis: 'Actual recorded ledger entries',
          followUps: ['What bills are coming up?', 'How much can I safely spend today?']
        };
      }
    }

    // 1. Affordability check ("can I afford 500" / "buy 1200")
    const affordMatch = low.match(/(?:afford|buy|spend|cost)[^\d]{0,16}([\d,]+(?:\.\d{1,2})?)/);
    if (affordMatch) {
      const amt = Number(affordMatch[1].replace(/,/g, ''));
      if (amt > 0 && Number.isFinite(amt)) {
        if (runway.status === 'shortfall') {
          return {
            pose: 'concerned',
            expression: 'concerned',
            text: `Based on your recorded balances, upcoming bills currently exceed available funds by ${peso(runway.billShortfall)}. Holding off on a ${peso(amt)} purchase until bills are covered would protect your essentials.`,
            basis: 'Actual recorded balances & bills',
            followUps: ['What bills are coming up?', 'Summarize my financial health.']
          };
        }
        const afterFree = Money.fromCents(Money.toCents(runway.safeToSpend) - Money.toCents(amt));
        const newDaily = runway.daysLeft > 0 ? Money.fromCents(Math.max(0, Math.floor(Money.toCents(afterFree) / runway.daysLeft))) : 0;
        if (Money.toCents(amt) <= Money.toCents(runway.remainingToday)) {
          return {
            pose: 'happy',
            expression: 'happy',
            text: `Yes—${peso(amt)} fits comfortably within today’s remaining allowance (${peso(runway.remainingToday)}). After that purchase, your estimated daily pace until ${pdShort} would be around ${peso(newDaily)}/day.`,
            basis: 'Recorded runway + simple estimate',
            followUps: ['Where did my money go this week?', 'What bills are coming up?']
          };
        }
        if (Money.toCents(amt) <= Money.toCents(runway.safeToSpend)) {
          return {
            pose: 'thinking',
            expression: 'thinking',
            text: `You have ${peso(runway.safeToSpend)} free after bills, so ${peso(amt)} is doable—though it’s above today’s ${peso(runway.dailyAllowance)} pace. If you go ahead, your estimated allowance for the remaining ${runway.daysLeft} day${runway.daysLeft === 1 ? '' : 's'} adjusts to about ${peso(newDaily)}/day.`,
            basis: 'Recorded runway + pace estimate',
            followUps: ['How much can I safely spend today?', 'How can I save more next month?']
          };
        }
        return {
          pose: 'concerned',
          expression: 'concerned',
          text: `A ${peso(amt)} purchase would dip into the ${peso(runway.reservedBills)} set aside for upcoming bills (you currently have ${peso(runway.safeToSpend)} free). Waiting until after ${pdShort} would keep your essentials safely covered.`,
          basis: 'Actual recorded balances & bills',
          followUps: ['What bills are coming up?', 'How much can I safely spend today?']
        };
      }
    }

    // 2. "How much can I safely spend today?"
    if (/safe|today|allowance|pace|daily/.test(low) && !/health|summary|summarize/.test(low)) {
      if (runway.status === 'shortfall') {
        return {
          pose: 'concerned',
          expression: 'concerned',
          text: `Your safe-to-spend allowance today is ${peso(0)} because upcoming bills (${peso(runway.reservedBills)}) exceed your total wallet balance (${peso(runway.totalBalance)}) by ${peso(runway.billShortfall)}.`,
          basis: 'Actual recorded wallets & bills',
          followUps: ['What bills are coming up?', 'Summarize my financial health.']
        };
      }
      const paceMsg = Money.toCents(runway.remainingToday) >= 0
        ? `You’ve spent ${peso(runway.spentToday)} today, leaving ${peso(runway.remainingToday)} comfortably within today’s ${peso(runway.dailyAllowance)} pace.`
        : `You’ve spent ${peso(runway.spentToday)} today (${peso(Math.abs(runway.remainingToday))} above today’s ${peso(runway.dailyAllowance)} pace), with ${peso(runway.safeToSpend)} still free across the next ${runway.daysLeft} day${runway.daysLeft === 1 ? '' : 's'}.`;
      return {
        pose: Money.toCents(runway.remainingToday) >= 0 ? 'happy' : 'concerned',
        expression: Money.toCents(runway.remainingToday) >= 0 ? 'happy' : 'concerned',
        text: `Your daily safe-to-spend allowance is ${peso(runway.dailyAllowance)}/day until ${pdShort} (${runway.daysLeft} day${runway.daysLeft === 1 ? '' : 's'}). ${paceMsg}`,
        basis: 'Actual recorded wallets, bills & today’s entries',
        followUps: ['Where did my money go this week?', 'What bills are coming up?']
      };
    }

    // 3. "Where did my money go this week?"
    if (/week|7 day|recent/.test(low)) {
      const wk = computeWeeklySpending(state.t, todayISO);
      if (!wk.count) {
        return {
          pose: 'sleeping',
          expression: 'sleeping',
          text: 'Quiet week so far—no expenses have been recorded in the last 7 days. Add an entry or import a bank SMS whenever you’re ready.',
          basis: 'Actual recorded ledger (last 7 days)',
          followUps: ['How much can I safely spend today?', 'What bills are coming up?']
        };
      }
      const cats = wk.categories.slice(0, 3).map(c => `${c.category} (${peso(c.spent)}, ${c.sharePct}%)`).join(', ');
      const topTx = wk.largest[0] ? ` Largest single expense: ${wk.largest[0].s} (${peso(Math.abs(wk.largest[0].a))}).` : '';
      return {
        pose: 'insights',
        expression: 'insights',
        text: `Over the last 7 days, you recorded ${peso(wk.total)} across ${wk.count} expense${wk.count === 1 ? '' : 's'}. Top categories: ${cats}.${topTx}`,
        basis: 'Actual recorded ledger (last 7 days)',
        followUps: ['Any unusual spending?', 'How can I save more next month?']
      };
    }

    // 4. Upcoming bills
    if (/bill|due|rent|wifi|wi-fi|payday|quarantine|utilities/.test(low)) {
      if (!state.b.length) {
        return {
          pose: 'default',
          expression: 'default',
          text: `You don’t have any bills set aside right now. Adding recurring items like rent, Wi-Fi, or subscriptions helps me keep your ${peso(runway.dailyAllowance)}/day allowance realistic.`,
          basis: 'Recorded bills list (0 items)',
          followUps: ['How much can I safely spend today?', 'Summarize my financial health.']
        };
      }
      const list = [...state.b]
        .sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'))
        .slice(0, 4)
        .map(b => `${b.n} (${peso(b.a)}, due ${b.d})`)
        .join('; ');
      const coverNote = runway.status === 'shortfall'
        ? `Right now, total bills exceed wallet balances by ${peso(runway.billShortfall)}.`
        : `Your current wallets fully cover them with ${peso(runway.safeToSpend)} left over until ${pdShort}.`;
      return {
        pose: runway.status === 'shortfall' ? 'concerned' : 'default',
        expression: runway.status === 'shortfall' ? 'concerned' : 'default',
        text: `You have ${state.b.length} upcoming bill${state.b.length === 1 ? '' : 's'} totaling ${peso(runway.reservedBills)}: ${list}. ${coverNote}`,
        basis: 'Actual recorded bills & wallet balances',
        followUps: ['How much can I safely spend today?', 'How can I save more next month?']
      };
    }

    // 5. Wallets & balances
    if (/wallet|balance|account|gcash|maya|gotyme|cash|bank/.test(low) && !/health|summary|summarize/.test(low)) {
      if (!state.w.length) {
        return {
          pose: 'waving',
          expression: 'waving',
          text: 'You haven’t added any wallets yet. Head to Wallets & Cards to add your first account.',
          basis: 'Recorded wallets (0 accounts)',
          followUps: ['How much can I safely spend today?']
        };
      }
      const breakdown = state.w.map(w => `${w.n} (${peso(w.b)})`).join(', ');
      return {
        pose: 'default',
        expression: 'default',
        text: `Your total recorded balance is ${peso(runway.totalBalance)} across ${state.w.length} wallet${state.w.length === 1 ? '' : 's'}: ${breakdown}.`,
        basis: 'Actual recorded wallet balances',
        followUps: ['What bills are coming up?', 'How much can I safely spend today?']
      };
    }

    // 6. Budgets & specific category inquiry
    const matchedCat = Domain.CATEGORIES.find(c => low.includes(c.toLowerCase()));
    if (/budget|limit|exceed/.test(low) || matchedCat) {
      if (matchedCat) {
        const catRow = insights.categories.find(c => c.category === matchedCat);
        const catTxs = state.t
          .filter(t => t.c === matchedCat && Money.toCents(t.a) < 0 && t.s !== 'Balance correction')
          .sort((a, b) => Math.abs(b.a) - Math.abs(a.a))
          .slice(0, 3);
        if (!catRow && !catTxs.length) {
          return {
            pose: 'default',
            expression: 'default',
            text: `You haven’t recorded any ${matchedCat} expenses yet in this payday cycle.`,
            basis: 'Actual recorded ledger',
            followUps: ['Where did my money go this week?', 'Check my budgets']
          };
        }
        const topList = catTxs.map(t => `${t.s} (${peso(Math.abs(t.a))})`).join(', ');
        const limitNote = catRow && catRow.budgetCap > 0
          ? (catRow.budgetPct > 100
              ? ` Looks like ${matchedCat} ran a little higher than your ${peso(catRow.budgetCap)} limit (${catRow.budgetPct}%).`
              : ` You’re at ${catRow.budgetPct}% of your ${peso(catRow.budgetCap)} limit.`)
          : '';
        return {
          pose: catRow && catRow.budgetPct > 100 ? 'concerned' : 'insights',
          expression: catRow && catRow.budgetPct > 100 ? 'concerned' : 'insights',
          text: `Recorded ${matchedCat} spending this cycle is ${peso(catRow ? catRow.spent : 0)}.${limitNote}${topList ? ` Largest entries: ${topList}.` : ''}`,
          basis: 'Actual recorded ledger & your limits',
          followUps: ['How can I save more next month?', 'Summarize my financial health.']
        };
      }

      const withLimits = insights.categories.filter(c => c.budgetCap > 0);
      if (!withLimits.length) {
        return {
          pose: 'thinking',
          expression: 'thinking',
          text: 'You haven’t set any category limits yet. You can add them under Insights → Category limits, and I’ll gently flag when any category starts creeping up.',
          basis: 'Your workspace budget settings',
          followUps: ['Where did my money go this week?', 'How can I save more next month?']
        };
      }
      const over = withLimits.filter(c => c.budgetPct > 100);
      if (over.length) {
        const summary = over.map(c => `${c.category} (${peso(c.spent)} vs. ${peso(c.budgetCap)})`).join(', ');
        return {
          pose: 'concerned',
          expression: 'concerned',
          text: `Looks like spending ran a little higher than your limit in ${summary}. Want to see which purchases contributed the most?`,
          basis: 'Actual cycle spending vs. your limits',
          followUps: ['Yes, show me', 'How can I save more next month?']
        };
      }
      const closest = [...withLimits].sort((a, b) => b.budgetPct - a.budgetPct)[0];
      return {
        pose: 'excited',
        expression: 'excited',
        text: `Every tracked category is within your limits! ${closest.category} is closest at ${closest.budgetPct}% (${peso(closest.spent)} of ${peso(closest.budgetCap)}).`,
        basis: 'Actual cycle spending vs. your limits',
        followUps: ['How can I save more next month?', 'Summarize my financial health.']
      };
    }

    // 7. Unusual spending / anomalies
    if (/unusual|spike|anomal|weird|big|largest|highest/.test(low)) {
      const outliers = findUnusualTransactions(state.t);
      if (!outliers.length) {
        return {
          pose: 'default',
          expression: 'default',
          text: state.t.length < 3
            ? 'I need at least 3 recorded expenses before I can spot unusual spending changes accurately.'
            : 'Your recorded expenses look steady—no sudden single-purchase spikes stood out against your usual average.',
          basis: 'Statistical check on recorded expenses',
          followUps: ['Where did my money go this week?', 'Summarize my financial health.']
        };
      }
      const desc = outliers.map(t => `${t.s} (${peso(Math.abs(t.a))} in ${t.c})`).join(' and ');
      return {
        pose: 'thinking',
        expression: 'thinking',
        text: `Compared with your usual expense size, ${desc} stood out as noticeably larger than average. If those were planned, you’re all set—otherwise it’s a helpful spot to review.`,
        basis: 'Actual recorded expenses vs. your average',
        followUps: ['How can I save more next month?', 'Check my budgets']
      };
    }

    // 8. Spending patterns / where is money going
    if (/where|pattern|categor|spend|going|breakdown|top/.test(low)) {
      if (!insights.categories.length) {
        return {
          pose: 'sleeping',
          expression: 'sleeping',
          text: 'No expenses are recorded for this cycle yet. Once you add or import a few entries, I’ll break down your top categories here.',
          basis: 'Actual recorded ledger (0 outflows)',
          followUps: ['How much can I safely spend today?', 'What bills are coming up?']
        };
      }
      const top3 = insights.categories
        .slice(0, 3)
        .map(c => `${c.category} (${peso(c.spent)}, ${c.sharePct}%)`)
        .join(', ');
      return {
        pose: 'insights',
        expression: 'insights',
        text: `In this payday cycle, you’ve recorded ${peso(insights.totalOut)} in outflows across ${insights.entryCount} entr${insights.entryCount === 1 ? 'y' : 'ies'}. Top areas: ${top3}.`,
        basis: 'Actual recorded ledger (current cycle)',
        followUps: ['Any unusual spending?', 'How can I save more next month?']
      };
    }

    // 9. Savings goals & practical next steps
    if (/save|saving|goal|habit|improve|tip|advice|next month|freedom/.test(low)) {
      const goal = state.savingsGoal && state.savingsGoal.target > 0 ? state.savingsGoal : null;
      const goalPct = goal ? Math.min(100, Money.pctShare(Math.max(0, runway.safeToSpend), goal.target)) : 0;
      const goalLine = goal
        ? ` Your "${goal.name}" target is ${peso(goal.target)}—your current free balance covers ${goalPct}%.`
        : ' Setting a small, realistic savings target in Insights is a great first step.';
      const topCat = insights.topCategory;
      const habitTip = topCat
        ? ` Since ${topCat.category} is your largest spending area (${peso(topCat.spent)}), trimming about 10% there next month would free up roughly ${peso(topCat.spent * 0.1)} (estimate).`
        : ` Keeping daily spend under ${peso(runway.dailyAllowance)}/day lets any unspent buffer roll into savings after ${pdShort}.`;
      return {
        pose: goalPct >= 100 ? 'excited' : 'happy',
        expression: goalPct >= 100 ? 'excited' : 'happy',
        text: `Small, steady habits build financial stability.${goalLine}${habitTip}`,
        basis: 'Recorded balances + simple 10% estimate (not investment advice)',
        followUps: ['What bills are coming up?', 'Summarize my financial health.']
      };
    }

    // 10. Default / "Summarize my financial health."
    const statusLine = runway.status === 'shortfall'
      ? `Upcoming bills (${peso(runway.reservedBills)}) currently exceed wallet funds by ${peso(runway.billShortfall)}.`
      : `After setting aside ${peso(runway.reservedBills)} for ${state.b.length} bill${state.b.length === 1 ? '' : 's'}, you have ${peso(runway.safeToSpend)} free (${peso(runway.dailyAllowance)}/day for ${runway.daysLeft} day${runway.daysLeft === 1 ? '' : 's'} until ${pdShort}).`;
    const milestones = computeMilestones(state, todayISO);
    const milestoneNote = milestones.length ? ` Highlight: ${milestones[0].title}.` : '';
    return {
      pose: runway.status === 'shortfall' ? 'concerned' : 'insights',
      expression: runway.status === 'shortfall' ? 'concerned' : 'insights',
      text: `Here’s your real snapshot: ${peso(runway.totalBalance)} across ${state.w.length} wallet${state.w.length === 1 ? '' : 's'}. ${statusLine} This cycle’s recorded cashflow is ${peso(insights.totalIn)} in and ${peso(insights.totalOut)} out.${milestoneNote}`,
      basis: 'Actual recorded wallets, bills & ledger',
      followUps: ['Where did my money go this week?', 'How can I save more next month?']
    };
  }

  return {
    POSES,
    EXPRESSIONS: POSES,
    ASSETS,
    QUICK_PROMPTS,
    renderOllie,
    buildDashboardBrief,
    computeMilestones,
    computeWeeklySpending,
    findUnusualTransactions,
    reply
  };
});
