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

  // Direct-hire W-2 RNs onboarded by week 0..25 (24 offers signed by Wk 8; all 24 onboarded by Wk 10)
  const RN_ONBOARDED = [
    0, 2, 4, 7, 10, 13, 16, 19, 22, 23, 24,
    24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24
  ];

  const SCENARIOS = {
    B: {
      key: 'B',
      pillLabel: 'B · Base Plan ($13.3M)',
      shortName: 'Model-First Base (B)',
      totalBudget: 13.30,
      totalHires: 325,
      peakActiveLabel: '301',
      lane2Max: 340,
      lane2Mid: 170,
      postGateEq: 'B: 1.8 / 10.1 / 13.6m',
      postGateRate: 39.80,
      finishNote: 'Crosses 1.00M at Wk 24 (Day 120) · 1.06M at Wk 25'
    },
    Bp: {
      key: 'Bp',
      pillLabel: 'Bp · Pessimistic ($17.2M)',
      shortName: 'Model-First Pessimistic (Bp)',
      totalBudget: 17.24,
      totalHires: 455,
      peakActiveLabel: '420',
      lane2Max: 460,
      lane2Mid: 230,
      postGateEq: 'Bp: 2.4 / 15.0 / 18.5m',
      postGateRate: 29.25,
      finishNote: '0.99M at Wk 25 (Day 125) · Crosses 1.00M at Day 126'
    },
    A: {
      key: 'A',
      pillLabel: 'A · All-Human Fallback ($25.2M)',
      shortName: 'All-Human Fallback (A)',
      totalBudget: 25.24,
      totalHires: 740,
      peakActiveLabel: '680',
      lane2Max: 720,
      lane2Mid: 360,
      postGateEq: 'A: 6.6 / 22.0 / 27.5m',
      postGateRate: 17.78,
      finishNote: '0.92M at Wk 25 (Day 125) · Crosses 1.00M at ~Day 131'
    }
  };

  const MILESTONES = [
    { wk: 0, label: 'Wk 0 · Setup' },
    { wk: 2, label: 'Wk 2 · Pilot + Hire Floor' },
    { wk: 6, label: 'Wk 6 · Segment Gate' },
    { wk: 8, label: 'Wk 8 · RN Check' },
    { wk: 10, label: 'Wk 10 · Hire Cap' },
    { wk: 12, label: 'Wk 12 · Peak Stride' },
    { wk: 24, label: 'Wk 24 · Crosses 1M' },
    { wk: 25, label: 'Wk 25 · Finish' }
  ];

  const ASSUMPTIONS = [
    {
      id: 'phi',
      wkLabel: 'Wk 0',
      resolveWk: 0,
      pilotTest: false,
      title: 'PHI status, vendor BAAs & model training-data terms',
      detail: 'Determines which external ASR, LLM diff, and decision models can legally process calls.'
    },
    {
      id: 'unit-def',
      wkLabel: 'Wk 0',
      resolveWk: 0,
      pilotTest: false,
      title: 'Work-item unit definitions locked with Research',
      detail: 'Biggest structural lever: full dialogue (6m → 134 text reviewers) vs utterance (40s → 15).'
    },
    {
      id: 'gold-bars',
      wkLabel: 'Wk 0',
      resolveWk: 0,
      pilotTest: false,
      title: 'Research-locked held-out gold & per-task error limits',
      detail: 'Sets ≤5% text error, ≤5% word / ≤1% drug-dose-lab WER, and ≤1% missed safety flags.'
    },
    {
      id: 'rn-vs-md',
      wkLabel: 'Wk 1',
      resolveWk: 1,
      pilotTest: false,
      title: 'Direct-hire W-2 RNs ($85.20/h) vs Tier-2 MDs (+$2.2M)',
      detail: 'Clinical triage scope fits RNs + ~$150/h on-call MD escalation; launches 10-wk RN recruiting.'
    },
    {
      id: 'partner-freeze',
      wkLabel: 'Wk 2',
      resolveWk: 2,
      pilotTest: false,
      title: 'Partner 1.5× markup ($45/h) & spreadsheet read-only freeze',
      detail: 'Locks $1.00/prod-min rate, flexible 45/wk cohorts (180 floor), and single labeling tool.'
    },
    {
      id: 'text-autopass',
      wkLabel: 'Wk 6 Gate',
      resolveWk: 6,
      pilotTest: true,
      title: 'Text 60% confident auto-pass & whole-item gold error bar',
      detail: 'Dual-run measures Jev calibration vs blind gold (60% in B, 40% in Bp, 0% in A).'
    },
    {
      id: 'audio-r4',
      wkLabel: 'Wk 6 Gate',
      resolveWk: 6,
      pilotTest: true,
      title: 'Audio listen ratio R=4 & 20% Dual-ASR disputed spans',
      detail: 'Measures 10.1m span-review speed + mandatory drug/dose/lab ear check vs 22.0m full listen.'
    },
    {
      id: 'yield-speed',
      wkLabel: 'Wk 6 Gate',
      resolveWk: 6,
      pilotTest: true,
      title: '90% / 85% / 80% first-pass yield & ±15% human speed',
      detail: 'Measures rework multiplier (Attempts = Accepted ÷ Y) and calibrated reviewer throughput.'
    },
    {
      id: 'clin-screen',
      wkLabel: 'Wk 6 Gate',
      resolveWk: 6,
      pilotTest: true,
      title: 'Clinical <1% screen miss (100% RN pilot) & 30%/60% flag rate',
      detail: 'RNs review 100% of pilot clinical items to verify Tier-1 trigger safety before scaling.'
    },
    {
      id: 'rn-tripwire',
      wkLabel: 'Wk 8',
      resolveWk: 8,
      pilotTest: false,
      title: '≥24 Direct-hire RNs signed tripwire check',
      detail: 'Pre-set Week 8 check: if <24 RNs signed, throttle clinical volume with Research—never bypass RNs.'
    },
    {
      id: 'eval-proof',
      wkLabel: 'Wk 25',
      resolveWk: 25,
      pilotTest: false,
      title: 'Before/after held-out frontier model eval improvement proof',
      detail: 'Clean labels prove batch quality; separate Research held-out eval proves the voice model improved.'
    }
  ];

  function buildAllSeries() {
    const out = {};
    Object.keys(SCENARIOS).forEach((scenKey) => {
      const meta = SCENARIOS[scenKey];
      const cohorts = COHORT_SCHEDULES[scenKey];
      const rows = [];
      let cumAccepted = 0;

      // Raw weekly cost weights for realistic monotonic spend curve
      const rawWeights = [0.18]; // Week 0 initial tool & setup commitment
      rows.push({
        w: 0,
        day: 0,
        newHires: 0,
        cumHires: 0,
        t0: 0,
        r50: 0,
        f100: SEED,
        active: SEED,
        eff: SEED,
        rns: RN_ONBOARDED[0],
        rate: 17.78,
        eqMode: 'A: 6.6 / 22.0 / 27.5m (Setup)',
        dailyAccepted: 0,
        wkAccepted: 0,
        cumAccepted: 0,
        cumSpend: 0
      });

      let cumHires = 0;
      for (let wkIndex = 0; wkIndex <= 24; wkIndex++) {
        const w = wkIndex + 1;
        let t0 = 0;
        let r50 = 0;
        let f100 = 0;
        let newHires = 0;

        for (let i = 0; i < cohorts.length; i++) {
          const startIdx = cohorts[i][0];
          const n = cohorts[i][1];
          if (wkIndex === startIdx) newHires += n;
          const age = wkIndex - startIdx;
          if (age === 0) t0 += n * KEEP;
          else if (age === 1 || age === 2) r50 += n * KEEP;
          else if (age >= 3) f100 += n * KEEP;
        }

        cumHires += newHires;
        const gradFull = SEED + f100;
        const active = gradFull + r50 + t0;
        const eff = gradFull + 0.5 * r50;
        const isPostGate = wkIndex >= 6;
        const rate = isPostGate ? meta.postGateRate : 17.78;
        const eqMode = isPostGate ? meta.postGateEq : 'A: 6.6 / 22.0 / 27.5m (Pre-Gate)';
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
          t0,
          r50,
          f100: gradFull,
          active,
          eff,
          rns,
          rate,
          eqMode,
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

  function fmtInt(val) {
    return Math.round(val).toLocaleString('en-US');
  }

  function buildWeekNarrative(w, scenKey, row) {
    if (w === 0) {
      return {
        headline: 'Week 0 (Day 0) · Architecture Lock, Gold Firewall & Tool Setup',
        why: 'Zero production volume ships on Day 0 by design: we lock item definitions with Research, confirm PHI/BAAs, Partition locked held-out gold away from Operations, and launch direct-hire RN recruiting immediately.',
        decision: 'Key Lock: Dialogue (6m) vs utterance (40s) item boundaries and per-task gold error bars (≤5% text, ≤1% drug/dose/lab, ≤1% safety).'
      };
    }
    if (w === 1) {
      return {
        headline: 'Week 1 (Day 5) · Pipeline Wiring & Existing 5-Person Seed Baseline',
        why: 'While 3–4 engineers wire single-tool routing, blind 5% gold injection, and Dual-ASR diff views, only the 5 veteran seed reviewers label manually at All-Human rates (17.78 accepted/day/FTE = 89/day).',
        decision: 'Key Lock: Direct-hire W-2 RN tiering ($85.20/h loaded) chosen over Tier-2 MDs (+$2.2M), saving $3.2M vs 172 untiered RNs.'
      };
    }
    if (w === 2) {
      return {
        headline: 'Week 2 (Day 10) · Spreadsheet Freeze & 4-Week Dual-Run Pilot Kickoff',
        why: 'Spreadsheets freeze read-only. The 4-week parallel pilot launches (human control vs Jev + Dual-ASR model path on identical real calls, with 100% RN clinical review). Partner hiring prepares the first 45-person wave.',
        decision: 'No-Regret Floor: Commit 45 hires/wk across Weeks 3–6 (180-person floor needed even in the best Model-First outcome).'
      };
    }
    if (w >= 3 && w <= 5) {
      return {
        headline: `Week ${w} (Day ${row.day}) · Parallel Pilot Calibration & Cohort Maturation Wave`,
        why: `Each weekly 45-hire wave spends Week 1 at 0% production output (classroom + ≥90% gold test) and Weeks 2–3 at 50% speed under 100% QA. All accepted items still run at conservative All-Human equations (17.78/d/eff) until pilot evidence clears.`,
        decision: `Pilot Evidence In Flight: Measuring true Text auto-pass %, Audio R-ratio & ASR diff span, 90/85/80% yield, and <1% clinical trigger miss rate.`
      };
    }
    if (w === 6) {
      return {
        headline: 'Week 6 (Day 30) · Segment-by-Segment Evidence Gate (15.4K Accepted)',
        why: 'All four pilot unknowns resolve simultaneously against Research-owned held-out gold! Meanwhile, the 180-person no-regret hiring floor (~169 retained + 5 seed) is already in the graduation pipeline: 46 at 100%, 82 at 50%, 41 in Wk-1 training.',
        decision: scenKey === 'B'
          ? 'Gate Verdict (Branch B): Text clears 60% auto-pass and Audio clears 10.1m span-review → cut over to Model-First equations in Week 7 (cap hiring at 325).'
          : scenKey === 'Bp'
            ? 'Gate Verdict (Branch Bp): Noisier calls limit Text auto-pass to 40% and Audio to 15.0m → extend 45/wk hiring through Week 13 (455 hires, 420 peak).'
            : 'Gate Verdict (Branch A Fallback): Models fail gold bars → keep All-Human equations (17.78/d/eff) and trigger partner surge to 85 hires/wk (740 hires).'
      };
    }
    if (w === 7) {
      return {
        headline: `Week 7 (Day 35) · First Post-Gate Week (${SCENARIOS[scenKey].shortName})`,
        why: scenKey === 'B'
          ? 'Per-FTE daily throughput jumps 2.24× overnight (17.78 → 39.80 accepted/day/eff) as confident Text auto-passes to QA and Audio shifts to Dual-ASR diffs + mandatory drug/dose/lab checks.'
          : scenKey === 'Bp'
            ? 'Throughput steps up 1.65× (17.78 → 29.25 accepted/day/eff) under pessimistic model assist while steady 45/wk cohorts keep stacking.'
            : 'Equations remain at 17.78 accepted/day/eff while the first 85-hire/wk partner surge cohort enters Week-1 classroom qualification.',
        decision: 'Continuous Guardrails Active: 5% blind gold + 5% blind from-scratch relabel + gold honeypots guard every live queue.'
      };
    }
    if (w === 8) {
      return {
        headline: 'Week 8 (Day 40) · Direct-Hire RN Staffing Tripwire Check',
        why: `Pre-committed Week 8 governance check verifies ≥24 direct-hire W-2 RNs have signed offers (${row.rns} already onboarded, remaining finishing notice periods by Week 10) while ${Math.round(row.f100)} reviewers hit 100% full speed.`,
        decision: 'Safety Rule: If RN signings ever lagged <24 at Week 8, clinical items wait in queue with Research—we never bypass Tier-2 nurse judgment.'
      };
    }
    if (w >= 9 && w <= 11) {
      return {
        headline: `Week ${w} (Day ${row.day}) · Hiring Cap Completion & Final Cohort Graduation`,
        why: scenKey === 'B'
          ? `Base Plan finishes its final 10-person cohort in Week 10 (325 total hires) and reaches all 24 onboarded RNs. Weeks 10–12 graduate the remaining 50% supervised reviewers into 100% full-speed producers.`
          : scenKey === 'Bp'
            ? `Pessimistic branch continues 45/wk cohorts beyond Week 10 toward 455 total hires so daily output reaches ~12.3K/day even at 29.25 items/d/eff.`
            : `All-Human fallback sustains 85 hires/wk partner surge waves across two partner sites while earlier cohorts graduate to full speed.`,
        decision: '1-Week Task Intake Running: New Research task types enter via rubric + 50-item calibration check + flex-pool cross-training.'
      };
    }
    if (w === 12) {
      return {
        headline: `Week 12 (Day 60) · Peak Steady-State Stride (${fmtCompactItems(row.cumAccepted)} Cumulative)`,
        why: scenKey === 'B'
          ? 'Cumulative accepted output hits 280.5K at Day 60 with 292 full-speed + 9 supervised FTE (~301 active) producing 11,814 accepted/day—right on the 12,000/day steady-state target.'
          : scenKey === 'Bp'
            ? 'Cumulative accepted hits 213.2K at Day 60 while the final 40-person cohort enters Week 13 to lift peak active staff to 420.'
            : 'Cumulative accepted reaches 159.6K at Day 60 as the final 90-person surge cohort enters training toward 680 active staff.',
        decision: 'Midpoint Burn-Up Check: Weekly accepted run-rate tracked per segment (Text / Audio / Clinical) with >5% variance trigger.'
      };
    }
    if (w >= 13 && w <= 23) {
      return {
        headline: `Week ${w} (Day ${row.day}) · Full-Speed Steady State & Drift Prevention`,
        why: `Zero trainees remain in ramp (${Math.round(row.f100)} graduated FTE at 100% speed + 24 RNs), delivering ${fmtInt(row.dailyAccepted)} accepted items/day (${fmtInt(row.wkAccepted)}/wk) with periodic held-out gold refreshes so veterans cannot memorize test items.`,
        decision: 'Flex Pool & Priority Review: Weekly Research sync reallocates cross-trained reviewers across shifting task mixes without re-hiring.'
      };
    }
    if (w === 24) {
      return {
        headline: `Week 24 (Day 120) · ${scenKey === 'B' ? 'Crosses 1,000,000 Accepted Items 1 Week Early!' : 'Final Sprint Toward 1,000,000 Target'}`,
        why: scenKey === 'B'
          ? 'Base Model-First plan crosses 1,000,200 accepted items on Day 120—five full working days ahead of the 6-month deadline—giving a built-in 60K-item schedule buffer.'
          : scenKey === 'Bp'
            ? 'Pessimistic plan reaches 930.6K accepted items at Day 120 at 12,284/day, 5.6 working days away from crossing 1,000,000.'
            : 'All-Human fallback reaches 859.9K accepted items at Day 120 at 12,088/day, tracking to cross 1,000,000 around Day 131.',
        decision: 'Contract Wind-Down Prep: Flexible partner contracts allow clean non-renewal at project completion instead of layoffs.'
      };
    }
    return {
      headline: `Week 25 (Day 125) · 6-Month Closeout & Held-Out Frontier Model Eval Proof`,
      why: scenKey === 'B'
        ? 'Finishes Month 6 at 1.06M accepted items ($13.30M total, -$11.9M below All-Human) with every accepted batch passing locked gold limits.'
        : scenKey === 'Bp'
          ? 'Finishes Day 125 at 0.99M accepted items ($17.24M total, still -$8.0M below All-Human) and crosses 1.00M on Day 126 (+1 day).'
          : 'Finishes Day 125 at 0.92M accepted items ($25.24M total) and crosses 1.00M around Day 131 (~1 week slip despite total model failure).',
      decision: 'Ultimate Success Proof: Research runs before/after held-out model evaluations confirming the 1M+ labels measurably improved the frontier model.'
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
           1. TOP CONTROL DECK & LIVE WEEK W TELEMETRY
      ========================================================== -->
      <div class="glass-panel p-5 sm:p-6 space-y-4">
        <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3">
          <div class="space-y-1 max-w-2xl">
            <h2 class="text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="text-[var(--primary)] shrink-0" aria-hidden="true">
                <circle cx="12" cy="12" r="9"></circle>
                <polyline points="12 7 12 12 15.5 14"></polyline>
              </svg>
              <span>How the Operation Builds Chronologically (Week 0 → Week 25)</span>
            </h2>
            <p class="text-xs sm:text-sm text-[var(--muted-foreground)] leading-relaxed">
              Scrub week by week to watch upfront assumptions turn into pilot-measured facts at gates while weekly hiring cohorts graduate <span class="mono-num">0% → 50% → 100%</span>.
            </p>
          </div>

          <!-- Scenario Branch Switcher Pills -->
          <div class="flex flex-wrap gap-1.5 shrink-0" role="group" aria-label="Select operating branch">
            ${Object.values(SCENARIOS).map((sc) => `
              <button type="button" data-chrono-scen="${sc.key}" class="chrono-scen-pill smooth-ctrl px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer min-h-[38px] num-tabular">
                ${sc.pillLabel}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Scrubber Controls + Milestone Chips -->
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
                <span>Wk</span>
              </button>
              <button id="chrono-next-btn" type="button" class="smooth-ctrl inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold border border-[var(--border-hairline)] bg-[var(--glass-surface)] text-[var(--foreground)] hover:border-[var(--primary)] cursor-pointer min-h-[38px]" aria-label="Next week">
                <span>Wk</span>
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

        <!-- 5-Cell Live Telemetry Strip (Clean Mobile 2×2+1 & Desktop 5-Col Borders) -->
        <div class="glass-subtle grid grid-cols-2 lg:grid-cols-5 text-xs overflow-hidden">
          <div class="p-3.5 space-y-1 min-w-0">
            <div class="text-[var(--muted-foreground)] font-medium">Week &amp; Equation Mode</div>
            <div id="ctel-week" class="text-xl sm:text-2xl font-extrabold mono-num text-[var(--primary)]">Wk 6 · D30</div>
            <div id="ctel-eq" class="mono-num text-[var(--muted-foreground)] leading-snug">A: 6.6 / 22.0 / 27.5m</div>
          </div>

          <div class="p-3.5 space-y-1 min-w-0 border-l border-[var(--border-hairline)]">
            <div class="text-[var(--muted-foreground)] font-medium">Workforce Pipeline</div>
            <div id="ctel-hc" class="text-xl sm:text-2xl font-extrabold mono-num text-[var(--foreground)]">169 + 16 RN</div>
            <div id="ctel-stages" class="mono-num text-[var(--muted-foreground)]">41 T0 · 82 R50 · 46 F100</div>
          </div>

          <div class="p-3.5 space-y-1 min-w-0 border-t lg:border-t-0 lg:border-l border-[var(--border-hairline)]">
            <div class="text-[var(--muted-foreground)] font-medium">Weekly Accepted Output</div>
            <div id="ctel-weekly" class="text-xl sm:text-2xl font-extrabold mono-num text-[var(--foreground)]">7,740/wk</div>
            <div id="ctel-daily" class="mono-num text-[var(--muted-foreground)]">1,548/day · 87.1 eff FTE</div>
          </div>

          <div class="p-3.5 space-y-1.5 min-w-0 border-t border-l lg:border-t-0 border-[var(--border-hairline)]">
            <div class="flex items-center justify-between gap-1">
              <span class="text-[var(--muted-foreground)] font-medium">Cumulative vs 1M</span>
              <span id="ctel-pct" class="mono-num font-semibold text-[var(--success)]">1.5%</span>
            </div>
            <div id="ctel-cum" class="text-xl sm:text-2xl font-extrabold mono-num text-[var(--success)]">15.4K</div>
            <div class="h-2 rounded-full overflow-hidden" style="background: var(--border-hairline);">
              <div id="ctel-cum-bar" class="h-full rounded-full bar-fill" style="transform: scaleX(0.015); background: var(--success);"></div>
            </div>
          </div>

          <div class="p-3.5 space-y-1 min-w-0 col-span-2 lg:col-span-1 border-t lg:border-t-0 lg:border-l border-[var(--border-hairline)]">
            <div class="text-[var(--muted-foreground)] font-medium">Cumulative Spend Accrued</div>
            <div id="ctel-spend" class="text-xl sm:text-2xl font-extrabold mono-num text-[var(--foreground)]">$1.42M</div>
            <div id="ctel-budget" class="mono-num text-[var(--muted-foreground)]">of $13.30M Base Plan</div>
          </div>
        </div>
      </div>

      <!-- =========================================================
           2. SYNCHRONIZED 3-LANE CHRONOLOGICAL SVG CANVAS
      ========================================================== -->
      <div class="glass-panel p-4 sm:p-6 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-base font-bold text-[var(--foreground)]">Synchronized 3-Lane Build Timeline: Burn-Up, Cohort Graduation &amp; Governance</h3>
            <p class="text-xs text-[var(--muted-foreground)]">Click or drag anywhere across the timeline canvas to scrub the live Week playhead across all three lanes.</p>
          </div>
          <span id="chrono-finish-badge" class="text-xs font-semibold mono-num text-[var(--primary)]"></span>
        </div>

        <div class="glass-subtle p-2 sm:p-3">
          <svg id="chrono-svg" viewBox="0 0 920 430" class="w-full h-auto block select-none cursor-pointer touch-none" role="img" aria-label="Synchronized 3-lane chronological build chart from Week 0 to Week 25"></svg>
        </div>
      </div>

      <!-- =========================================================
           3. BOTTOM SYNCHRONIZED DUAL INSPECTOR
      ========================================================== -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <!-- Left (5 cols): What Happens in Week W -->
        <div class="lg:col-span-5 glass-panel p-5 sm:p-6 space-y-4">
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2">
              <h3 id="chrono-story-title" class="text-base font-bold text-[var(--foreground)]">Week 6 Narrative</h3>
              <span id="chrono-story-chip" class="px-2.5 py-0.5 rounded-full text-xs font-bold mono-num shrink-0" style="background: var(--primary-soft); color: var(--primary);">Day 30</span>
            </div>
            <p id="chrono-story-why" class="text-xs text-[var(--muted-foreground)] leading-relaxed"></p>
          </div>

          <div class="pt-3 border-t border-[var(--border-hairline)] space-y-1.5 text-xs">
            <div class="font-bold text-[var(--primary)]">Gate &amp; Governance Action</div>
            <p id="chrono-story-decision" class="text-[var(--foreground)] leading-relaxed"></p>
          </div>

          <div class="pt-3 border-t border-[var(--border-hairline)] space-y-2.5 text-xs">
            <div class="flex items-center justify-between gap-2">
              <span class="font-bold text-[var(--foreground)]">Cohort Graduation Physics at <span id="chrono-math-wk" class="mono-num">Week 6</span></span>
              <span id="chrono-math-hires" class="mono-num text-[var(--muted-foreground)] shrink-0 whitespace-nowrap">180 cumulative hires</span>
            </div>

            <div class="space-y-2">
              <div class="space-y-1">
                <div class="flex items-baseline justify-between gap-2 mono-num">
                  <span class="font-sans text-[var(--muted-foreground)]">Wk-1 Classroom &amp; Gold ≥90% (0% output)</span>
                  <span id="chrono-bar-t0-val" class="font-bold text-[var(--warning)] shrink-0 whitespace-nowrap">41</span>
                </div>
                <div class="h-2 rounded-full overflow-hidden" style="background: var(--border-hairline);">
                  <div id="chrono-bar-t0" class="h-full rounded-full bar-fill" style="transform: scaleX(0.24); background: var(--warning);"></div>
                </div>
              </div>

              <div class="space-y-1">
                <div class="flex items-baseline justify-between gap-2 mono-num">
                  <span class="font-sans text-[var(--muted-foreground)]">Wks 2–3 Supervised 100% QA (50% output)</span>
                  <span id="chrono-bar-r50-val" class="font-bold text-[var(--chart-1)] shrink-0 whitespace-nowrap">82</span>
                </div>
                <div class="h-2 rounded-full overflow-hidden" style="background: var(--border-hairline);">
                  <div id="chrono-bar-r50" class="h-full rounded-full bar-fill" style="transform: scaleX(0.48); background: var(--chart-1);"></div>
                </div>
              </div>

              <div class="space-y-1">
                <div class="flex items-baseline justify-between gap-2 mono-num">
                  <span class="font-sans text-[var(--muted-foreground)]">Wk 4+ Graduated Full-Speed (100% output)</span>
                  <span id="chrono-bar-f100-val" class="font-bold text-[var(--primary)] shrink-0 whitespace-nowrap">46</span>
                </div>
                <div class="h-2 rounded-full overflow-hidden" style="background: var(--border-hairline);">
                  <div id="chrono-bar-f100" class="h-full rounded-full bar-fill" style="transform: scaleX(0.27); background: var(--primary);"></div>
                </div>
              </div>
            </div>

            <div id="chrono-eq-summary" class="pt-2 border-t border-[var(--border-hairline)] mono-num text-[var(--muted-foreground)] leading-relaxed"></div>
          </div>
        </div>

        <!-- Right (7 cols): Assumption-to-Evidence Progression Ledger -->
        <div class="lg:col-span-7 glass-panel p-5 sm:p-6 space-y-3">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div class="space-y-0.5">
              <h3 class="text-base font-bold text-[var(--foreground)]">Assumption-to-Evidence Progression Ledger (11 Core Assumptions)</h3>
              <p class="text-xs text-[var(--muted-foreground)]">Click any assumption row to jump the timeline straight to the week it resolves.</p>
            </div>
            <div id="chrono-epistemic-summary" class="glass-pill rounded-full px-3 py-1 text-xs font-semibold mono-num text-[var(--foreground)]"></div>
          </div>

          <div id="chrono-ledger-list" class="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)] text-xs"></div>
        </div>
      </div>
    `;

    const svg = document.getElementById('chrono-svg');
    const slider = document.getElementById('chrono-week-slider');
    const sliderReadout = document.getElementById('chrono-slider-readout');
    const playBtn = document.getElementById('chrono-play-btn');
    const playLabel = document.getElementById('chrono-play-label');
    const iconPlay = document.getElementById('chrono-icon-play');
    const iconPause = document.getElementById('chrono-icon-pause');
    const prevBtn = document.getElementById('chrono-prev-btn');
    const nextBtn = document.getElementById('chrono-next-btn');
    const ledgerList = document.getElementById('chrono-ledger-list');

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
      return 178 + (w / 25) * 614;
    }

    function yOfBurn(val) {
      // 0 -> 152, 1.10M -> 28
      const clamped = Math.max(0, Math.min(1100000, val));
      return 152 - (clamped / 1100000) * 124;
    }

    function yOfHC(val, maxHC) {
      // 0 -> 290, maxHC -> 182
      const clamped = Math.max(0, Math.min(maxHC, val));
      return 290 - (clamped / maxHC) * 108;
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
      const activeBurnArea = buildAreaPath(activeRows, (r) => yOfBurn(r.cumAccepted), () => 152);

      const y1M = yOfBurn(1000000).toFixed(1);
      const y500K = yOfBurn(500000).toFixed(1);
      const yEndB = yOfBurn(SERIES.B[25].cumAccepted).toFixed(1);
      const yEndBp = yOfBurn(SERIES.Bp[25].cumAccepted).toFixed(1);
      const yEndA = yOfBurn(SERIES.A[25].cumAccepted).toFixed(1);
      const pyBurn = yOfBurn(cur.cumAccepted);

      // Lane 2 stacked polygons for active scenario
      const maxHC = meta.lane2Max;
      const areaF100 = buildAreaPath(activeRows, (r) => yOfHC(r.f100, maxHC), () => 290);
      const areaR50 = buildAreaPath(activeRows, (r) => yOfHC(r.f100 + r.r50, maxHC), (r) => yOfHC(r.f100, maxHC));
      const areaT0 = buildAreaPath(activeRows, (r) => yOfHC(r.active, maxHC), (r) => yOfHC(r.f100 + r.r50, maxHC));
      const topHCLine = buildLinePath(activeRows, (r) => yOfHC(r.active, maxHC));
      const f100Line = buildLinePath(activeRows, (r) => yOfHC(r.f100, maxHC));
      const yFloor180 = yOfHC(180, maxHC).toFixed(1);
      const yMidHC = yOfHC(meta.lane2Mid, maxHC).toFixed(1);
      const yPeakHC = yOfHC(Number(meta.peakActiveLabel), maxHC).toFixed(1);
      const pyHC = yOfHC(cur.active, maxHC);

      // Lane 3 swimlanes
      const hireEndWk = activeScen === 'B' ? 10 : 13;
      const swimlanes = [
        { label: 'Tool & Gold Setup', s: 0, e: 2, y: 324, color: 'var(--chart-1)' },
        { label: 'Direct-Hire RNs', s: 0, e: 10, y: 342, color: 'var(--success)' },
        { label: '4-Wk Dual Pilot', s: 2, e: 6, y: 360, color: 'var(--primary)' },
        { label: activeScen === 'A' ? 'Partner Surge' : 'Partner Hiring', s: 2, e: hireEndWk, y: 378, color: 'var(--warning)' },
        { label: 'Scaled Ops + Intake', s: 6, e: 25, y: 396, color: 'var(--chart-2)' }
      ];
      let activeSwimCount = 0;
      const swimSvg = swimlanes.map((sl) => {
        const x1 = xOfWeek(sl.s);
        const wBar = Math.max(8, xOfWeek(sl.e) - x1);
        const isLive = activeWeek >= sl.s && activeWeek <= sl.e;
        if (isLive) activeSwimCount += 1;
        return `
          <text x="168" y="${sl.y + 4}" text-anchor="end" font-size="13" font-weight="${isLive ? '700' : '500'}" fill="${isLive ? 'var(--foreground)' : 'var(--muted-foreground)'}">${sl.label}</text>
          <line x1="178" y1="${sl.y}" x2="792" y2="${sl.y}" stroke="var(--border-hairline)" stroke-width="1" />
          <rect x="${x1.toFixed(1)}" y="${(sl.y - 5.5).toFixed(1)}" width="${wBar.toFixed(1)}" height="11" rx="5.5" fill="${sl.color}" fill-opacity="${isLive ? '0.92' : '0.26'}" stroke="${isLive ? 'var(--foreground)' : 'none'}" stroke-width="${isLive ? '0.75' : '0'}" />
        `;
      }).join('');

      // Playhead pill clamping so it never touches left title or right margin
      const pillCx = Math.max(232, Math.min(738, px));
      const burnReadout = fmtCompactItems(cur.cumAccepted);
      const burnLabelX = activeWeek <= 18 ? px + 10 : px - 10;
      const burnAnchor = activeWeek <= 18 ? 'start' : 'end';
      const burnLabelY = pyBurn > 62 ? pyBurn - 10 : pyBurn + 18;

      const xGate = xOfWeek(6).toFixed(1);
      const activeBurnColor = activeScen === 'B' ? 'var(--primary)' : activeScen === 'Bp' ? 'var(--warning)' : 'var(--chart-4)';

      const gridWeeks = [0, 6, 12, 18, 24, 25];
      const vGrid = gridWeeks.map((gw) => {
        const gx = xOfWeek(gw).toFixed(1);
        const lbl = gw === 6 ? 'Wk 6' : gw === 24 ? 'W24' : gw === 25 ? 'W25' : `Wk ${gw}`;
        const anchor = gw === 24 ? 'end' : gw === 25 ? 'start' : 'middle';
        const lx = gw === 24 ? Number(gx) - 2 : gw === 25 ? Number(gx) + 2 : Number(gx);
        return `
          <line x1="${gx}" y1="28" x2="${gx}" y2="404" stroke="var(--border-hairline)" stroke-width="1" stroke-dasharray="${gw === 0 || gw === 25 ? 'none' : '3 3'}" />
          <text x="${lx.toFixed(1)}" y="423" text-anchor="${anchor}" font-size="13" font-weight="${gw === activeWeek ? '700' : '500'}" fill="${gw === activeWeek ? 'var(--primary)' : 'var(--muted-foreground)'}">${lbl}</text>
        `;
      }).join('');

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
        <line x1="178" y1="152" x2="792" y2="152" stroke="var(--border-hairline)" stroke-width="1.5" />
        <line x1="178" y1="${y500K}" x2="792" y2="${y500K}" stroke="var(--border-hairline)" stroke-width="1" stroke-dasharray="3 3" />
        <line x1="178" y1="290" x2="792" y2="290" stroke="var(--border-hairline)" stroke-width="1.5" />
        <line x1="178" y1="${yMidHC}" x2="792" y2="${yMidHC}" stroke="var(--border-hairline)" stroke-width="1" stroke-dasharray="3 3" />

        <!-- =======================================================
             LANE 1: CUMULATIVE ACCEPTED BURN-UP (y = 28..152)
        ======================================================== -->
        <text x="12" y="46" font-size="14" font-weight="700" fill="var(--foreground)">1. Burn-Up</text>
        <text x="12" y="64" font-size="13" fill="var(--muted-foreground)">Accepted vs 1M</text>
        <text x="168" y="${(Number(y1M) + 4).toFixed(1)}" text-anchor="end" font-size="13" font-weight="700" fill="var(--success)">1.0M</text>
        <text x="168" y="${(Number(y500K) + 4).toFixed(1)}" text-anchor="end" font-size="13" fill="var(--muted-foreground)">500K</text>
        <text x="168" y="152" text-anchor="end" font-size="13" fill="var(--muted-foreground)">0</text>

        <!-- 1.00M Target Line -->
        <line x1="178" y1="${y1M}" x2="792" y2="${y1M}" stroke="var(--success)" stroke-width="1.5" stroke-dasharray="6 4" />
        <text x="185" y="${(Number(y1M) + 15).toFixed(1)}" font-size="13" font-weight="700" fill="var(--success)">1.00M Target</text>

        <!-- Active Burn-Up Area + All 3 Scenario Curves -->
        <path d="${activeBurnArea}" fill="url(#chronoBurnGrad)" />
        <path d="${pathA}" fill="none" stroke="var(--chart-4)" stroke-width="${activeScen === 'A' ? '3' : '1.75'}" stroke-dasharray="5 4" opacity="${activeScen === 'A' ? '1' : '0.65'}" />
        <path d="${pathBp}" fill="none" stroke="var(--warning)" stroke-width="${activeScen === 'Bp' ? '3' : '2'}" opacity="${activeScen === 'Bp' ? '1' : '0.72'}" />
        <path d="${pathB}" fill="none" stroke="var(--primary)" stroke-width="${activeScen === 'B' ? '3' : '2'}" opacity="${activeScen === 'B' ? '1' : '0.72'}" />

        <!-- Right-Margin Non-Overlapping Curve Labels (x = 800..916) -->
        <path d="M 792 ${yEndB} L 797 34" fill="none" stroke="var(--primary)" stroke-width="1.25" />
        <text x="800" y="38" font-size="13" font-weight="${activeScen === 'B' ? '700' : '600'}" fill="var(--primary)">B: 1.06M (D120)</text>

        <path d="M 792 ${yEndBp} L 797 58" fill="none" stroke="var(--warning)" stroke-width="1.25" />
        <text x="800" y="62" font-size="13" font-weight="${activeScen === 'Bp' ? '700' : '600'}" fill="var(--warning)">Bp: 0.99M (D126)</text>

        <path d="M 792 ${yEndA} L 797 82" fill="none" stroke="var(--chart-4)" stroke-width="1.25" />
        <text x="800" y="86" font-size="13" font-weight="${activeScen === 'A' ? '700' : '600'}" fill="var(--muted-foreground)">A: 0.92M (D131)</text>

        <!-- =======================================================
             LANE 2: STACKED WORKFORCE MATURATION WAVE (y = 180..290)
        ======================================================== -->
        <text x="12" y="198" font-size="14" font-weight="700" fill="var(--foreground)">2. Workforce</text>
        <text x="12" y="216" font-size="13" fill="var(--muted-foreground)">0% → 50% → 100%</text>
        <text x="168" y="${(Number(yPeakHC) + 4).toFixed(1)}" text-anchor="end" font-size="13" font-weight="700" fill="var(--primary)">${meta.peakActiveLabel}</text>
        <text x="168" y="${(Number(yMidHC) + 4).toFixed(1)}" text-anchor="end" font-size="13" fill="var(--muted-foreground)">${meta.lane2Mid}</text>
        <text x="168" y="290" text-anchor="end" font-size="13" fill="var(--muted-foreground)">0</text>

        <path d="${areaF100}" fill="var(--primary)" fill-opacity="0.30" />
        <path d="${areaR50}" fill="var(--chart-1)" fill-opacity="0.28" />
        <path d="${areaT0}" fill="var(--warning)" fill-opacity="0.30" />
        <path d="${f100Line}" fill="none" stroke="var(--primary)" stroke-width="1.75" />
        <path d="${topHCLine}" fill="none" stroke="var(--foreground)" stroke-width="1.5" stroke-opacity="0.55" />

        <!-- 180-Person Wk 6 Hiring Floor Reference -->
        <line x1="178" y1="${yFloor180}" x2="430" y2="${yFloor180}" stroke="var(--link)" stroke-width="1.25" stroke-dasharray="4 3" />
        <text x="185" y="${(Number(yFloor180) - 5).toFixed(1)}" font-size="13" font-weight="600" fill="var(--link)">180 Hire Floor</text>

        <!-- Lane 2 Right Legend -->
        <rect x="800" y="195" width="9" height="9" rx="2" fill="var(--primary)" />
        <text x="814" y="204" font-size="13" fill="var(--foreground)">100% Full</text>
        <rect x="800" y="219" width="9" height="9" rx="2" fill="var(--chart-1)" />
        <text x="814" y="228" font-size="13" fill="var(--foreground)">50% Ramp</text>
        <rect x="800" y="243" width="9" height="9" rx="2" fill="var(--warning)" />
        <text x="814" y="252" font-size="13" fill="var(--foreground)">0% Wk-1</text>
        <text x="800" y="276" font-size="13" font-weight="600" fill="var(--success)">+${cur.rns}/24 RNs</text>

        <!-- =======================================================
             LANE 3: PROCESS & GOVERNANCE SWIMLANES (y = 316..404)
        ======================================================== -->
        ${swimSvg}
        <text x="800" y="352" font-size="13" font-weight="700" fill="var(--foreground)">Active Tracks</text>
        <text x="800" y="372" font-size="13" fill="var(--primary)" font-weight="700">${activeSwimCount} of 5 live</text>

        <!-- =======================================================
             WEEK 6 SEGMENT GATE & LIVE WEEK W PLAYHEAD OVERLAY
        ======================================================== -->
        <line x1="${xGate}" y1="28" x2="${xGate}" y2="404" stroke="var(--primary)" stroke-width="1.5" stroke-dasharray="5 4" />
        <text x="${(Number(xGate) + 6).toFixed(1)}" y="78" font-size="13" font-weight="700" fill="var(--primary)">Wk 6 Gate (D30)</text>
        <text x="${(Number(xGate) + 6).toFixed(1)}" y="94" font-size="13" fill="var(--muted-foreground)">15.4K · Pilot Lock</text>

        <!-- Bold Live Playhead Line Across All 3 Lanes -->
        <line x1="${px.toFixed(1)}" y1="24" x2="${px.toFixed(1)}" y2="404" stroke="var(--foreground)" stroke-width="2" />
        <rect x="${(pillCx - 54).toFixed(1)}" y="3" width="108" height="21" rx="10.5" fill="var(--primary)" />
        <text x="${pillCx.toFixed(1)}" y="18" text-anchor="middle" font-size="13" font-weight="700" fill="var(--primary-foreground)">Wk ${activeWeek} · D${cur.day}</text>

        <!-- Live Playhead Dots & Readout -->
        <circle cx="${px.toFixed(1)}" cy="${pyBurn.toFixed(1)}" r="5.5" fill="${activeBurnColor}" stroke="var(--primary-foreground)" stroke-width="2" />
        <text x="${burnLabelX.toFixed(1)}" y="${burnLabelY.toFixed(1)}" text-anchor="${burnAnchor}" font-size="13" font-weight="700" fill="var(--foreground)" style="paint-order: stroke; stroke: var(--bg-base); stroke-width: 4px; stroke-linejoin: round;">${burnReadout}</text>
        <circle cx="${px.toFixed(1)}" cy="${pyHC.toFixed(1)}" r="5" fill="var(--foreground)" stroke="var(--primary-foreground)" stroke-width="1.75" />
      `;
    }

    function renderLedger() {
      let lockedCount = 0;
      let testingCount = 0;
      let assumedCount = 0;

      ledgerList.innerHTML = ASSUMPTIONS.map((item) => {
        let stateLabel = 'ASSUMED';
        let pillBg = 'var(--glass-subtle)';
        let pillColor = 'var(--muted-foreground)';
        let pillBorder = 'var(--border-hairline)';

        if (activeWeek >= item.resolveWk) {
          stateLabel = 'MEASURED / LOCKED';
          pillBg = 'var(--success-soft)';
          pillColor = 'var(--success)';
          pillBorder = 'var(--success)';
          lockedCount += 1;
        } else if (item.pilotTest && activeWeek >= 2 && activeWeek <= 5) {
          stateLabel = 'TESTING IN PILOT';
          pillBg = 'var(--warning-soft)';
          pillColor = 'var(--warning)';
          pillBorder = 'var(--warning)';
          testingCount += 1;
        } else {
          assumedCount += 1;
        }

        const isCurrentTarget = activeWeek === item.resolveWk;
        return `
          <button type="button" data-jump-wk="${item.resolveWk}" class="w-full text-left py-2.5 px-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 smooth-ctrl hover:bg-[var(--primary-soft)] cursor-pointer rounded-lg" style="${isCurrentTarget ? 'background: var(--primary-soft);' : ''}">
            <div class="space-y-0.5 min-w-0 pr-2">
              <div class="flex items-center gap-2">
                <span class="mono-num font-bold text-[var(--primary)] shrink-0">${item.wkLabel}</span>
                <span class="font-bold text-[var(--foreground)]">${item.title}</span>
              </div>
              <div class="text-[var(--muted-foreground)] leading-relaxed">${item.detail}</div>
            </div>
            <span class="px-2.5 py-1 rounded-full text-xs font-bold mono-num shrink-0 self-start sm:self-center border" style="background: ${pillBg}; color: ${pillColor}; border-color: ${pillBorder};">
              ${stateLabel}
            </span>
          </button>
        `;
      }).join('');

      document.getElementById('chrono-epistemic-summary').textContent =
        `${lockedCount} Locked · ${testingCount} Pilot · ${assumedCount} Assumed`;

      ledgerList.querySelectorAll('[data-jump-wk]').forEach((btn) => {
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

      // 5-Cell Telemetry
      document.getElementById('ctel-week').textContent = `Wk ${activeWeek} · D${cur.day}`;
      document.getElementById('ctel-eq').textContent = cur.eqMode;
      document.getElementById('ctel-hc').textContent = `${Math.round(cur.active)} + ${cur.rns} RN`;
      document.getElementById('ctel-stages').textContent =
        `${Math.round(cur.t0)} T0 · ${Math.round(cur.r50)} R50 · ${Math.round(cur.f100)} F100`;
      document.getElementById('ctel-weekly').textContent = `${fmtInt(cur.wkAccepted)}/wk`;
      document.getElementById('ctel-daily').textContent =
        `${fmtInt(cur.dailyAccepted)}/day · ${cur.eff.toFixed(1)} eff FTE`;

      const pct = Math.min(106, (cur.cumAccepted / 1000000) * 100);
      document.getElementById('ctel-pct').textContent = `${pct.toFixed(1)}%`;
      document.getElementById('ctel-cum').textContent = fmtCompactItems(cur.cumAccepted);
      document.getElementById('ctel-cum-bar').style.transform =
        `scaleX(${Math.max(0.008, Math.min(1, cur.cumAccepted / 1000000)).toFixed(3)})`;

      document.getElementById('ctel-spend').textContent = `$${cur.cumSpend.toFixed(2)}M`;
      document.getElementById('ctel-budget').textContent = `of $${meta.totalBudget.toFixed(2)}M (${meta.key})`;
      document.getElementById('chrono-finish-badge').textContent = meta.finishNote;

      // Left Narrative & Cohort Bars
      const story = buildWeekNarrative(activeWeek, activeScen, cur);
      document.getElementById('chrono-story-title').textContent = story.headline;
      document.getElementById('chrono-story-chip').textContent = `Day ${cur.day}`;
      document.getElementById('chrono-story-why').textContent = story.why;
      document.getElementById('chrono-story-decision').textContent = story.decision;
      document.getElementById('chrono-math-wk').textContent = `Week ${activeWeek}`;
      document.getElementById('chrono-math-hires').textContent =
        `${cur.cumHires} / ${meta.totalHires} partner hires`;

      const denom = Math.max(1, Number(meta.peakActiveLabel));
      document.getElementById('chrono-bar-t0-val').textContent = `${Math.round(cur.t0)} people`;
      document.getElementById('chrono-bar-t0').style.transform =
        `scaleX(${Math.min(1, cur.t0 / denom).toFixed(3)})`;

      document.getElementById('chrono-bar-r50-val').textContent = `${Math.round(cur.r50)} people`;
      document.getElementById('chrono-bar-r50').style.transform =
        `scaleX(${Math.min(1, cur.r50 / denom).toFixed(3)})`;

      document.getElementById('chrono-bar-f100-val').textContent = `${Math.round(cur.f100)} people`;
      document.getElementById('chrono-bar-f100').style.transform =
        `scaleX(${Math.min(1, cur.f100 / denom).toFixed(3)})`;

      document.getElementById('chrono-eq-summary').textContent =
        `Eff FTE = ${Math.round(cur.f100)} + 0.5(${Math.round(cur.r50)}) = ${cur.eff.toFixed(1)} × ${cur.rate.toFixed(2)} acc/d/eff = ${fmtInt(cur.dailyAccepted)} accepted/day`;

      renderSVG();
      renderLedger();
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
      const rawWk = Math.round(((svgX - 178) / 614) * 25);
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

    renderState();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderChronologyTab);
  } else {
    renderChronologyTab();
  }
})();
