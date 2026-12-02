(function () {
  'use strict';

  const SEED = 5;
  const KEEP = 0.912;

  const COHORT_SCHEDULES = {
    B: [
      [2, 45], [3, 45], [4, 45], [5, 45],
      [6, 45], [7, 45], [8, 45], [9, 10]
    ],
    Bp: [
      [2, 45], [3, 45], [4, 45], [5, 45],
      [6, 45], [7, 45], [8, 45], [9, 10],
      [10, 45], [11, 45], [12, 40]
    ],
    A: [
      [2, 45], [3, 45], [4, 45], [5, 45], [6, 45],
      [7, 85], [8, 85], [9, 85], [10, 85], [11, 85], [12, 90]
    ]
  };

  // Direct-hire W-2 nurses onboarded by week 0..25 (24 signed by Wk 8; all 24 onboarded by Wk 10)
  const RN_ONBOARDED = [
    0, 2, 4, 7, 10, 13, 16, 19, 22, 23, 24,
    24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24
  ];

  const SCENARIOS = {
    B: {
      key: 'B',
      pillLabel: 'Base ($13.3M)',
      shortName: 'Model-First Base',
      shortPaceLabel: 'model-first',
      totalBudget: 13.3,
      totalHires: 325,
      peakActive: 301,
      peakPayroll: 325,
      lane2Max: 340,
      lane2Mid: 170,
      postMins: [1.8, 10.1, 13.6],
      postGateRate: 39.80,
      paceFromWk7: 'From Wk 7: Model-first pace (2.2× faster)',
      finishNote: 'Hits 1.00M in Wk 24 (Day 120) · 1.06M by Wk 25'
    },
    Bp: {
      key: 'Bp',
      pillLabel: 'Pessimistic ($17.2M)',
      shortName: 'Pessimistic Plan',
      shortPaceLabel: 'partial model',
      totalBudget: 17.2,
      totalHires: 455,
      peakActive: 420,
      peakPayroll: 444,
      lane2Max: 460,
      lane2Mid: 230,
      postMins: [2.4, 15.0, 18.5],
      postGateRate: 29.25,
      paceFromWk7: 'From Wk 7: Partial model pace (1.6× faster)',
      finishNote: '0.99M at Wk 25 · Hits 1.00M on Day 126'
    },
    A: {
      key: 'A',
      pillLabel: 'All-Human ($25.2M)',
      shortName: 'All-Human Plan',
      shortPaceLabel: 'all-human',
      totalBudget: 25.2,
      totalHires: 740,
      peakActive: 680,
      peakPayroll: 704,
      lane2Max: 720,
      lane2Mid: 360,
      postMins: [6.6, 22.0, 27.5],
      postGateRate: 17.78,
      paceFromWk7: 'From Wk 7: Stays all-human pace',
      finishNote: '0.92M at Wk 25 · Hits 1.00M near Day 131'
    }
  };

  const MILESTONES = [
    { wk: 0, label: 'Wk 0 · Lock Rules', shortTag: 'Lock Rules' },
    { wk: 2, label: 'Wk 2 · Start Pilot', shortTag: 'Start Pilot' },
    { wk: 6, label: 'Wk 6 · Pilot Decision', shortTag: 'Pilot Decision' },
    { wk: 8, label: 'Wk 8 · Nurse Check', shortTag: 'Nurse Check' },
    { wk: 10, label: 'Wk 10 · Hiring Done', shortTag: 'Hiring Done' },
    { wk: 12, label: 'Wk 12 · Full Speed', shortTag: 'Full Speed' },
    { wk: 24, label: 'Wk 24 · Hits 1M', shortTag: 'Hits 1M' },
    { wk: 25, label: 'Wk 25 · Final Eval', shortTag: 'Final Eval' }
  ];

  const GATE_COLUMNS = [
    {
      id: 'col-wk0',
      header: 'Wk 0 · Lock Rules',
      jumpWk: 0,
      doneAt: 0,
      items: [
        {
          id: 'phi',
          wkTag: 'Wk 0',
          resolveWk: 0,
          pilotTest: false,
          title: 'PHI & vendor BAAs',
          metric: 'Unlocks external models'
        },
        {
          id: 'unit-def',
          wkTag: 'Wk 0',
          resolveWk: 0,
          pilotTest: false,
          title: 'Item size: dialogue vs turn',
          metric: '134 vs 15 reviewers'
        },
        {
          id: 'gold-bars',
          wkTag: 'Wk 0',
          resolveWk: 0,
          pilotTest: false,
          title: 'Gold set & error bars',
          metric: '≤5% text · ≤1% safety'
        }
      ]
    },
    {
      id: 'col-wk2',
      header: 'Wk 2 · Tool & Hire',
      jumpWk: 2,
      doneAt: 2,
      items: [
        {
          id: 'rn-vs-md',
          wkTag: 'Wk 1',
          resolveWk: 1,
          pilotTest: false,
          title: 'Nurses vs MDs',
          metric: 'Saves $2.2M'
        },
        {
          id: 'partner-freeze',
          wkTag: 'Wk 2',
          resolveWk: 2,
          pilotTest: false,
          title: 'Partner 1.5× rate & tool',
          metric: '$45/hr · freeze sheets'
        }
      ]
    },
    {
      id: 'col-wk6',
      header: 'Wk 6 · Pilot Proves It',
      jumpWk: 6,
      doneAt: 6,
      pilotStage: true,
      items: [
        {
          id: 'text-autopass',
          wkTag: 'Wk 6',
          resolveWk: 6,
          pilotTest: true,
          title: 'Text auto-pass',
          metric: '60% skip to QA'
        },
        {
          id: 'audio-r4',
          wkTag: 'Wk 6',
          resolveWk: 6,
          pilotTest: true,
          title: 'Audio diff listening',
          metric: '20% of call · R=4'
        },
        {
          id: 'yield-speed',
          wkTag: 'Wk 6',
          resolveWk: 6,
          pilotTest: true,
          title: 'First-pass yield',
          metric: '90 / 85 / 80%'
        },
        {
          id: 'clin-screen',
          wkTag: 'Wk 6',
          resolveWk: 6,
          pilotTest: true,
          title: 'Clinical screen miss',
          metric: '<1% on 100% RN pilot'
        }
      ]
    },
    {
      id: 'col-wk8-25',
      header: 'Wk 8–25 · Scale & Eval',
      jumpWk: 8,
      doneAt: 25,
      items: [
        {
          id: 'rn-tripwire',
          wkTag: 'Wk 8',
          resolveWk: 8,
          pilotTest: false,
          title: 'Nurse hiring check',
          metric: '≥24 RNs by Wk 8'
        },
        {
          id: 'eval-proof',
          wkTag: 'Wk 25',
          resolveWk: 25,
          pilotTest: false,
          title: 'Before/after model eval',
          metric: 'Checks model lift'
        }
      ]
    }
  ];

  const ALL_ASSUMPTIONS = GATE_COLUMNS.reduce((acc, col) => acc.concat(col.items), []);

  function buildAllSeries() {
    const out = {};
    Object.keys(SCENARIOS).forEach((scenKey) => {
      const meta = SCENARIOS[scenKey];
      const cohorts = COHORT_SCHEDULES[scenKey];
      const rows = [];
      let cumAccepted = 0;

      const rawWeights = [0.24];
      rows.push({
        w: 0,
        day: 0,
        newHires: 0,
        cumHires: 0,
        trainCount: 0,
        halfCount: 0,
        fullCount: SEED,
        active: SEED,
        eff: SEED,
        rns: RN_ONBOARDED[0],
        rate: 17.78,
        dailyAccepted: 0,
        wkAccepted: 0,
        cumAccepted: 0,
        cumSpend: 0
      });

      let cumHires = 0;
      for (let wkIndex = 0; wkIndex <= 24; wkIndex++) {
        const w = wkIndex + 1;
        let trainRaw = 0;
        let halfRaw = 0;
        let fullRaw = 0;
        let newHires = 0;

        for (let i = 0; i < cohorts.length; i++) {
          const startIdx = cohorts[i][0];
          const n = cohorts[i][1];
          if (wkIndex === startIdx) newHires += n;
          const age = wkIndex - startIdx;
          if (age === 0) trainRaw += n * KEEP;
          else if (age === 1 || age === 2) halfRaw += n * KEEP;
          else if (age >= 3) fullRaw += n * KEEP;
        }

        cumHires += newHires;
        const gradFull = SEED + fullRaw;
        const active = gradFull + halfRaw + trainRaw;
        const eff = gradFull + 0.5 * halfRaw;
        const isPostGate = wkIndex >= 6;
        const rate = isPostGate ? meta.postGateRate : 17.78;
        const dailyAccepted = eff * rate;
        const wkAccepted = dailyAccepted * 5;
        cumAccepted += wkAccepted;

        const rns = RN_ONBOARDED[w];
        const laborWk = (active * 5 * 412 + rns * 5 * 681.6) / 1e6;
        const pilotWk = (scenKey !== 'A' && w >= 3 && w <= 6) ? 0.025 : 0;
        const fixedWk = scenKey === 'A' ? 0.045 : 0.072;
        const apiWk = isPostGate && scenKey !== 'A' ? (wkAccepted / 1e6) * 0.10 : 0.001;
        rawWeights.push(laborWk + pilotWk + fixedWk + apiWk);

        rows.push({
          w,
          day: w * 5,
          newHires,
          cumHires,
          trainCount: trainRaw,
          halfCount: halfRaw,
          fullCount: gradFull,
          active,
          eff,
          rns,
          rate,
          dailyAccepted,
          wkAccepted,
          cumAccepted,
          cumSpend: 0
        });
      }

      const totalWeight = rawWeights.reduce((acc, val) => acc + val, 0);
      let runningWeight = 0;
      for (let w = 0; w <= 25; w++) {
        runningWeight += rawWeights[w];
        rows[w].cumSpend = (runningWeight / totalWeight) * meta.totalBudget;
      }

      out[scenKey] = rows;
    });
    return out;
  }

  const SERIES = buildAllSeries();

  function fmtCompactItems(val) {
    if (val >= 999500) return `${(val / 1e6).toFixed(2)}M`;
    if (val >= 1000) return `${(val / 1e3).toFixed(1)}K`;
    return `${Math.round(val)}`;
  }

  function fmtRoundedMetric(val) {
    if (val >= 1000) return (Math.round(val / 10) * 10).toLocaleString('en-US');
    return Math.round(val).toLocaleString('en-US');
  }

  function getWeekPhaseTag(w, scenKey) {
    const ms = MILESTONES.find((m) => m.wk === w);
    if (ms) {
      if (w === 24 && scenKey !== 'B') return 'Final Sprint';
      return ms.shortTag;
    }
    if (w === 1) return 'Tool Wiring';
    if (w >= 3 && w <= 5) return 'Pilot Running';
    if (w === 7) return 'New Pace Starts';
    if (w >= 9 && w <= 11) return 'Team Graduating';
    return 'Steady Pace';
  }

  function buildWeekSnapshotCopy(w, scenKey, row) {
    if (w === 0) {
      return {
        title: 'Week 0 · Lock Rules & Gold Set',
        s1: 'No items ship yet while we lock rules, privacy contracts, and gold tests.',
        s2: 'Nurse recruiting starts today so 24 nurses are onboard by Week 10.'
      };
    }
    if (w === 1) {
      return {
        title: 'Week 1 · Wire Single Labeling Tool',
        s1: 'Engineers wire one labeling tool while five veteran reviewers label manually.',
        s2: 'Using nurses instead of doctors for routine clinical triage saves $2.2M.'
      };
    }
    if (w === 2) {
      return {
        title: 'Week 2 · Freeze Sheets & Start Pilot',
        s1: 'Spreadsheets lock read-only and our 4-week side-by-side model pilot begins.',
        s2: 'Partner hiring launches at 45 people weekly toward a 180-person minimum floor.'
      };
    }
    if (w >= 3 && w <= 5) {
      return {
        title: `Week ${w} · Pilot Running & Classes Training`,
        s1: 'Each weekly 45-person wave trains in Week 1, then works at half speed.',
        s2: 'Production stays at cautious all-human speed until Week 6 pilot proof arrives.'
      };
    }
    if (w === 6) {
      return {
        title: 'Week 6 · Pilot Decision Gate',
        s1: 'Pilot scores against locked gold tests decide whether models safely speed up work.',
        s2: scenKey === 'B'
          ? 'Models pass gold checks, moving the team to 2.2× faster output in Week 7.'
          : scenKey === 'Bp'
            ? 'Noisier calls limit model help, moving the team to 1.6× faster output in Week 7.'
            : 'Models miss quality targets, so we stay all-human and surge hiring.'
      };
    }
    if (w === 7) {
      return {
        title: 'Week 7 · Post-Pilot Pace Begins',
        s1: scenKey === 'B'
          ? 'Daily output per reviewer more than doubles as clear items skip manual work.'
          : scenKey === 'Bp'
            ? 'Daily output rises 1.6× while steady 45-person hiring waves keep building.'
            : 'All-human pace continues while our first 85-person surge class starts training.',
        s2: 'Five percent disguised gold items and blind fresh relabels audit every queue.'
      };
    }
    if (w === 8) {
      return {
        title: 'Week 8 · Nurse Hiring Check',
        s1: 'We verify all 24 nurse offers are signed to protect clinical safety.',
        s2: 'If nurse hiring ever lags, clinical calls pause rather than skip nurse review.'
      };
    }
    if (w >= 9 && w <= 11) {
      return {
        title: `Week ${w} · Final Classes Graduate`,
        s1: scenKey === 'B'
          ? 'Partner hiring finishes at 325 total hires while all 24 nurses are onboard.'
          : scenKey === 'Bp'
            ? 'Weekly 45-person hiring continues toward 455 hires to offset slower model help.'
            : 'Partner surge waves of 85 hires weekly build toward 680 active reviewers.',
        s2: 'Cross-trained reviewers absorb new task types within one week using 50-item checks.'
      };
    }
    if (w === 12) {
      return {
        title: 'Week 12 · Peak Full-Speed Pace',
        s1: 'Nearly every hired reviewer reaches full speed and steady daily output.',
        s2: 'Weekly segment checks flag any task falling more than 5% behind plan.'
      };
    }
    if (w >= 13 && w <= 23) {
      return {
        title: `Week ${w} · Steady Full-Speed Production`,
        s1: `Everyone works at full speed, shipping ~${fmtRoundedMetric(row.dailyAccepted)} accepted items per day.`,
        s2: 'Regular gold-set refreshes stop veteran reviewers from memorizing test items.'
      };
    }
    if (w === 24) {
      return {
        title: scenKey === 'B' ? 'Week 24 · Crosses 1.00M Early' : 'Week 24 · Final Push to 1.00M',
        s1: scenKey === 'B'
          ? 'The Base Plan crosses 1,000,000 accepted items five working days ahead of schedule.'
          : scenKey === 'Bp'
            ? 'Total output reaches 931K items, under six working days from 1,000,000.'
            : 'Total output reaches 860K items, tracking to cross 1,000,000 near Day 131.',
        s2: 'Flexible partner contracts expire at completion with no layoffs.'
      };
    }
    return {
      title: 'Week 25 · Closeout & Model Proof',
      s1: scenKey === 'B'
        ? 'Month 6 finishes at 1.06M accepted items for $13.3M ($11.9M under all-human).'
        : scenKey === 'Bp'
          ? 'Month 6 finishes at 0.99M accepted items for $17.2M, reaching 1.00M on Day 126.'
          : 'Month 6 finishes at 0.92M accepted items for $25.2M without model help.',
      s2: 'Before-and-after held-out evals test whether the 1M labels improved the model.'
    };
  }

  function renderChronologyTab() {
    const root = document.getElementById('view-chronology');
    if (!root) return;

    let activeScen = 'B';
    let activeWeek = 6;
    let playTimer = null;

    root.innerHTML = `
      <!-- =========================================================
           1. TOP CONTROL DECK & PLAIN-ENGLISH TELEMETRY STRIP
      ========================================================== -->
      <div class="glass-panel p-4 sm:p-6 space-y-4">
        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div class="space-y-1 max-w-2xl">
            <h2 class="text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="text-[var(--primary)] shrink-0" aria-hidden="true">
                <circle cx="12" cy="12" r="9"></circle>
                <polyline points="12 7 12 12 15.5 14"></polyline>
              </svg>
              <span>Week-by-Week Build Plan (Week 0 to Week 25)</span>
            </h2>
            <p class="text-xs sm:text-sm text-[var(--muted-foreground)]">
              Drag the timeline to inspect hiring, daily output, and pilot gates by week.
            </p>
          </div>

          <!-- Scenario Switcher Pills -->
          <div class="flex flex-wrap gap-1.5 shrink-0" role="group" aria-label="Select budget plan">
            ${Object.values(SCENARIOS).map((sc) => `
              <button type="button" data-chrono-scen="${sc.key}" class="chrono-scen-pill smooth-ctrl px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer min-h-[38px] num-tabular">
                ${sc.pillLabel}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Scrubber Controls + Milestone Jump Chips -->
        <div class="glass-subtle p-3.5 sm:p-4 space-y-3">
          <div class="flex flex-wrap items-center gap-2.5">
            <button id="chrono-play-btn" type="button" class="smooth-ctrl inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer min-h-[38px]" style="background: var(--primary); color: var(--primary-foreground); border-color: var(--primary);">
              <svg id="chrono-icon-play" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polygon points="6 4 20 12 6 20 6 4"></polygon>
              </svg>
              <svg id="chrono-icon-pause" class="hidden" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <line x1="8" y1="5" x2="8" y2="19"></line>
                <line x1="16" y1="5" x2="16" y2="19"></line>
              </svg>
              <span id="chrono-play-label">Play</span>
            </button>

            <div class="inline-flex items-center gap-1">
              <button id="chrono-prev-btn" type="button" class="smooth-ctrl inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold border border-[var(--border-hairline)] bg-[var(--glass-surface)] text-[var(--foreground)] hover:border-[var(--primary)] cursor-pointer min-h-[38px]" aria-label="Previous week">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polyline points="15 18 9 12 15 6"></polyline>
                </svg>
                <span>Prev</span>
              </button>
              <button id="chrono-next-btn" type="button" class="smooth-ctrl inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold border border-[var(--border-hairline)] bg-[var(--glass-surface)] text-[var(--foreground)] hover:border-[var(--primary)] cursor-pointer min-h-[38px]" aria-label="Next week">
                <span>Next</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              </button>
            </div>

            <div class="flex-1 min-w-[180px] flex items-center gap-3">
              <label for="chrono-week-slider" class="sr-only">Timeline Week (0 to 25)</label>
              <input id="chrono-week-slider" type="range" min="0" max="25" step="1" value="6" class="glass-slider" />
              <span id="chrono-slider-readout" class="mono-num text-xs font-bold text-[var(--primary)] shrink-0">Wk 6 / 25</span>
            </div>
          </div>

          <!-- Clickable Milestone Chips -->
          <div class="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--border-hairline)]">
            ${MILESTONES.map((m) => `
              <button type="button" data-chrono-ms="${m.wk}" class="chrono-ms-chip smooth-ctrl px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer num-tabular">
                ${m.label}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- 5-Cell Plain-English Executive Summary Strip -->
        <div class="glass-subtle grid grid-cols-2 lg:grid-cols-12 text-xs overflow-hidden">
          <!-- Cell 1: Current Week & Pace -->
          <div class="col-span-2 lg:col-span-3 p-3.5 space-y-1 min-w-0">
            <div class="text-[var(--muted-foreground)] font-medium">Current Week &amp; Pace</div>
            <div id="ctel-week" class="text-base sm:text-lg font-extrabold num-tabular text-[var(--primary)] leading-snug">Wk 6 (Day 30) · Pilot Decision</div>
            <div id="ctel-eq" class="text-[var(--muted-foreground)] leading-snug">Before Wk 6: All-human pace → From Wk 7: Model-first pace (2.2× faster)</div>
          </div>

          <!-- Cell 2: Team on Payroll -->
          <div class="col-span-2 lg:col-span-3 p-3.5 space-y-1 min-w-0 border-t lg:border-t-0 lg:border-l border-[var(--border-hairline)]">
            <div id="ctel-hc" class="text-base sm:text-lg font-extrabold num-tabular text-[var(--foreground)] leading-snug">Team on Payroll: 185</div>
            <div id="ctel-stages" class="text-[var(--muted-foreground)] leading-snug num-tabular">41 in Week-1 training · 82 at half speed · 46 at full speed · +16 nurses</div>
          </div>

          <!-- Cell 3: Output This Week -->
          <div class="col-span-1 lg:col-span-2 p-3.5 space-y-1 min-w-0 border-t lg:border-t-0 lg:border-l border-[var(--border-hairline)]">
            <div class="text-[var(--muted-foreground)] font-medium">Output This Week</div>
            <div id="ctel-weekly" class="text-base sm:text-lg font-extrabold mono-num text-[var(--foreground)] leading-snug">7,740 accepted</div>
            <div id="ctel-daily" class="mono-num text-[var(--muted-foreground)]">~1,550 / day</div>
          </div>

          <!-- Cell 4: Total Accepted -->
          <div class="col-span-1 lg:col-span-2 p-3.5 space-y-1.5 min-w-0 border-t border-l lg:border-t-0 border-[var(--border-hairline)]">
            <div class="flex items-center justify-between gap-1">
              <span class="text-[var(--muted-foreground)] font-medium">Total Accepted</span>
              <span id="ctel-pct" class="mono-num font-bold text-[var(--success)]">1.5%</span>
            </div>
            <div id="ctel-cum" class="text-base sm:text-lg font-extrabold mono-num text-[var(--success)] leading-snug">15.4K of 1.00M</div>
            <div class="h-2 rounded-full overflow-hidden" style="background: var(--border-hairline);">
              <div id="ctel-cum-bar" class="h-full rounded-full bar-fill" style="transform: scaleX(0.015); background: var(--success);"></div>
            </div>
          </div>

          <!-- Cell 5: Spent So Far -->
          <div class="col-span-2 lg:col-span-2 p-3.5 space-y-1.5 min-w-0 border-t lg:border-t-0 lg:border-l border-[var(--border-hairline)]">
            <div class="flex items-center justify-between gap-1">
              <span class="text-[var(--muted-foreground)] font-medium">Spent So Far</span>
              <span id="ctel-spend-pct" class="mono-num font-semibold text-[var(--primary)]">11%</span>
            </div>
            <div id="ctel-spend" class="text-base sm:text-lg font-extrabold mono-num text-[var(--foreground)] leading-snug">$1.5M of $13.3M</div>
            <div class="h-2 rounded-full overflow-hidden" style="background: var(--border-hairline);">
              <div id="ctel-spend-bar" class="h-full rounded-full bar-fill" style="transform: scaleX(0.11); background: var(--primary);"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- =========================================================
           2. SYNCHRONIZED 3-LANE SVG TIMELINE (viewBox="0 0 920 420")
      ========================================================== -->
      <div class="glass-panel p-4 sm:p-6 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-base font-bold text-[var(--foreground)]">Synchronized 3-Lane Timeline</h3>
            <p class="text-xs text-[var(--muted-foreground)]">Click or drag anywhere on the chart to jump to any week.</p>
          </div>
          <span id="chrono-finish-badge" class="text-xs font-semibold mono-num text-[var(--primary)]"></span>
        </div>

        <div class="glass-subtle p-2 sm:p-3">
          <svg id="chrono-svg" viewBox="0 0 920 420" class="w-full h-auto block select-none cursor-pointer touch-none" role="img" aria-label="Synchronized 3-lane timeline showing accepted items, team ramp, and schedule from Week 0 to Week 25"></svg>
        </div>
      </div>

      <!-- =========================================================
           3. BOTTOM VISUAL SNAPSHOT + 4-STAGE GATE DIAGRAM
      ========================================================== -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <!-- Left (5 cols): Visual Week Snapshot Figure -->
        <div class="lg:col-span-5 glass-panel p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div class="space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <h3 id="chrono-story-title" class="text-base font-bold text-[var(--foreground)]">Week 6 · Pilot Decision Gate</h3>
              <span id="chrono-story-chip" class="px-2.5 py-0.5 rounded-full text-xs font-bold mono-num shrink-0" style="background: var(--primary-soft); color: var(--primary);">Day 30</span>
            </div>
            <p id="chrono-story-copy" class="text-xs text-[var(--muted-foreground)] leading-relaxed"></p>
          </div>

          <div class="glass-subtle p-2.5 sm:p-3">
            <svg id="chrono-snapshot-svg" viewBox="0 0 440 268" class="w-full h-auto block select-none" role="img" aria-label="Team ramp bar and minutes per item comparison for the selected week"></svg>
          </div>
        </div>

        <!-- Right (7 cols): Visual "Assumptions -> Measured Facts" 4-Column Gate Map -->
        <div class="lg:col-span-7 glass-panel p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div class="space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="text-base font-bold text-[var(--foreground)]">Assumptions → Measured Facts</h3>
                <p class="text-xs text-[var(--muted-foreground)]">Click any chip to jump straight to the week it is proven.</p>
              </div>
              <span id="chrono-proven-badge" class="glass-pill rounded-full px-3 py-1 text-xs font-bold mono-num text-[var(--foreground)]"></span>
            </div>

            <!-- 11-Segment Visual Progress Bar + State Key -->
            <div class="space-y-1.5">
              <div id="chrono-seg-bar" class="grid gap-1 h-2.5" style="grid-template-columns: repeat(11, minmax(0, 1fr));" aria-hidden="true"></div>
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted-foreground)]">
                <div class="flex flex-wrap items-center gap-3">
                  <span class="inline-flex items-center gap-1.5">
                    <span class="w-2.5 h-2.5 rounded-sm inline-block border" style="background: var(--glass-subtle); border-color: var(--border-hairline);"></span>
                    <span>Assumed</span>
                  </span>
                  <span class="inline-flex items-center gap-1.5">
                    <span class="w-2.5 h-2.5 rounded-sm inline-block" style="background: var(--warning);"></span>
                    <span>In Pilot</span>
                  </span>
                  <span class="inline-flex items-center gap-1.5">
                    <span class="w-2.5 h-2.5 rounded-sm inline-block" style="background: var(--success);"></span>
                    <span>Locked</span>
                  </span>
                </div>
                <span id="chrono-gate-sub" class="mono-num font-semibold text-[var(--muted-foreground)]"></span>
              </div>
            </div>
          </div>

          <!-- Desktop 4-Stage Connected Header SVG -->
          <svg id="chrono-gate-flow-svg" viewBox="0 0 760 44" class="hidden lg:block w-full h-auto select-none cursor-pointer" role="img" aria-label="Four milestone stages from Week 0 to Week 25 connected by arrows"></svg>

          <!-- 4 Milestone Columns of Compact 2-Line Clickable Chips -->
          <div id="chrono-gate-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs"></div>
        </div>
      </div>

      <!-- =========================================================
           4. WHAT THE 4-WEEK PILOT TRACKS (WEEKS 2-6)
      ========================================================== -->
      <div class="glass-panel p-5 sm:p-6 space-y-4">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div class="space-y-1 max-w-2xl">
            <h3 class="text-base font-bold text-[var(--foreground)]">What the 4-Week Pilot Tracks (Weeks 2–6)</h3>
            <p class="text-xs text-[var(--muted-foreground)]">
              Real noisy calls run both ways (model-first vs all-human control). Each segment passes or falls back independently at Week 6.
            </p>
          </div>
          <div class="flex flex-wrap gap-1.5 shrink-0" role="group" aria-label="Filter pilot metrics by segment">
            <button type="button" data-pilot-filter="all" class="pilot-filter-btn smooth-ctrl px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer">All (6)</button>
            <button type="button" data-pilot-filter="text" class="pilot-filter-btn smooth-ctrl px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer">Text</button>
            <button type="button" data-pilot-filter="audio" class="pilot-filter-btn smooth-ctrl px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer">Audio</button>
            <button type="button" data-pilot-filter="clinical" class="pilot-filter-btn smooth-ctrl px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer">Clinical</button>
          </div>
        </div>

        <div id="pilot-metrics-ledger" class="divide-y divide-[var(--border-hairline)]"></div>

        <div class="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted-foreground)]">
          <span>Sample rule: include real noisy calls (TV, driving) and degraded speech from ill patients, not only clean simulated calls.</span>
          <span class="font-semibold text-[var(--foreground)]">Dual-Run Control · 100% RN Clinical Review</span>
        </div>
      </div>
    `;

    const svg = document.getElementById('chrono-svg');
    const snapshotSvg = document.getElementById('chrono-snapshot-svg');
    const gateFlowSvg = document.getElementById('chrono-gate-flow-svg');
    const gateGrid = document.getElementById('chrono-gate-grid');
    const segBar = document.getElementById('chrono-seg-bar');
    const slider = document.getElementById('chrono-week-slider');
    const sliderReadout = document.getElementById('chrono-slider-readout');
    const playBtn = document.getElementById('chrono-play-btn');
    const playLabel = document.getElementById('chrono-play-label');
    const iconPlay = document.getElementById('chrono-icon-play');
    const iconPause = document.getElementById('chrono-icon-pause');
    const prevBtn = document.getElementById('chrono-prev-btn');
    const nextBtn = document.getElementById('chrono-next-btn');

    function setPlaying(playing) {
      if (playTimer) {
        clearInterval(playTimer);
        playTimer = null;
      }
      if (playing) {
        if (activeWeek >= 25) {
          activeWeek = 0;
          renderState();
        }
        playTimer = setInterval(() => {
          if (activeWeek < 25) {
            activeWeek += 1;
            renderState();
          } else {
            setPlaying(false);
          }
        }, 600);
      }
      const isRunning = Boolean(playTimer);
      playLabel.textContent = isRunning ? 'Pause' : 'Play';
      iconPlay.classList.toggle('hidden', isRunning);
      iconPause.classList.toggle('hidden', !isRunning);
    }

    function xOfWeek(w) {
      return 178 + (w / 25) * 608;
    }

    function yOfBurn(val) {
      // 0 -> 146, 1.10M -> 50
      const clamped = Math.max(0, Math.min(1100000, val));
      return 146 - (clamped / 1100000) * 96;
    }

    function yOfHC(val, maxHC) {
      // 0 -> 274, maxHC -> 180
      const clamped = Math.max(0, Math.min(maxHC, val));
      return 274 - (clamped / maxHC) * 94;
    }

    function buildLinePath(rows, getY) {
      return rows.map((r, idx) => `${idx === 0 ? 'M' : 'L'} ${xOfWeek(r.w).toFixed(1)} ${getY(r).toFixed(1)}`).join(' ');
    }

    function buildAreaPath(rows, getTopY, getBotY) {
      const forward = rows.map((r, idx) => `${idx === 0 ? 'M' : 'L'} ${xOfWeek(r.w).toFixed(1)} ${getTopY(r).toFixed(1)}`).join(' ');
      const backward = rows.slice().reverse().map((r) => `L ${xOfWeek(r.w).toFixed(1)} ${getBotY(r).toFixed(1)}`).join(' ');
      return `${forward} ${backward} Z`;
    }

    function renderSVG() {
      const meta = SCENARIOS[activeScen];
      const activeRows = SERIES[activeScen];
      const cur = activeRows[activeWeek];
      const px = xOfWeek(activeWeek);

      // Lane 1 curves
      const pathB = buildLinePath(SERIES.B, (r) => yOfBurn(r.cumAccepted));
      const pathBp = buildLinePath(SERIES.Bp, (r) => yOfBurn(r.cumAccepted));
      const pathA = buildLinePath(SERIES.A, (r) => yOfBurn(r.cumAccepted));
      const activeBurnArea = buildAreaPath(activeRows, (r) => yOfBurn(r.cumAccepted), () => 146);

      const y1M = yOfBurn(1000000).toFixed(1);
      const y500K = yOfBurn(500000).toFixed(1);
      const yEndB = yOfBurn(SERIES.B[25].cumAccepted).toFixed(1);
      const yEndBp = yOfBurn(SERIES.Bp[25].cumAccepted).toFixed(1);
      const yEndA = yOfBurn(SERIES.A[25].cumAccepted).toFixed(1);
      const pyBurn = yOfBurn(cur.cumAccepted);

      // Lane 2 stacked areas
      const maxHC = meta.lane2Max;
      const areaFull = buildAreaPath(activeRows, (r) => yOfHC(r.fullCount, maxHC), () => 274);
      const areaHalf = buildAreaPath(activeRows, (r) => yOfHC(r.fullCount + r.halfCount, maxHC), (r) => yOfHC(r.fullCount, maxHC));
      const areaTrain = buildAreaPath(activeRows, (r) => yOfHC(r.active, maxHC), (r) => yOfHC(r.fullCount + r.halfCount, maxHC));
      const topHCLine = buildLinePath(activeRows, (r) => yOfHC(r.active, maxHC));
      const fullLine = buildLinePath(activeRows, (r) => yOfHC(r.fullCount, maxHC));
      const yFloor180 = yOfHC(180, maxHC).toFixed(1);
      const yMidHC = yOfHC(meta.lane2Mid, maxHC).toFixed(1);
      const yPeakHC = yOfHC(meta.peakActive, maxHC).toFixed(1);
      const pyHC = yOfHC(cur.active, maxHC);

      // Lane 3 swimlanes
      const hireEndWk = activeScen === 'B' ? 10 : 13;
      const swimlanes = [
        { label: 'Rules & Tool Setup', s: 0, e: 2, y: 316, color: 'var(--chart-1)' },
        { label: 'Hire 24 Nurses', s: 0, e: 10, y: 334, color: 'var(--success)' },
        { label: '4-Week Pilot', s: 2, e: 6, y: 352, color: 'var(--primary)' },
        { label: activeScen === 'A' ? 'Surge Hiring' : 'Hire Reviewers', s: 2, e: hireEndWk, y: 370, color: 'var(--warning)' },
        { label: 'Full Production', s: 6, e: 25, y: 388, color: 'var(--chart-2)' }
      ];
      let activeSwimCount = 0;
      const swimSvg = swimlanes.map((sl) => {
        const x1 = xOfWeek(sl.s);
        const wBar = Math.max(8, xOfWeek(sl.e) - x1);
        const isLive = activeWeek >= sl.s && activeWeek <= sl.e;
        if (isLive) activeSwimCount += 1;
        return `
          <text x="168" y="${sl.y + 4}" text-anchor="end" font-size="13" font-weight="${isLive ? '700' : '500'}" fill="${isLive ? 'var(--foreground)' : 'var(--muted-foreground)'}">${sl.label}</text>
          <line x1="178" y1="${sl.y}" x2="786" y2="${sl.y}" stroke="var(--border-hairline)" stroke-width="1" />
          <rect x="${x1.toFixed(1)}" y="${(sl.y - 5.5).toFixed(1)}" width="${wBar.toFixed(1)}" height="11" rx="5.5" fill="${sl.color}" fill-opacity="${isLive ? '0.92' : '0.26'}" stroke="${isLive ? 'var(--foreground)' : 'none'}" stroke-width="${isLive ? '0.75' : '0'}" />
        `;
      }).join('');

      const pillCx = Math.max(242, Math.min(724, px));
      const burnReadout = fmtCompactItems(cur.cumAccepted);
      const burnLabelX = activeWeek <= 18 ? px + 9 : px - 9;
      const burnAnchor = activeWeek <= 18 ? 'start' : 'end';
      const burnLabelY = pyBurn > 74 ? pyBurn - 10 : pyBurn + 19;

      const xGate = xOfWeek(6).toFixed(1);
      const activeBurnColor = activeScen === 'B' ? 'var(--primary)' : activeScen === 'Bp' ? 'var(--warning)' : 'var(--chart-4)';

      const gridWeeks = [0, 6, 12, 18, 25];
      const vGrid = gridWeeks.map((gw) => {
        const gx = xOfWeek(gw).toFixed(1);
        const lbl = `Wk ${gw}`;
        return `
          <line x1="${gx}" y1="48" x2="${gx}" y2="395" stroke="var(--border-hairline)" stroke-width="1" stroke-dasharray="${gw === 0 || gw === 25 ? 'none' : '3 3'}" />
          <text x="${gx}" y="413" text-anchor="middle" font-size="13" font-weight="${gw === activeWeek ? '700' : '500'}" fill="${gw === activeWeek ? 'var(--primary)' : 'var(--muted-foreground)'}">${lbl}</text>
        `;
      }).join('');

      const haloStyle = 'paint-order: stroke; stroke: var(--bg-base); stroke-width: 4px; stroke-linejoin: round;';

      svg.innerHTML = `
        <defs>
          <linearGradient id="chronoBurnGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${activeBurnColor}" stop-opacity="0.22" />
            <stop offset="100%" stop-color="${activeBurnColor}" stop-opacity="0.02" />
          </linearGradient>
        </defs>

        <!-- Vertical Week Grid & Bottom Axis Labels -->
        ${vGrid}

        <!-- Lane Baselines & Dividers -->
        <line x1="178" y1="146" x2="786" y2="146" stroke="var(--border-hairline)" stroke-width="1.5" />
        <line x1="178" y1="${y500K}" x2="786" y2="${y500K}" stroke="var(--border-hairline)" stroke-width="1" stroke-dasharray="3 3" />
        <line x1="178" y1="274" x2="786" y2="274" stroke="var(--border-hairline)" stroke-width="1.5" />
        <line x1="178" y1="${yMidHC}" x2="786" y2="${yMidHC}" stroke="var(--border-hairline)" stroke-width="1" stroke-dasharray="3 3" />

        <!-- =======================================================
             LANE 1: ACCEPTED ITEMS (GOAL: 1M)
        ======================================================== -->
        <text x="12" y="39" font-size="14" font-weight="700" fill="var(--foreground)" style="${haloStyle}">1. Accepted Items (Goal: 1M)</text>
        <text x="168" y="${(Number(y1M) + 4).toFixed(1)}" text-anchor="end" font-size="13" font-weight="700" fill="var(--success)">1.0M</text>
        <text x="168" y="${(Number(y500K) + 4).toFixed(1)}" text-anchor="end" font-size="13" fill="var(--muted-foreground)">500K</text>
        <text x="168" y="146" text-anchor="end" font-size="13" fill="var(--muted-foreground)">0</text>

        <!-- 1.00M Goal Line -->
        <line x1="178" y1="${y1M}" x2="786" y2="${y1M}" stroke="var(--success)" stroke-width="1.5" stroke-dasharray="6 4" />
        <text x="185" y="${(Number(y1M) + 15).toFixed(1)}" font-size="13" font-weight="700" fill="var(--success)">1.00M Goal</text>

        <!-- Active Burn-Up Area + All 3 Plan Curves -->
        <path d="${activeBurnArea}" fill="url(#chronoBurnGrad)" />
        <path d="${pathA}" fill="none" stroke="var(--chart-4)" stroke-width="${activeScen === 'A' ? '3' : '1.75'}" stroke-dasharray="5 4" opacity="${activeScen === 'A' ? '1' : '0.65'}" />
        <path d="${pathBp}" fill="none" stroke="var(--warning)" stroke-width="${activeScen === 'Bp' ? '3' : '2'}" opacity="${activeScen === 'Bp' ? '1' : '0.72'}" />
        <path d="${pathB}" fill="none" stroke="var(--primary)" stroke-width="${activeScen === 'B' ? '3' : '2'}" opacity="${activeScen === 'B' ? '1' : '0.72'}" />

        <!-- Right-Margin Plan Labels -->
        <path d="M 786 ${yEndB} L 793 54" fill="none" stroke="var(--primary)" stroke-width="1.25" />
        <text x="796" y="58" font-size="13" font-weight="${activeScen === 'B' ? '700' : '600'}" fill="var(--primary)">Base: 1.06M</text>

        <path d="M 786 ${yEndBp} L 793 78" fill="none" stroke="var(--warning)" stroke-width="1.25" />
        <text x="796" y="82" font-size="13" font-weight="${activeScen === 'Bp' ? '700' : '600'}" fill="var(--warning)">Pess.: 0.99M</text>

        <path d="M 786 ${yEndA} L 793 102" fill="none" stroke="var(--chart-4)" stroke-width="1.25" />
        <text x="796" y="106" font-size="13" font-weight="${activeScen === 'A' ? '700' : '600'}" fill="var(--muted-foreground)">Human: 0.92M</text>

        <!-- =======================================================
             LANE 2: TEAM RAMP (TRAINING -> HALF -> FULL SPEED)
        ======================================================== -->
        <text x="12" y="168" font-size="14" font-weight="700" fill="var(--foreground)" style="${haloStyle}">2. Team Ramp (Training → Half → Full Speed)</text>
        <text x="168" y="${(Number(yPeakHC) + 4).toFixed(1)}" text-anchor="end" font-size="13" font-weight="700" fill="var(--primary)">${meta.peakActive}</text>
        <text x="168" y="${(Number(yMidHC) + 4).toFixed(1)}" text-anchor="end" font-size="13" fill="var(--muted-foreground)">${meta.lane2Mid}</text>
        <text x="168" y="274" text-anchor="end" font-size="13" fill="var(--muted-foreground)">0</text>

        <path d="${areaFull}" fill="var(--primary)" fill-opacity="0.30" />
        <path d="${areaHalf}" fill="var(--chart-1)" fill-opacity="0.28" />
        <path d="${areaTrain}" fill="var(--warning)" fill-opacity="0.30" />
        <path d="${fullLine}" fill="none" stroke="var(--primary)" stroke-width="1.75" />
        <path d="${topHCLine}" fill="none" stroke="var(--foreground)" stroke-width="1.5" stroke-opacity="0.55" />

        <!-- 180-Person Minimum Hiring Floor -->
        <line x1="178" y1="${yFloor180}" x2="416" y2="${yFloor180}" stroke="var(--link)" stroke-width="1.25" stroke-dasharray="4 3" />
        <text x="185" y="${(Number(yFloor180) - 5).toFixed(1)}" font-size="13" font-weight="600" fill="var(--link)">180 min. floor</text>

        <!-- Lane 2 Right Legend -->
        <rect x="796" y="184" width="9" height="9" rx="2" fill="var(--primary)" />
        <text x="810" y="193" font-size="13" fill="var(--foreground)">Full speed</text>
        <rect x="796" y="206" width="9" height="9" rx="2" fill="var(--chart-1)" />
        <text x="810" y="215" font-size="13" fill="var(--foreground)">Half speed</text>
        <rect x="796" y="228" width="9" height="9" rx="2" fill="var(--warning)" />
        <text x="810" y="237" font-size="13" fill="var(--foreground)">Training</text>
        <text x="796" y="260" font-size="13" font-weight="600" fill="var(--success)">+${cur.rns}/24 nurses</text>

        <!-- =======================================================
             LANE 3: WHAT RUNS WHEN
        ======================================================== -->
        <text x="12" y="296" font-size="14" font-weight="700" fill="var(--foreground)" style="${haloStyle}">3. What Runs When</text>
        ${swimSvg}
        <text x="796" y="344" font-size="13" font-weight="600" fill="var(--muted-foreground)">Running now</text>
        <text x="796" y="364" font-size="13" font-weight="700" fill="var(--primary)">${activeSwimCount} of 5 tracks</text>

        <!-- =======================================================
             WEEK 6 PILOT DECISION & LIVE PLAYHEAD OVERLAY
        ======================================================== -->
        <line x1="${xGate}" y1="48" x2="${xGate}" y2="395" stroke="var(--primary)" stroke-width="1.5" stroke-dasharray="5 4" />
        <text x="${(Number(xGate) + 6).toFixed(1)}" y="90" font-size="13" font-weight="700" fill="var(--primary)" style="${haloStyle}">Wk 6 Pilot Decision</text>
        <text x="${(Number(xGate) + 6).toFixed(1)}" y="106" font-size="13" fill="var(--muted-foreground)" style="${haloStyle}">15.4K done · pace switch</text>

        <!-- Live Playhead Line Across All 3 Lanes -->
        <line x1="${px.toFixed(1)}" y1="24" x2="${px.toFixed(1)}" y2="395" stroke="var(--foreground)" stroke-width="2" stroke-opacity="0.85" />
        <rect x="${(pillCx - 64).toFixed(1)}" y="3" width="128" height="21" rx="10.5" fill="var(--primary)" />
        <text x="${pillCx.toFixed(1)}" y="18" text-anchor="middle" font-size="13" font-weight="700" fill="var(--primary-foreground)">Wk ${activeWeek} · Day ${cur.day}</text>

        <!-- Playhead Dots & Readout -->
        <circle cx="${px.toFixed(1)}" cy="${pyBurn.toFixed(1)}" r="5.5" fill="${activeBurnColor}" stroke="var(--primary-foreground)" stroke-width="2" />
        <text x="${burnLabelX.toFixed(1)}" y="${burnLabelY.toFixed(1)}" text-anchor="${burnAnchor}" font-size="13" font-weight="700" fill="var(--foreground)" style="${haloStyle}">${burnReadout}</text>
        <circle cx="${px.toFixed(1)}" cy="${pyHC.toFixed(1)}" r="5" fill="var(--foreground)" stroke="var(--primary-foreground)" stroke-width="1.75" />
      `;
    }

    function renderSnapshotFigure() {
      const meta = SCENARIOS[activeScen];
      const cur = SERIES[activeScen][activeWeek];
      const tCount = Math.round(cur.trainCount);
      const hCount = Math.round(cur.halfCount);
      const fCount = Math.round(cur.fullCount);
      const rnCount = cur.rns;
      const totalPayroll = tCount + hCount + fCount + rnCount;
      const eqFull = Math.round(cur.eff);

      const barTrackX = 6;
      const barTrackW = 428;
      const scaleDenom = Math.max(totalPayroll, meta.peakPayroll);

      const wTrain = (tCount / scaleDenom) * barTrackW;
      const wHalf = (hCount / scaleDenom) * barTrackW;
      const wFull = (fCount / scaleDenom) * barTrackW;
      const wRn = (rnCount / scaleDenom) * barTrackW;

      const xTrain = barTrackX;
      const xHalf = xTrain + wTrain;
      const xFull = xHalf + wHalf;
      const xRn = xFull + wFull;

      const isPostGate = activeWeek >= 7;
      const preMins = [6.6, 22.0, 27.5];
      const postMins = meta.postMins;
      const maxMin = 30.0;
      const minTrackX = 74;
      const minTrackW = 240;

      const taskRows = [
        { name: 'Text', y: 170, pre: preMins[0], post: postMins[0], color: 'var(--primary)' },
        { name: 'Audio', y: 208, pre: preMins[1], post: postMins[1], color: 'var(--chart-1)' },
        { name: 'Clinical', y: 246, pre: preMins[2], post: postMins[2], color: 'var(--success)' }
      ];

      const minBarsSvg = taskRows.map((tr) => {
        const wPre = Math.max(6, (tr.pre / maxMin) * minTrackW);
        const wPost = Math.max(6, (tr.post / maxMin) * minTrackW);
        const preOpacity = isPostGate ? '0.38' : '0.92';
        const postOpacity = isPostGate ? '0.96' : '0.42';
        const rightText = `${tr.pre.toFixed(1)} → ${tr.post.toFixed(1)}m`;
        const rightColor = isPostGate && activeScen !== 'A' ? tr.color : 'var(--foreground)';
        return `
          <text x="6" y="${tr.y + 13}" font-size="13" font-weight="700" fill="var(--foreground)">${tr.name}</text>
          <rect x="${minTrackX}" y="${tr.y}" width="${minTrackW}" height="8" rx="4" fill="var(--border-hairline)" />
          <rect x="${minTrackX}" y="${tr.y}" width="${wPre.toFixed(1)}" height="8" rx="4" fill="var(--chart-4)" fill-opacity="${preOpacity}" />
          <rect x="${minTrackX}" y="${tr.y + 11}" width="${minTrackW}" height="8" rx="4" fill="var(--border-hairline)" />
          <rect x="${minTrackX}" y="${tr.y + 11}" width="${wPost.toFixed(1)}" height="8" rx="4" fill="${tr.color}" fill-opacity="${postOpacity}" />
          <text x="322" y="${tr.y + 14}" font-size="13" font-weight="700" fill="${rightColor}" class="mono-num">${rightText}</text>
        `;
      }).join('');

      snapshotSvg.innerHTML = `
        <defs>
          <clipPath id="chronoTeamClip">
            <rect x="${barTrackX}" y="26" width="${barTrackW}" height="24" rx="7" />
          </clipPath>
        </defs>

        <!-- PART 1: HORIZONTAL STACKED TEAM BAR -->
        <text x="6" y="16" font-size="13" font-weight="700" fill="var(--foreground)">Team Mix: ${totalPayroll} of ${meta.peakPayroll} peak</text>
        <text x="434" y="16" text-anchor="end" font-size="13" font-weight="600" fill="var(--primary)">Equals ${eqFull} full-speed</text>

        <rect x="${barTrackX}" y="26" width="${barTrackW}" height="24" rx="7" fill="var(--border-hairline)" />
        <g clip-path="url(#chronoTeamClip)">
          ${wTrain > 0 ? `<rect x="${xTrain.toFixed(1)}" y="26" width="${wTrain.toFixed(1)}" height="24" fill="var(--warning)" />` : ''}
          ${wHalf > 0 ? `<rect x="${xHalf.toFixed(1)}" y="26" width="${wHalf.toFixed(1)}" height="24" fill="var(--chart-1)" />` : ''}
          ${wFull > 0 ? `<rect x="${xFull.toFixed(1)}" y="26" width="${wFull.toFixed(1)}" height="24" fill="var(--primary)" />` : ''}
          ${wRn > 0 ? `<rect x="${xRn.toFixed(1)}" y="26" width="${wRn.toFixed(1)}" height="24" fill="var(--success)" />` : ''}
        </g>

        <!-- 4 Stage Breakdown Callouts -->
        <rect x="6" y="62" width="9" height="9" rx="2" fill="var(--warning)" />
        <text x="19" y="71" font-size="13" font-weight="700" fill="var(--foreground)">${tCount} train</text>
        <text x="19" y="87" font-size="13" fill="var(--muted-foreground)">Wk-1 (0%)</text>

        <rect x="114" y="62" width="9" height="9" rx="2" fill="var(--chart-1)" />
        <text x="127" y="71" font-size="13" font-weight="700" fill="var(--foreground)">${hCount} half</text>
        <text x="127" y="87" font-size="13" fill="var(--muted-foreground)">50% speed</text>

        <rect x="224" y="62" width="9" height="9" rx="2" fill="var(--primary)" />
        <text x="237" y="71" font-size="13" font-weight="700" fill="var(--foreground)">${fCount} full</text>
        <text x="237" y="87" font-size="13" fill="var(--muted-foreground)">100% speed</text>

        <rect x="334" y="62" width="9" height="9" rx="2" fill="var(--success)" />
        <text x="347" y="71" font-size="13" font-weight="700" fill="var(--foreground)">+${rnCount} nurses</text>
        <text x="347" y="87" font-size="13" fill="var(--muted-foreground)">of 24 goal</text>

        <line x1="6" y1="104" x2="434" y2="104" stroke="var(--border-hairline)" stroke-width="1" />

        <!-- PART 2: MINUTES PER ITEM BEFORE VS AFTER MINI-BARS -->
        <text x="6" y="126" font-size="13" font-weight="700" fill="var(--foreground)">Minutes Per Item: Wk 0–6 vs Wk 7+</text>
        <text x="434" y="126" text-anchor="end" font-size="13" font-weight="700" fill="${isPostGate ? 'var(--primary)' : 'var(--muted-foreground)'}">${isPostGate ? `Active: ${meta.shortPaceLabel}` : 'Active: all-human'}</text>

        <!-- Legend -->
        <rect x="6" y="141" width="9" height="9" rx="2" fill="var(--chart-4)" fill-opacity="${isPostGate ? '0.45' : '0.95'}" />
        <text x="19" y="150" font-size="13" font-weight="${isPostGate ? '500' : '700'}" fill="${isPostGate ? 'var(--muted-foreground)' : 'var(--foreground)'}">Wk 0–6 all-human</text>

        <rect x="196" y="141" width="9" height="9" rx="2" fill="var(--primary)" fill-opacity="${isPostGate ? '0.98' : '0.48'}" />
        <text x="209" y="150" font-size="13" font-weight="${isPostGate ? '700' : '500'}" fill="${isPostGate ? 'var(--foreground)' : 'var(--muted-foreground)'}">Wk 7+ ${meta.shortPaceLabel}</text>

        ${minBarsSvg}
      `;
    }

    function getAssumptionState(item) {
      if (activeWeek >= item.resolveWk) return 'locked';
      if (item.pilotTest && activeWeek >= 2 && activeWeek <= 5) return 'pilot';
      return 'assumed';
    }

    function renderGateMap() {
      let lockedCount = 0;
      let pilotCount = 0;

      const segHtml = ALL_ASSUMPTIONS.map((item) => {
        const st = getAssumptionState(item);
        if (st === 'locked') lockedCount += 1;
        else if (st === 'pilot') pilotCount += 1;
        const bg = st === 'locked'
          ? 'var(--success)'
          : st === 'pilot'
            ? 'var(--warning)'
            : 'var(--border-hairline)';
        return `<span class="rounded-full smooth-ctrl block h-full" style="background: ${bg};"></span>`;
      }).join('');

      segBar.innerHTML = segHtml;
      document.getElementById('chrono-proven-badge').textContent =
        `${lockedCount} of 11 proven by Week ${activeWeek}`;
      document.getElementById('chrono-gate-sub').textContent =
        pilotCount > 0 ? `${pilotCount} testing in pilot` : `${11 - lockedCount} remaining`;

      // Render Desktop 4-Stage Connected SVG Flow Header
      const boxW = 175;
      const gapW = 20;
      gateFlowSvg.innerHTML = GATE_COLUMNS.map((col, idx) => {
        const x = idx * (boxW + gapW);
        const colStates = col.items.map(getAssumptionState);
        const allLocked = colStates.every((s) => s === 'locked');
        const anyActive = colStates.some((s) => s === 'locked' || s === 'pilot');

        const fill = allLocked
          ? 'var(--success-soft)'
          : anyActive
            ? 'var(--warning-soft)'
            : 'var(--glass-subtle)';
        const stroke = allLocked
          ? 'var(--success)'
          : anyActive
            ? 'var(--warning)'
            : 'var(--border-hairline)';
        const textFill = allLocked
          ? 'var(--success)'
          : anyActive
            ? 'var(--warning)'
            : 'var(--foreground)';

        const arrowX1 = x + boxW + 3;
        const arrowX2 = x + boxW + gapW - 4;
        const arrowStroke = allLocked ? 'var(--success)' : 'var(--muted-foreground)';
        const arrowSvg = idx < GATE_COLUMNS.length - 1 ? `
          <line x1="${arrowX1}" y1="21" x2="${arrowX2}" y2="21" stroke="${arrowStroke}" stroke-width="1.75" />
          <polyline points="${arrowX2 - 4},16.5 ${arrowX2},21 ${arrowX2 - 4},25.5" fill="none" stroke="${arrowStroke}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
        ` : '';

        return `
          <g data-stage-wk="${col.jumpWk}" class="cursor-pointer">
            <rect x="${x}" y="3" width="${boxW}" height="36" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="1.25" />
            <text x="${(x + boxW / 2).toFixed(1)}" y="25.5" text-anchor="middle" font-size="13" font-weight="700" fill="${textFill}">${col.header}</text>
          </g>
          ${arrowSvg}
        `;
      }).join('');

      gateFlowSvg.querySelectorAll('[data-stage-wk]').forEach((node) => {
        node.addEventListener('click', () => {
          setPlaying(false);
          activeWeek = Number(node.getAttribute('data-stage-wk'));
          renderState();
        });
      });

      // Render 4 Columns of Compact 2-Line Clickable Chips
      gateGrid.innerHTML = GATE_COLUMNS.map((col, colIdx) => {
        const chipsHtml = col.items.map((item) => {
          const st = getAssumptionState(item);
          let bg = 'var(--glass-subtle)';
          let border = 'var(--border-hairline)';
          let stateColor = 'var(--muted-foreground)';
          let stateLabel = 'Assumed';
          let iconSvg = `<circle cx="6" cy="6" r="4.25" fill="none" stroke="currentColor" stroke-width="1.5"></circle>`;

          if (st === 'locked') {
            bg = 'var(--success-soft)';
            border = 'var(--success)';
            stateColor = 'var(--success)';
            stateLabel = 'Locked';
            iconSvg = `<polyline points="2.2 6.4 4.8 9 9.8 3.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"></polyline>`;
          } else if (st === 'pilot') {
            bg = 'var(--warning-soft)';
            border = 'var(--warning)';
            stateColor = 'var(--warning)';
            stateLabel = 'In Pilot';
            iconSvg = `<circle cx="6" cy="6" r="4.5" fill="none" stroke="currentColor" stroke-width="1.5"></circle><polyline points="6 3.5 6 6.2 7.8 7.3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"></polyline>`;
          }

          const isExactWk = activeWeek === item.resolveWk;
          const ringStyle = isExactWk ? 'box-shadow: 0 0 0 2px var(--primary-soft);' : '';

          return `
            <button type="button" data-jump-wk="${item.resolveWk}" class="w-full text-left p-2.5 rounded-xl border smooth-ctrl cursor-pointer hover:border-[var(--primary)] space-y-1" style="background: ${bg}; border-color: ${border}; ${ringStyle}">
              <div class="flex items-center justify-between gap-1">
                <span class="mono-num font-bold text-[var(--muted-foreground)]">${item.wkTag}</span>
                <span class="inline-flex items-center gap-1 font-bold shrink-0" style="color: ${stateColor};">
                  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">${iconSvg}</svg>
                  <span>${stateLabel}</span>
                </span>
              </div>
              <div class="font-bold text-[var(--foreground)] leading-snug">${item.title}</div>
              <div class="mono-num font-semibold leading-snug" style="color: ${st === 'assumed' ? 'var(--muted-foreground)' : stateColor};">${item.metric}</div>
            </button>
          `;
        }).join('');

        const mobileArrow = colIdx < GATE_COLUMNS.length - 1
          ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-[var(--muted-foreground)] shrink-0" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="13 6 19 12 13 18"></polyline></svg>`
          : '';

        return `
          <div class="space-y-2 min-w-0">
            <div class="lg:hidden flex items-center justify-between gap-1 px-1 pt-1 font-bold text-[var(--foreground)]">
              <span>${col.header}</span>
              ${mobileArrow}
            </div>
            <div class="space-y-2">
              ${chipsHtml}
            </div>
          </div>
        `;
      }).join('');

      gateGrid.querySelectorAll('[data-jump-wk]').forEach((btn) => {
        btn.addEventListener('click', () => {
          setPlaying(false);
          activeWeek = Number(btn.dataset.jumpWk);
          renderState();
        });
      });
    }

    function renderState() {
      const meta = SCENARIOS[activeScen];
      const cur = SERIES[activeScen][activeWeek];

      slider.value = String(activeWeek);
      sliderReadout.textContent = `Wk ${activeWeek} / 25`;

      root.querySelectorAll('.chrono-scen-pill').forEach((btn) => {
        const isAct = btn.dataset.chronoScen === activeScen;
        btn.style.backgroundColor = isAct ? 'var(--primary)' : 'var(--glass-subtle)';
        btn.style.color = isAct ? 'var(--primary-foreground)' : 'var(--foreground)';
        btn.style.borderColor = isAct ? 'var(--primary)' : 'var(--border-hairline)';
        btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
      });

      root.querySelectorAll('.chrono-ms-chip').forEach((chip) => {
        const isAct = Number(chip.dataset.chronoMs) === activeWeek;
        chip.style.backgroundColor = isAct ? 'var(--primary)' : 'var(--glass-surface)';
        chip.style.color = isAct ? 'var(--primary-foreground)' : 'var(--foreground)';
        chip.style.borderColor = isAct ? 'var(--primary)' : 'var(--border-hairline)';
      });

      // Cell 1: Current Week & Pace
      const phaseTag = getWeekPhaseTag(activeWeek, activeScen);
      document.getElementById('ctel-week').textContent =
        `Wk ${activeWeek} (Day ${cur.day}) · ${phaseTag}`;

      if (activeWeek < 6) {
        document.getElementById('ctel-eq').textContent = 'Before Wk 6: All-human pace';
      } else if (activeWeek === 6) {
        document.getElementById('ctel-eq').textContent =
          `Before Wk 6: All-human pace → ${meta.paceFromWk7}`;
      } else {
        document.getElementById('ctel-eq').textContent = meta.paceFromWk7;
      }

      // Cell 2: Team on Payroll
      const tCount = Math.round(cur.trainCount);
      const hCount = Math.round(cur.halfCount);
      const fCount = Math.round(cur.fullCount);
      const totalPayroll = tCount + hCount + fCount + cur.rns;

      document.getElementById('ctel-hc').textContent = `Team on Payroll: ${totalPayroll}`;
      document.getElementById('ctel-stages').textContent =
        `${tCount} in Week-1 training · ${hCount} at half speed · ${fCount} at full speed · +${cur.rns} nurses`;

      // Cell 3: Output This Week
      document.getElementById('ctel-weekly').textContent =
        `${fmtRoundedMetric(cur.wkAccepted)} accepted`;
      document.getElementById('ctel-daily').textContent =
        activeWeek === 0 ? '0 / day (setup week)' : `~${fmtRoundedMetric(cur.dailyAccepted)} / day`;

      // Cell 4: Total Accepted
      const pct = Math.min(106, (cur.cumAccepted / 1000000) * 100);
      document.getElementById('ctel-pct').textContent = `${pct.toFixed(1)}%`;
      document.getElementById('ctel-cum').textContent = `${fmtCompactItems(cur.cumAccepted)} of 1.00M`;
      document.getElementById('ctel-cum-bar').style.transform =
        `scaleX(${Math.max(0.008, Math.min(1, cur.cumAccepted / 1000000)).toFixed(3)})`;

      // Cell 5: Spent So Far
      const spendRatio = Math.max(0.015, Math.min(1, cur.cumSpend / meta.totalBudget));
      document.getElementById('ctel-spend').textContent =
        `$${cur.cumSpend.toFixed(1)}M of $${meta.totalBudget.toFixed(1)}M`;
      document.getElementById('ctel-spend-pct').textContent =
        `${Math.round((cur.cumSpend / meta.totalBudget) * 100)}%`;
      document.getElementById('ctel-spend-bar').style.transform =
        `scaleX(${spendRatio.toFixed(3)})`;

      document.getElementById('chrono-finish-badge').textContent = meta.finishNote;

      // Left Panel: Snapshot Copy + Dual SVG Figure
      const snap = buildWeekSnapshotCopy(activeWeek, activeScen, cur);
      document.getElementById('chrono-story-title').textContent = snap.title;
      document.getElementById('chrono-story-chip').textContent = `Day ${cur.day}`;
      document.getElementById('chrono-story-copy').textContent = `${snap.s1} ${snap.s2}`;

      renderSVG();
      renderSnapshotFigure();
      renderGateMap();
    }

    // Event Wiring
    root.querySelectorAll('.chrono-scen-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeScen = btn.dataset.chronoScen;
        renderState();
      });
    });

    root.querySelectorAll('.chrono-ms-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        setPlaying(false);
        activeWeek = Number(chip.dataset.chronoMs);
        renderState();
      });
    });

    slider.addEventListener('input', () => {
      setPlaying(false);
      activeWeek = Number(slider.value);
      renderState();
    });

    playBtn.addEventListener('click', () => {
      setPlaying(!playTimer);
    });

    prevBtn.addEventListener('click', () => {
      setPlaying(false);
      activeWeek = Math.max(0, activeWeek - 1);
      renderState();
    });

    nextBtn.addEventListener('click', () => {
      setPlaying(false);
      activeWeek = Math.min(25, activeWeek + 1);
      renderState();
    });

    // Interactive SVG Click & Drag Scrubber
    let isScrubbingSvg = false;
    function scrubFromPointer(e) {
      const rect = svg.getBoundingClientRect();
      if (!rect.width) return;
      const svgX = ((e.clientX - rect.left) / rect.width) * 920;
      const rawWk = Math.round(((svgX - 178) / 608) * 25);
      const clampedWk = Math.max(0, Math.min(25, rawWk));
      if (clampedWk !== activeWeek) {
        activeWeek = clampedWk;
        renderState();
      }
    }

    svg.addEventListener('pointerdown', (e) => {
      setPlaying(false);
      isScrubbingSvg = true;
      if (svg.setPointerCapture) svg.setPointerCapture(e.pointerId);
      scrubFromPointer(e);
    });

    svg.addEventListener('pointermove', (e) => {
      if (!isScrubbingSvg) return;
      scrubFromPointer(e);
    });

    svg.addEventListener('pointerup', () => {
      isScrubbingSvg = false;
    });

    svg.addEventListener('pointercancel', () => {
      isScrubbingSvg = false;
    });

    // Auto-pause when switching away from Chronology tab or hiding page
    window.addEventListener('blueprint:tabchange', (e) => {
      if (e.detail !== 'chronology' && playTimer) {
        setPlaying(false);
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && playTimer) {
        setPlaying(false);
      }
    });

    // Interactive Pilot Tracking Ledger
    const PILOT_METRICS = [
      {
        title: 'Gold error rate (model vs human)',
        scope: 'All streams',
        tags: ['all', 'text', 'audio', 'clinical'],
        how: 'Blind 5% gold on both streams + 5% blind from-scratch relabel',
        bar: '≤5% text · ≤5% words · ≤1% meds',
        tone: 'primary',
        miss: 'Keep segment all-human; retune on dev split'
      },
      {
        title: 'Text auto-pass share',
        scope: 'Text',
        tags: ['all', 'text'],
        how: 'Share of text items cleared above Jev\'s dev-split confidence bar',
        bar: '~60% base (40% pessimistic)',
        tone: 'primary',
        miss: 'Keep 45/wk hiring to Wk 12 (~420 peak, $17.2M)'
      },
      {
        title: 'Human min/item & speed stability',
        scope: 'All streams',
        tags: ['all', 'text', 'audio', 'clinical'],
        how: 'Tool timestamps for model-first vs all-human (honeypots active)',
        bar: '1.8m / 10.1m / 13.6m (±15%)',
        tone: 'primary',
        miss: 'Hold scale until speed settles or revert to full listen'
      },
      {
        title: 'Clinical screen false-negative rate',
        scope: 'Clinical',
        tags: ['all', 'clinical'],
        how: 'Nurses review 100% of clinical pilot calls against Tier-1 flags',
        bar: '<1% missed escalations',
        tone: 'success',
        miss: 'Widen triggers or add LLM screen; never ship >1% miss'
      },
      {
        title: 'Clinical flag rate',
        scope: 'Clinical',
        tags: ['all', 'clinical'],
        how: 'Share of clinical calls Tier-1 screeners escalate to RNs',
        bar: '30% (24 RNs) vs 60% (39 RNs)',
        tone: 'primary',
        miss: 'Adjust RN hiring Wks 6–10; cut clinical volume if short'
      },
      {
        title: 'First-pass yield & rubric churn',
        scope: 'All streams',
        tags: ['all', 'text', 'audio', 'clinical'],
        how: 'Internal QA pass rate on first attempt + weekly rubric edits',
        bar: '90 / 85 / 80% · ≤3 edits/wk',
        tone: 'primary',
        miss: 'Pause segment ramp until guidelines settle'
      }
    ];

    let activePilotFilter = 'all';
    const pilotLedger = document.getElementById('pilot-metrics-ledger');
    const pilotFilterBtns = root.querySelectorAll('.pilot-filter-btn');

    function renderPilotLedger() {
      if (!pilotLedger) return;
      pilotFilterBtns.forEach((btn) => {
        const on = btn.dataset.pilotFilter === activePilotFilter;
        btn.style.backgroundColor = on ? 'var(--primary)' : 'var(--glass-subtle)';
        btn.style.color = on ? 'var(--primary-foreground)' : 'var(--foreground)';
        btn.style.borderColor = on ? 'var(--primary)' : 'var(--border-hairline)';
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });

      const rows = PILOT_METRICS.filter((m) => m.tags.includes(activePilotFilter));
      pilotLedger.innerHTML = rows.map((m) => {
        const barColor = m.tone === 'success' ? 'var(--success)' : 'var(--primary)';
        return `
          <div class="py-3 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1.5 sm:gap-6">
            <div class="space-y-0.5 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-sm font-semibold text-[var(--foreground)]">${m.title}</span>
                <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold border border-[var(--border-hairline)] text-[var(--muted-foreground)]">${m.scope}</span>
              </div>
              <div class="text-xs text-[var(--muted-foreground)]">${m.how}</div>
            </div>
            <div class="sm:text-right space-y-0.5 shrink-0">
              <div class="mono-num text-sm font-bold" style="color: ${barColor};">${m.bar}</div>
              <div class="text-xs text-[var(--muted-foreground)]">Miss → ${m.miss}</div>
            </div>
          </div>
        `;
      }).join('');
    }

    pilotFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activePilotFilter = btn.dataset.pilotFilter;
        renderPilotLedger();
      });
    });

    renderPilotLedger();
    renderState();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderChronologyTab);
  } else {
    renderChronologyTab();
  }
})();
