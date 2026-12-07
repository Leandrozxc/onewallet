'use strict';

/**
 * One Wallet — Ollie Financial Companion & SVG Mascot System
 *
 * 100% private local financial intelligence grounded strictly in real OWDomain / OWMoney state.
 * Never fabricates transactions, balances, or insights; clearly separates recorded facts from estimates.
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
   * 1. OLLIE — ORIGINAL OTTER MASCOT (INLINE SVG VECTOR SYSTEM)
   * Palette harmonizes with One Wallet logo:
   *   Fur: #6E4F3D / #8B6852, Cream muzzle: #F4E8DC, Ink: #0F172A
   *   Brand accents: Emerald #15803D / #22C55E & Amber #D97706 / #F59E0B
   * ============================================================================ */
  const EXPRESSIONS = ['friendly', 'happy', 'thinking', 'caring', 'waving'];

  function renderOllie(expression = 'friendly', { size = 44, dark = false, cls = '' } = {}) {
    const exp = EXPRESSIONS.includes(expression) ? expression : 'friendly';
    const px = Math.max(20, Math.min(160, Number(size) || 44));
    const bgRing = dark ? '#17223B' : '#EAEFF5';
    const ringStroke = dark ? '#23314E' : '#DCE3EC';
    const scarf = exp === 'caring' ? (dark ? '#F59E0B' : '#D97706') : (dark ? '#22C55E' : '#15803D');
    const pin = exp === 'caring' ? (dark ? '#22C55E' : '#15803D') : (dark ? '#F59E0B' : '#D97706');

    let eyes = `
      <circle cx="24.5" cy="27" r="2.2" fill="#0F172A"/>
      <circle cx="39.5" cy="27" r="2.2" fill="#0F172A"/>
      <circle cx="25.2" cy="26.2" r="0.7" fill="#FFFFFF"/>
      <circle cx="40.2" cy="26.2" r="0.7" fill="#FFFFFF"/>`;
    let brows = '';
    let mouth = `<path d="M29 36.2 Q32 39 35 36.2" stroke="#0F172A" stroke-width="1.6" stroke-linecap="round" fill="none"/>`;
    let extras = '';

    if (exp === 'happy') {
      eyes = `
        <path d="M21.8 27.5 Q24.5 24.4 27.2 27.5" stroke="#0F172A" stroke-width="2" stroke-linecap="round" fill="none"/>
        <path d="M36.8 27.5 Q39.5 24.4 42.2 27.5" stroke="#0F172A" stroke-width="2" stroke-linecap="round" fill="none"/>`;
      mouth = `<path d="M28 35.6 Q32 40.2 36 35.6" stroke="#0F172A" stroke-width="1.75" stroke-linecap="round" fill="none"/>`;
      extras = `
        <circle cx="11" cy="14" r="2" fill="${dark ? '#22C55E' : '#15803D'}"/>
        <circle cx="53" cy="15" r="1.7" fill="${dark ? '#F59E0B' : '#D97706'}"/>`;
    } else if (exp === 'thinking') {
      brows = `
        <path d="M21.5 22.8 Q24.5 21.8 27.5 22.8" stroke="#4A3427" stroke-width="1.4" stroke-linecap="round" fill="none"/>
        <path d="M36.5 21.6 Q39.5 20.2 42.5 21.8" stroke="#4A3427" stroke-width="1.4" stroke-linecap="round" fill="none"/>`;
      mouth = `<path d="M29.5 36.8 Q32 36.2 34.8 36.8" stroke="#0F172A" stroke-width="1.6" stroke-linecap="round" fill="none"/>`;
      extras = `
        <circle cx="52" cy="13" r="2.2" fill="${dark ? '#F59E0B' : '#D97706'}"/>
        <circle cx="47.5" cy="17.5" r="1.2" fill="${dark ? '#94A3B8' : '#475569'}"/>`;
    } else if (exp === 'caring') {
      brows = `
        <path d="M21.5 23.2 Q24.5 21.6 27.3 22.4" stroke="#4A3427" stroke-width="1.4" stroke-linecap="round" fill="none"/>
        <path d="M36.7 22.4 Q39.5 21.6 42.5 23.2" stroke="#4A3427" stroke-width="1.4" stroke-linecap="round" fill="none"/>`;
      mouth = `<path d="M29.5 36.8 Q32 38.2 34.5 36.8" stroke="#0F172A" stroke-width="1.5" stroke-linecap="round" fill="none"/>`;
    } else if (exp === 'waving') {
      mouth = `<path d="M28.5 36 Q32 39.4 35.5 36" stroke="#0F172A" stroke-width="1.7" stroke-linecap="round" fill="none"/>`;
      extras = `
        <g transform="translate(47, 36) rotate(-14)">
          <ellipse cx="4" cy="5.5" rx="4.2" ry="5.5" fill="#7D5C48" stroke="#0F172A" stroke-width="1.2"/>
          <circle cx="2.5" cy="3.5" r="0.8" fill="#F4E8DC"/>
          <circle cx="4.5" cy="2.8" r="0.8" fill="#F4E8DC"/>
          <circle cx="6.2" cy="4" r="0.8" fill="#F4E8DC"/>
        </g>`;
    }

    return `<svg width="${px}" height="${px}" viewBox="0 0 64 64" fill="none" class="shrink-0 ${cls}" role="img" aria-label="Ollie the otter (${exp})">
      <circle cx="32" cy="32" r="30.5" fill="${bgRing}" stroke="${ringStroke}" stroke-width="1.5"/>
      <!-- Ears -->
      <circle cx="15.5" cy="21.5" r="5.2" fill="#6E4F3D" stroke="#0F172A" stroke-width="1.4"/>
      <circle cx="15.5" cy="21.5" r="2.4" fill="#E6D2C0"/>
      <circle cx="48.5" cy="21.5" r="5.2" fill="#6E4F3D" stroke="#0F172A" stroke-width="1.4"/>
      <circle cx="48.5" cy="21.5" r="2.4" fill="#E6D2C0"/>
      <!-- Shoulders & Brand Neckerchief -->
      <path d="M16 56 C16 46 22 42 32 42 C42 42 48 46 48 56 Z" fill="#6E4F3D"/>
      <path d="M20 44.5 Q32 51.5 44 44.5 L42 52 Q32 56.5 22 52 Z" fill="${scarf}"/>
      <circle cx="32" cy="49.5" r="2.4" fill="${pin}"/>
      <!-- Head -->
      <ellipse cx="32" cy="29.5" rx="17.5" ry="15.2" fill="#7D5C48" stroke="#0F172A" stroke-width="1.4"/>
      <!-- Soft Cream Muzzle -->
      <ellipse cx="32" cy="34.5" rx="11.2" ry="7.8" fill="#F4E8DC"/>
      <!-- Subtle Whiskers -->
      <path d="M18.5 33.5 L23.5 34.2 M18 36.2 L23.2 35.8 M45.5 33.5 L40.5 34.2 M46 36.2 L40.8 35.8" stroke="#8B6852" stroke-width="1.1" stroke-linecap="round"/>
      ${brows}
      ${eyes}
      <!-- Nose -->
      <path d="M28.8 31.8 C28.8 30.2 35.2 30.2 35.2 31.8 C35.2 33.3 33.2 34.5 32 34.5 C30.8 34.5 28.8 33.3 28.8 31.8 Z" fill="#0F172A"/>
      <ellipse cx="31.2" cy="31.4" rx="1.1" ry="0.5" fill="#475569"/>
      ${mouth}
      ${extras}
    </svg>`;
  }

  /* ============================================================================
   * 2. CONTEXTUAL DASHBOARD INSIGHT & MILESTONE DETECTION (GROUNDED IN REAL DATA)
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

  function buildDashboardBrief(state, todayISO, hour) {
    const firstName = String(state.fullName || 'there').trim().split(/\s+/)[0];
    const greeting = `${getTimeGreeting(hour)}, ${firstName}`;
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
    const goalSaved = goal ? Math.max(0, runway.safeToSpend) : 0;
    const goalPct = goal ? Math.min(100, Money.pctShare(goalSaved, goal.target)) : 0;

    if (!state.w.length) {
      return {
        expression: 'waving',
        greeting,
        headline: 'Ready to set up your first wallet together?',
        detail: 'Add a bank account, e-wallet, or cash balance and I will calculate your daily safe-to-spend runway automatically.',
        prompt: 'How do I get started?',
        tone: 'neutral'
      };
    }

    if (runway.status === 'shortfall') {
      return {
        expression: 'caring',
        greeting,
        headline: `Your upcoming bills are ${peso(runway.billShortfall)} above current wallet balances.`,
        detail: 'No stress—let’s review which bills are due soonest so you can prioritize or plan a partial payment.',
        prompt: 'What bills are coming up?',
        tone: 'caring'
      };
    }

    if (overBudgets.length) {
      const top = overBudgets[0];
      return {
        expression: 'caring',
        greeting,
        headline: `Looks like ${top.category} expenses were a little higher this cycle (${peso(top.spent)} vs. your ${peso(top.budgetCap)} limit).`,
        detail: 'Want to see which purchases contributed the most and how to keep the rest of the cycle comfortable?',
        prompt: `Review my ${top.category} spending`,
        tone: 'caring'
      };
    }

    if (goal && goalPct >= 100) {
      return {
        expression: 'happy',
        greeting,
        headline: `Milestone reached: your free balance covers your ${goal.name} goal (${peso(goal.target)})!`,
        detail: `You have ${peso(runway.safeToSpend)} free after setting aside ${peso(runway.reservedBills)} for upcoming bills.`,
        prompt: 'How can I keep building my savings?',
        tone: 'positive'
      };
    }

    if (runway.status === 'over-daily') {
      return {
        expression: 'caring',
        greeting,
        headline: `Today’s spending (${peso(runway.spentToday)}) is slightly above your ${peso(runway.dailyAllowance)} daily pace.`,
        detail: `You still have ${peso(runway.safeToSpend)} safe to spend across the next ${runway.daysLeft} day${runway.daysLeft === 1 ? '' : 's'}. A quieter tomorrow keeps everything balanced.`,
        prompt: 'Summarize my spending today',
        tone: 'caring'
      };
    }

    if (state.t.length === 0) {
      return {
        expression: 'waving',
        greeting,
        headline: `You have ${peso(runway.dailyAllowance)}/day safe to spend until ${Domain.formatShortDate(runway.paydayISO, todayISO)}.`,
        detail: 'Record an expense or paste a bank SMS alert and I will start spotting patterns for you.',
        prompt: 'How does my daily allowance work?',
        tone: 'neutral'
      };
    }

    return {
      expression: 'happy',
      greeting,
      headline: `You’re on a steady pace with ${peso(runway.remainingToday)} left in today’s ${peso(runway.dailyAllowance)} allowance.`,
      detail: `All ${state.b.length} upcoming bill${state.b.length === 1 ? '' : 's'} (${peso(runway.reservedBills)}) are already set aside before ${Domain.formatShortDate(runway.paydayISO, todayISO)}.`,
      prompt: 'Summarize my finances this cycle',
      tone: 'positive'
    };
  }

  /* ============================================================================
   * 3. CONVERSATIONAL FINANCIAL INTELLIGENCE ENGINE (ZERO HALLUCINATIONS)
   * ============================================================================ */
  const QUICK_PROMPTS = [
    'Summarize my finances',
    'Where is my money going?',
    'What bills are coming up?',
    'Check my budgets',
    'Any unusual spending?',
    'How can I save more?'
  ];

  function reply(rawQuery, state, todayISO) {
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

    // 1. Affordability check ("can I afford 500" / "spend 1200")
    const affordMatch = low.match(/(?:afford|buy|spend|cost)[^\d]{0,16}([\d,]+(?:\.\d{1,2})?)/);
    if (affordMatch) {
      const amt = Number(affordMatch[1].replace(/,/g, ''));
      if (amt > 0 && Number.isFinite(amt)) {
        if (runway.status === 'shortfall') {
          return {
            expression: 'caring',
            text: `Based on your recorded balances, upcoming bills currently exceed available funds by ${peso(runway.billShortfall)}. Holding off on a ${peso(amt)} purchase until bills are covered would protect your essentials.`,
            basis: 'Actual recorded balances & bills'
          };
        }
        const afterFree = Money.fromCents(Money.toCents(runway.safeToSpend) - Money.toCents(amt));
        const newDaily = runway.daysLeft > 0 ? Money.fromCents(Math.max(0, Math.floor(Money.toCents(afterFree) / runway.daysLeft))) : 0;
        if (Money.toCents(amt) <= Money.toCents(runway.remainingToday)) {
          return {
            expression: 'happy',
            text: `Yes—${peso(amt)} fits comfortably within today’s remaining allowance (${peso(runway.remainingToday)}). After that purchase, your estimated daily allowance until ${pdShort} would be around ${peso(newDaily)}/day.`,
            basis: 'Recorded runway + simple estimate'
          };
        }
        if (Money.toCents(amt) <= Money.toCents(runway.safeToSpend)) {
          return {
            expression: 'thinking',
            text: `You have ${peso(runway.safeToSpend)} free after bills, so ${peso(amt)} is doable—though it’s above today’s ${peso(runway.dailyAllowance)} pace. If you go ahead, your estimated allowance for the remaining ${runway.daysLeft} day${runway.daysLeft === 1 ? '' : 's'} adjusts to about ${peso(newDaily)}/day.`,
            basis: 'Recorded runway + pace estimate'
          };
        }
        return {
          expression: 'caring',
          text: `A ${peso(amt)} purchase would dip into the ${peso(runway.reservedBills)} set aside for upcoming bills (you currently have ${peso(runway.safeToSpend)} free). Waiting until after ${pdShort} would keep your bills safely covered.`,
          basis: 'Actual recorded balances & bills'
        };
      }
    }

    // 2. Upcoming bills
    if (/bill|due|rent|wifi|wi-fi|payday|quarantine|utilities/.test(low)) {
      if (!state.b.length) {
        return {
          expression: 'friendly',
          text: `You don’t have any bills set aside right now. Adding recurring obligations like rent, Wi-Fi, or subscriptions helps me keep your ${peso(runway.dailyAllowance)}/day allowance realistic.`,
          basis: 'Recorded bills list (0 items)'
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
        expression: runway.status === 'shortfall' ? 'caring' : 'friendly',
        text: `You have ${state.b.length} bill${state.b.length === 1 ? '' : 's'} totaling ${peso(runway.reservedBills)}: ${list}. ${coverNote}`,
        basis: 'Actual recorded bills & wallet balances'
      };
    }

    // 3. Budgets & specific category inquiry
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
            expression: 'friendly',
            text: `You haven’t recorded any ${matchedCat} expenses yet in this payday cycle.`,
            basis: 'Actual recorded ledger'
          };
        }
        const topList = catTxs.map(t => `${t.s} (${peso(Math.abs(t.a))})`).join(', ');
        const limitNote = catRow && catRow.budgetCap > 0
          ? (catRow.budgetPct > 100
              ? ` That’s a little above your ${peso(catRow.budgetCap)} limit (${catRow.budgetPct}%).`
              : ` You’re at ${catRow.budgetPct}% of your ${peso(catRow.budgetCap)} limit.`)
          : '';
        return {
          expression: catRow && catRow.budgetPct > 100 ? 'caring' : 'friendly',
          text: `Recorded ${matchedCat} spending this cycle is ${peso(catRow ? catRow.spent : 0)}.${limitNote}${topList ? ` Largest entries: ${topList}.` : ''}`,
          basis: 'Actual recorded ledger & your limits'
        };
      }

      const withLimits = insights.categories.filter(c => c.budgetCap > 0);
      if (!withLimits.length) {
        return {
          expression: 'thinking',
          text: 'You haven’t set any category limits yet. You can add limits under Insights → Category limits, and I’ll gently flag when any category starts creeping up.',
          basis: 'Your workspace budget settings'
        };
      }
      const over = withLimits.filter(c => c.budgetPct > 100);
      if (over.length) {
        const summary = over.map(c => `${c.category} (${peso(c.spent)} vs. ${peso(c.budgetCap)})`).join(', ');
        return {
          expression: 'caring',
          text: `Looks like spending ran a little higher than your limit in ${summary}. Ask me about a specific category if you’d like to see which purchases contributed the most.`,
          basis: 'Actual cycle spending vs. your limits'
        };
      }
      const closest = [...withLimits].sort((a, b) => b.budgetPct - a.budgetPct)[0];
      return {
        expression: 'happy',
        text: `Every tracked category is currently within your limits. ${closest.category} is the closest at ${closest.budgetPct}% (${peso(closest.spent)} of ${peso(closest.budgetCap)}).`,
        basis: 'Actual cycle spending vs. your limits'
      };
    }

    // 4. Unusual spending / anomalies
    if (/unusual|spike|anomal|weird|big|largest|highest/.test(low)) {
      const outliers = findUnusualTransactions(state.t);
      if (!outliers.length) {
        return {
          expression: 'friendly',
          text: state.t.length < 3
            ? 'I need at least 3 recorded expenses before I can spot unusual spending changes accurately.'
            : 'Your recorded expenses look fairly consistent—no sudden single-purchase spikes stood out against your usual average.',
          basis: 'Statistical check on recorded expenses'
        };
      }
      const desc = outliers.map(t => `${t.s} (${peso(Math.abs(t.a))} in ${t.c})`).join(' and ');
      return {
        expression: 'thinking',
        text: `Compared with your usual expense size, ${desc} stood out as noticeably larger than average. If those were planned, you’re all set—otherwise it’s a helpful spot to review.`,
        basis: 'Actual recorded expenses vs. your average'
      };
    }

    // 5. Spending patterns / where is money going
    if (/where|pattern|categor|spend|going|breakdown|top/.test(low)) {
      if (!insights.categories.length) {
        return {
          expression: 'friendly',
          text: 'No expenses are recorded for this cycle yet. Once you add or import a few entries, I’ll break down your top categories here.',
          basis: 'Actual recorded ledger (0 outflows)'
        };
      }
      const top3 = insights.categories
        .slice(0, 3)
        .map(c => `${c.category} (${peso(c.spent)}, ${c.sharePct}%)`)
        .join(', ');
      return {
        expression: 'thinking',
        text: `In this payday cycle, you’ve recorded ${peso(insights.totalOut)} in outflows across ${insights.entryCount} entr${insights.entryCount === 1 ? 'y' : 'ies'}. Top areas: ${top3}.`,
        basis: 'Actual recorded ledger (current cycle)'
      };
    }

    // 6. Savings goals & practical next steps
    if (/save|saving|goal|habit|improve|tip|advice|freedom/.test(low)) {
      const goal = state.savingsGoal && state.savingsGoal.target > 0 ? state.savingsGoal : null;
      const goalLine = goal
        ? ` Your "${goal.name}" goal target is ${peso(goal.target)}—your current free balance covers ${Math.min(100, Money.pctShare(Math.max(0, runway.safeToSpend), goal.target))}%.`
        : ' Setting a small, concrete savings target in Insights is a great first step.';
      const topCat = insights.topCategory;
      const habitTip = topCat
        ? ` Since ${topCat.category} is your largest spending area (${peso(topCat.spent)}), trimming even 10% there next cycle would free up roughly ${peso(topCat.spent * 0.1)} (estimate).`
        : ` Keeping your daily spend under ${peso(runway.dailyAllowance)}/day leaves any unspent buffer ready to roll into savings on ${pdShort}.`;
      return {
        expression: 'happy',
        text: `Small, steady habits build financial stability.${goalLine}${habitTip}`,
        basis: 'Recorded balances + simple 10% estimate (not investment advice)'
      };
    }

    // 7. Default: Full grounded financial summary
    const statusLine = runway.status === 'shortfall'
      ? `Upcoming bills (${peso(runway.reservedBills)}) currently exceed wallet funds by ${peso(runway.billShortfall)}.`
      : `After setting aside ${peso(runway.reservedBills)} for ${state.b.length} bill${state.b.length === 1 ? '' : 's'}, you have ${peso(runway.safeToSpend)} free (${peso(runway.dailyAllowance)}/day for ${runway.daysLeft} day${runway.daysLeft === 1 ? '' : 's'} until ${pdShort}).`;
    return {
      expression: runway.status === 'shortfall' ? 'caring' : 'friendly',
      text: `Here’s your real snapshot: ${peso(runway.totalBalance)} across ${state.w.length} wallet${state.w.length === 1 ? '' : 's'}. ${statusLine} This cycle’s recorded cashflow is ${peso(insights.totalIn)} in and ${peso(insights.totalOut)} out.`,
      basis: 'Actual recorded wallets, bills & ledger'
    };
  }

  return {
    EXPRESSIONS,
    QUICK_PROMPTS,
    renderOllie,
    buildDashboardBrief,
    findUnusualTransactions,
    reply
  };
});
