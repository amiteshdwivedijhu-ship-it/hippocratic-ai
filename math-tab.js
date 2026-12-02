(function () {
  'use strict';

  const SEGMENTS = {
    text: {
      key: 'text',
      name: 'Text',
      sharePct: '55%',
      avgDaily: '4,400 / day',
      sixMoShort: '550K',
      pillLabel: 'Text · 55%',
      dailyAccepted: '6,600 / day',
      sixMoAccepted: '12K × 55% · 550K in 6 mo',
      yieldPct: '90%',
      reworkNote: '10% redone',
      dailyAttempts: '7,333 / day',
      sixMoAttempts: '611K attempts',
      plans: {
        A: {
          mins: '6.6 min',
          people: '134 people',
          unitCost: '$7.33 / item',
          sixMoCost: '$4.03M (6 mo)',
          howLine: 'Read full dialogue from scratch (6.0m) + 10% blind QA (0.6m) = 6.6 min per attempt.'
        },
        B: {
          mins: '1.8 min',
          people: '37 people',
          unitCost: '$2.00 / item',
          sixMoCost: '$1.14M (6 mo)',
          howLine: '60% confident items auto-pass (0m) + 40% unsure human check (1.2m) + 10% blind QA (0.6m) = 1.8 min.'
        },
        Bp: {
          mins: '2.4 min',
          people: '49 people',
          unitCost: '$2.67 / item',
          sixMoCost: '$1.51M (6 mo)',
          howLine: '40% auto-pass (0m) + 60% unsure human check (1.8m) + 10% blind QA (0.6m) = 2.4 min.'
        },
        C: {
          mins: '1.05 min',
          people: '21 people',
          unitCost: '$1.17 / item',
          sixMoCost: '$0.75M (6 mo)',
          howLine: '75% auto-pass from Month 3 (0m) + 25% unsure check (0.75m) + 5% blind QA (0.30m) = 1.05 min.'
        }
      }
    },
    audio: {
      key: 'audio',
      name: 'Audio',
      sharePct: '30%',
      avgDaily: '2,400 / day',
      sixMoShort: '300K',
      pillLabel: 'Audio · 30%',
      dailyAccepted: '3,600 / day',
      sixMoAccepted: '12K × 30% · 300K in 6 mo',
      yieldPct: '85%',
      reworkNote: '15% redone',
      dailyAttempts: '4,235 / day',
      sixMoAttempts: '353K attempts',
      plans: {
        A: {
          mins: '22.0 min',
          people: '259 people',
          unitCost: '$25.88 / item',
          sixMoCost: '$7.76M (6 mo)',
          howLine: 'Listen to full 5-min call at 4× edit ratio (20.0m) + 10% blind QA (2.0m) = 22.0 min.'
        },
        B: {
          mins: '10.1 min',
          people: '119 people',
          unitCost: '$11.88 / item',
          sixMoCost: '$3.63M (6 mo)',
          howLine: '85% span-check on 20% diffs + drug/dose/lab (5.1m) + 15% full listen (3.0m) + 10% QA (2.0m) = 10.1 min.'
        },
        Bp: {
          mins: '15.0 min',
          people: '176 people',
          unitCost: '$17.65 / item',
          sixMoCost: '$5.33M (6 mo)',
          howLine: 'Noisier calls: 70% span-check on 40% diffs (7.0m) + 30% full listen (6.0m) + 10% QA (2.0m) = 15.0 min.'
        },
        C: {
          mins: '6.1 min',
          people: '72 people',
          unitCost: '$7.18 / item',
          sixMoCost: '$2.43M (6 mo)',
          howLine: '50% clean audio auto-pass (0m) + 35% span-check (2.1m) + 15% full listen (3.0m) + 5% QA (1.0m) = 6.1 min.'
        }
      }
    },
    clinical: {
      key: 'clinical',
      name: 'Clinical',
      sharePct: '15%',
      avgDaily: '1,200 / day',
      sixMoShort: '150K',
      pillLabel: 'Clinical · 15%',
      dailyAccepted: '1,800 / day',
      sixMoAccepted: '12K × 15% · 150K in 6 mo',
      yieldPct: '80%',
      reworkNote: '20% redone',
      dailyAttempts: '2,250 / day',
      sixMoAttempts: '188K attempts',
      plans: {
        A: {
          mins: '27.5 min',
          people: '172 people',
          unitCost: '$34.38 + $9.66 RN',
          sixMoCost: '$5.16M + $1.45M RN',
          howLine: 'Full transcript listen (20.0m) + safety screen (5.0m) + 10% QA (2.5m) = 27.5 min. Never auto-passed.'
        },
        B: {
          mins: '13.6 min',
          people: '85 people',
          unitCost: '$17.00 + $9.66 RN',
          sixMoCost: '$2.59M + $1.45M RN',
          howLine: 'Dual-ASR transcript check (8.1m) + trigger screen (3.0m) + 10% QA (2.5m) = 13.6 min. Never auto-passed.'
        },
        Bp: {
          mins: '18.5 min',
          people: '116 people',
          unitCost: '$23.13 + $9.66 RN',
          sixMoCost: '$3.49M + $1.45M RN',
          howLine: 'Noisier transcript check (13.0m) + trigger screen (3.0m) + 10% QA (2.5m) = 18.5 min. Never auto-passed.'
        },
        C: {
          mins: '13.6 min',
          people: '85 people',
          unitCost: '$17.00 + $9.66 RN',
          sixMoCost: '$2.59M + $1.45M RN',
          howLine: 'Unchanged from Model-First (13.6 min + 24 nurses): clinical safety is never auto-passed.'
        }
      }
    }
  };

  const PLANS = {
    A: { key: 'A', label: 'All-Human ($25.2M)' },
    B: { key: 'B', label: 'Model-First ($13.3M)' },
    Bp: { key: 'Bp', label: 'Pessimistic ($17.2M)' },
    C: { key: 'C', label: '+Audio Auto-Pass ($11.7M)' }
  };

  function renderMathTab() {
    const root = document.getElementById('view-math');
    if (!root) return;

    let activeSeg = 'text';
    let activePlan = 'B';

    root.innerHTML = `
      <!-- =========================================================
           FIGURE 1: ONE CURRENCY — PRODUCTIVE MINUTES
      ========================================================== -->
      <div class="glass-panel p-5 sm:p-6 space-y-4">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 class="text-lg font-bold text-[var(--foreground)]">One Currency: Productive Minutes</h2>
            <p class="text-xs sm:text-sm text-[var(--muted-foreground)]">Every headcount and dollar number comes from two conversions.</p>
          </div>
          <span class="glass-pill rounded-full px-3.5 py-1 text-xs font-bold mono-num text-[var(--primary)]">
            1 Productive Min = $1.00
          </span>
        </div>

        <div class="glass-subtle p-3">
          <svg viewBox="0 0 880 202" class="w-full h-auto block" role="img" aria-label="Infographic showing how 1 reviewer's 360 productive minutes per day acts as the denominator for both headcount (86,600 daily work minutes divided by 360 equals 241 producers) and unit cost ($360 daily bill divided by 360 minutes equals $1.00 per productive minute)">
            <!-- ==================== LEFT: MINUTES -> PEOPLE ==================== -->
            <text x="16" y="22" font-size="13.5" font-weight="700" fill="var(--foreground)">1. Minutes → People (Workload ÷ 1 Person's Capacity)</text>

            <!-- Top Shift Supply Bar -->
            <rect x="16" y="34" width="294" height="44" rx="8" fill="var(--primary)" />
            <text x="163" y="53" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--primary-foreground)">1 Reviewer = 6h Productive (360 min)</text>
            <text x="163" y="70" text-anchor="middle" font-size="11.5" fill="var(--primary-foreground)" opacity="0.9">75% of 8h paid shift</text>

            <rect x="316" y="34" width="108" height="44" rx="8" fill="var(--glass-surface-strong)" stroke="var(--border-hairline)" stroke-width="1.5" />
            <text x="370" y="53" text-anchor="middle" font-size="12" font-weight="700" fill="var(--muted-foreground)">2h (120m)</text>
            <text x="370" y="70" text-anchor="middle" font-size="11.5" fill="var(--muted-foreground)">Breaks &amp; QA</text>

            <!-- Arrow specifically from 360-min bar into the DENOMINATOR box -->
            <path d="M 218 78 L 218 110" fill="none" stroke="var(--primary)" stroke-width="2" />
            <polygon points="213,106 223,106 218,115" fill="var(--primary)" />

            <!-- Bottom 3-Box Equation: [Workload] ÷ [360 min] = [241 Producers] -->
            <rect x="16" y="118" width="124" height="68" rx="10" fill="var(--glass-surface-strong)" stroke="var(--border-hairline)" stroke-width="1.5" />
            <text x="78" y="136" text-anchor="middle" font-size="10" font-weight="700" fill="var(--muted-foreground)">DAILY WORKLOAD</text>
            <text x="78" y="156" text-anchor="middle" font-size="14" font-weight="800" fill="var(--foreground)">86,600 min</text>
            <text x="78" y="174" text-anchor="middle" font-size="10.5" fill="var(--muted-foreground)">All 3 streams @ peak</text>

            <text x="150" y="158" text-anchor="middle" font-size="17" font-weight="800" fill="var(--muted-foreground)">÷</text>

            <rect x="160" y="118" width="116" height="68" rx="10" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.75" />
            <text x="218" y="136" text-anchor="middle" font-size="10" font-weight="700" fill="var(--primary)">1 PERSON / DAY</text>
            <text x="218" y="156" text-anchor="middle" font-size="14.5" font-weight="800" fill="var(--primary)">360 min</text>
            <text x="218" y="174" text-anchor="middle" font-size="10.5" fill="var(--foreground)">6h productive shift</text>

            <text x="286" y="158" text-anchor="middle" font-size="17" font-weight="800" fill="var(--muted-foreground)">=</text>

            <rect x="296" y="118" width="128" height="68" rx="10" fill="var(--primary)" />
            <text x="360" y="136" text-anchor="middle" font-size="10" font-weight="700" fill="var(--primary-foreground)" opacity="0.9">TEAM NEEDED</text>
            <text x="360" y="156" text-anchor="middle" font-size="14" font-weight="800" fill="var(--primary-foreground)">241 Producers</text>
            <text x="360" y="174" text-anchor="middle" font-size="10" fill="var(--primary-foreground)" opacity="0.92">+39 QA + 24 RNs ≈ 300</text>

            <!-- Center Divider -->
            <line x1="440" y1="10" x2="440" y2="190" stroke="var(--border-hairline)" stroke-width="1.5" stroke-dasharray="4 4" />

            <!-- ==================== RIGHT: MINUTES -> DOLLARS ==================== -->
            <text x="456" y="22" font-size="13.5" font-weight="700" fill="var(--foreground)">2. Minutes → Dollars (Daily Bill ÷ Daily Output)</text>

            <!-- Top Inputs -->
            <rect x="456" y="34" width="198" height="44" rx="8" fill="var(--chart-1-soft)" stroke="var(--chart-1)" stroke-width="1.5" />
            <text x="555" y="53" text-anchor="middle" font-size="12" font-weight="700" fill="var(--chart-1)">$30/h × 1.5 = $45/h × 8h</text>
            <text x="555" y="70" text-anchor="middle" font-size="11.5" fill="var(--foreground)">= $360 billed / person / day</text>

            <rect x="662" y="34" width="202" height="44" rx="8" fill="var(--glass-surface-strong)" stroke="var(--border-hairline)" stroke-width="1.5" />
            <text x="763" y="53" text-anchor="middle" font-size="12" font-weight="700" fill="var(--foreground)">Same 8h Shift × 75%</text>
            <text x="763" y="70" text-anchor="middle" font-size="11.5" fill="var(--muted-foreground)">= 360 productive min / day</text>

            <!-- Two clean arrows down into Numerator and Denominator -->
            <path d="M 517 78 L 517 110" fill="none" stroke="var(--chart-1)" stroke-width="2" />
            <polygon points="512,106 522,106 517,115" fill="var(--chart-1)" />

            <path d="M 678 78 L 678 110" fill="none" stroke="var(--muted-foreground)" stroke-width="1.75" />
            <polygon points="673,106 683,106 678,115" fill="var(--muted-foreground)" />

            <!-- Bottom 3-Box Equation: [$360/day] ÷ [360 min] = [$1.00/min] -->
            <rect x="456" y="118" width="122" height="68" rx="10" fill="var(--chart-1-soft)" stroke="var(--chart-1)" stroke-width="1.5" />
            <text x="517" y="136" text-anchor="middle" font-size="10" font-weight="700" fill="var(--chart-1)">1 PERSON'S BILL</text>
            <text x="517" y="156" text-anchor="middle" font-size="14" font-weight="800" fill="var(--foreground)">$360 / day</text>
            <text x="517" y="174" text-anchor="middle" font-size="10.5" fill="var(--muted-foreground)">8 paid hrs @ $45/h</text>

            <text x="589" y="158" text-anchor="middle" font-size="17" font-weight="800" fill="var(--muted-foreground)">÷</text>

            <rect x="600" y="118" width="118" height="68" rx="10" fill="var(--glass-surface-strong)" stroke="var(--border-hairline)" stroke-width="1.5" />
            <text x="659" y="136" text-anchor="middle" font-size="10" font-weight="700" fill="var(--muted-foreground)">1 PERSON / DAY</text>
            <text x="659" y="156" text-anchor="middle" font-size="14" font-weight="800" fill="var(--foreground)">360 min</text>
            <text x="659" y="174" text-anchor="middle" font-size="10.5" fill="var(--muted-foreground)">6h productive shift</text>

            <text x="728" y="158" text-anchor="middle" font-size="17" font-weight="800" fill="var(--muted-foreground)">=</text>

            <rect x="738" y="118" width="126" height="68" rx="10" fill="var(--success)" />
            <text x="801" y="136" text-anchor="middle" font-size="10" font-weight="700" fill="#FFFFFF" opacity="0.92">UNIT LABOR RATE</text>
            <text x="801" y="156" text-anchor="middle" font-size="14" font-weight="800" fill="#FFFFFF">$1.00 / min</text>
            <text x="801" y="174" text-anchor="middle" font-size="10" fill="#FFFFFF" opacity="0.92">10.1m item = $10.10</text>
          </svg>
        </div>

        <!-- Compact 4-Pill Rate Strip -->
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2 text-xs mono-num">
          <div class="glass-pill rounded-xl px-3 py-2 flex items-center justify-between gap-2">
            <span class="font-sans font-semibold text-[var(--foreground)]">Reviewer</span>
            <span class="font-bold text-[var(--primary)]">$45/hr · $1.00/min</span>
          </div>
          <div class="glass-pill rounded-xl px-3 py-2 flex items-center justify-between gap-2">
            <span class="font-sans font-semibold text-[var(--foreground)]">Lead / QA</span>
            <span class="font-bold text-[var(--link)]">$52.50/hr · $1.17/min</span>
          </div>
          <div class="glass-pill rounded-xl px-3 py-2 flex items-center justify-between gap-2">
            <span class="font-sans font-semibold text-[var(--foreground)]">Direct-Hire Nurse</span>
            <span class="font-bold text-[var(--success)]">$85.20/hr ($682/d)</span>
          </div>
          <div class="glass-pill rounded-xl px-3 py-2 flex items-center justify-between gap-2">
            <span class="font-sans font-semibold text-[var(--foreground)]">On-Call MD</span>
            <span class="font-bold text-[var(--warning)]">~$150/hr (Tier-2 MD +$2.2M)</span>
          </div>
        </div>

        <!-- Two Ultra-Short Lists -->
        <div class="pt-3 border-t border-[var(--border-hairline)] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div class="space-y-1">
            <div class="font-bold text-[var(--foreground)]">Assumed Constants</div>
            <div class="text-[var(--muted-foreground)] flex flex-wrap gap-x-4 gap-y-1 mono-num">
              <span>• 8h shift, 75% productive</span>
              <span>• $30 rev / $35 QA / $60 RN pay</span>
              <span>• 1.5× partner markup</span>
              <span>• 125 work days (25 wks)</span>
            </div>
          </div>
          <div class="md:border-l md:border-[var(--border-hairline)] md:pl-4 space-y-1">
            <div class="font-bold text-[var(--foreground)]">Measured in 4-Wk Pilot</div>
            <div class="text-[var(--muted-foreground)] flex flex-wrap gap-x-4 gap-y-1">
              <span>• Text auto-pass share</span>
              <span>• Gold error per task</span>
              <span>• Audio 4× listen ratio</span>
              <span>• Clinical flag &amp; rework %</span>
            </div>
          </div>
        </div>
      </div>

      <!-- =========================================================
           FIGURE 2: WHERE THE MINUTES DROP IN HALF
      ========================================================== -->
      <div class="glass-panel p-5 sm:p-6 space-y-4">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 class="text-lg font-bold text-[var(--foreground)]">Where the Minutes Drop in Half</h2>
            <p class="text-xs sm:text-sm text-[var(--muted-foreground)]">Human minutes per attempt before and after model pre-screening.</p>
          </div>
          <span class="text-xs font-semibold mono-num text-[var(--success)]">565 → 241 peak reviewers (-57%)</span>
        </div>

        <div class="glass-subtle p-3">
          <svg viewBox="0 0 880 250" class="w-full h-auto block" role="img" aria-label="Paired horizontal stacked bars comparing All-Human vs Model-First minutes per attempt across Text, Audio, and Clinical">
            <!-- Legend -->
            <rect x="172" y="10" width="11" height="11" rx="2.5" fill="var(--chart-4)" />
            <text x="188" y="20" font-size="13" fill="var(--muted-foreground)">All-Human work</text>

            <rect x="312" y="10" width="11" height="11" rx="2.5" fill="var(--primary)" />
            <text x="328" y="20" font-size="13" fill="var(--muted-foreground)">Model-First check</text>

            <rect x="468" y="10" width="11" height="11" rx="2.5" fill="var(--chart-1)" />
            <text x="484" y="20" font-size="13" fill="var(--muted-foreground)">Full listen / trigger screen</text>

            <rect x="670" y="10" width="11" height="11" rx="2.5" fill="var(--warning)" />
            <text x="686" y="20" font-size="13" fill="var(--muted-foreground)">10% Blind QA</text>

            <!-- Group 1: Text (18px per min) -->
            <text x="14" y="58" font-size="14" font-weight="700" fill="var(--foreground)">Text (55%)</text>
            <text x="14" y="76" font-size="13" fill="var(--muted-foreground)">6,600 / day</text>

            <rect x="172" y="40" width="108" height="20" rx="4" fill="var(--chart-4)" />
            <rect x="281" y="40" width="11" height="20" rx="3" fill="var(--warning)" />
            <text x="300" y="55" font-size="13" font-weight="600" fill="var(--muted-foreground)">6.6 min (134 people) · 6.0m read + 0.6m QA</text>

            <rect x="172" y="66" width="22" height="20" rx="4" fill="var(--primary)" />
            <rect x="195" y="66" width="11" height="20" rx="3" fill="var(--warning)" />
            <text x="214" y="81" font-size="13" font-weight="700" fill="var(--primary)">1.8 min (37 people, -73%)</text>
            <text x="405" y="81" font-size="13" fill="var(--muted-foreground)">60% auto-pass (0m) + 1.2m unsure + 0.6m QA</text>

            <line x1="14" y1="100" x2="866" y2="100" stroke="var(--border-hairline)" stroke-width="1" />

            <!-- Group 2: Audio -->
            <text x="14" y="130" font-size="14" font-weight="700" fill="var(--foreground)">Audio (30%)</text>
            <text x="14" y="148" font-size="13" fill="var(--muted-foreground)">3,600 / day</text>

            <rect x="172" y="112" width="360" height="20" rx="4" fill="var(--chart-4)" />
            <text x="352" y="127" text-anchor="middle" font-size="13" font-weight="600" fill="var(--primary-foreground)">20.0m full 5-min call @ 4×</text>
            <rect x="533" y="112" width="36" height="20" rx="3" fill="var(--warning)" />
            <text x="578" y="127" font-size="13" font-weight="600" fill="var(--muted-foreground)">22.0 min (259 people)</text>

            <rect x="172" y="138" width="92" height="20" rx="4" fill="var(--primary)" />
            <text x="218" y="153" text-anchor="middle" font-size="13" font-weight="700" fill="var(--primary-foreground)">5.1m</text>
            <rect x="265" y="138" width="54" height="20" rx="3" fill="var(--chart-1)" />
            <text x="292" y="153" text-anchor="middle" font-size="13" font-weight="700" fill="var(--primary-foreground)">3.0m</text>
            <rect x="320" y="138" width="36" height="20" rx="3" fill="var(--warning)" />
            <text x="366" y="153" font-size="13" font-weight="700" fill="var(--primary)">10.1 min (119 people, -54%)</text>
            <text x="566" y="153" font-size="13" fill="var(--muted-foreground)">20% diffs + meds + 15% full</text>

            <line x1="14" y1="172" x2="866" y2="172" stroke="var(--border-hairline)" stroke-width="1" />

            <!-- Group 3: Clinical -->
            <text x="14" y="202" font-size="14" font-weight="700" fill="var(--foreground)">Clinical (15%)</text>
            <text x="14" y="220" font-size="13" font-weight="600" fill="var(--error)">Never auto-pass</text>

            <rect x="172" y="184" width="360" height="20" rx="4" fill="var(--chart-4)" />
            <text x="352" y="199" text-anchor="middle" font-size="13" font-weight="600" fill="var(--primary-foreground)">20.0m transcript</text>
            <rect x="533" y="184" width="90" height="20" rx="3" fill="var(--chart-2)" />
            <text x="578" y="199" text-anchor="middle" font-size="13" font-weight="600" fill="var(--primary-foreground)">5.0m</text>
            <rect x="624" y="184" width="45" height="20" rx="3" fill="var(--warning)" />
            <text x="678" y="199" font-size="13" font-weight="600" fill="var(--muted-foreground)">27.5 min (172 people)</text>

            <rect x="172" y="210" width="146" height="20" rx="4" fill="var(--primary)" />
            <text x="245" y="225" text-anchor="middle" font-size="13" font-weight="700" fill="var(--primary-foreground)">8.1m transcript</text>
            <rect x="319" y="210" width="54" height="20" rx="3" fill="var(--chart-1)" />
            <text x="346" y="225" text-anchor="middle" font-size="13" font-weight="700" fill="var(--primary-foreground)">3.0m</text>
            <rect x="374" y="210" width="45" height="20" rx="3" fill="var(--warning)" />
            <text x="428" y="225" font-size="13" font-weight="700" fill="var(--primary)">13.6 min (85 people, -51%)</text>
            <text x="620" y="225" font-size="13" fill="var(--muted-foreground)">+3m trigger screen + 24 RNs</text>
          </svg>
        </div>
      </div>

      <!-- =========================================================
           FIGURE 3: INTERACTIVE VISUAL 5-STEP EQUATION STRIP
      ========================================================== -->
      <div class="glass-panel p-5 sm:p-6 space-y-4">
        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <h2 class="text-lg font-bold text-[var(--foreground)]">Interactive 5-Step Staffing &amp; Unit-Cost Calculator</h2>
            <p class="text-xs sm:text-sm text-[var(--muted-foreground)]">Click any work type or plan to see the exact arithmetic.</p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <div class="flex flex-wrap gap-1.5" role="group" aria-label="Work type">
              ${Object.values(SEGMENTS).map((s) => `
                <button type="button" data-mseg="${s.key}" class="mseg-pill smooth-ctrl px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer min-h-[38px] num-tabular">
                  ${s.pillLabel}
                </button>
              `).join('')}
            </div>
            <span class="hidden sm:inline text-[var(--border-hairline)]">|</span>
            <div class="flex flex-wrap gap-1.5" role="group" aria-label="Operating plan">
              ${Object.values(PLANS).map((p) => `
                <button type="button" data-mplan="${p.key}" class="mplan-pill smooth-ctrl px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer min-h-[38px] num-tabular">
                  ${p.label}
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- 5-Block Horizontal Visual Equation -->
        <div class="flex flex-col xl:flex-row items-stretch xl:items-center gap-2 text-xs">
          <div class="glass-subtle p-3.5 flex-1 space-y-0.5">
            <div class="text-[var(--muted-foreground)]">Peak daily target</div>
            <div id="meq-acc" class="text-xl font-extrabold mono-num text-[var(--foreground)]">6,600 / day</div>
            <div id="meq-acc-sub" class="mono-num text-[var(--muted-foreground)]">12K × 55% · 550K in 6 mo</div>
          </div>

          <div class="flex items-center justify-center text-base font-extrabold mono-num text-[var(--muted-foreground)] px-1">÷</div>

          <div class="glass-subtle p-3.5 flex-1 space-y-0.5">
            <div class="text-[var(--muted-foreground)]">Pass 1st time</div>
            <div id="meq-yield" class="text-xl font-extrabold mono-num text-[var(--foreground)]">90%</div>
            <div id="meq-yield-sub" class="mono-num text-[var(--muted-foreground)]">10% redone</div>
          </div>

          <div class="flex items-center justify-center text-base font-extrabold mono-num text-[var(--muted-foreground)] px-1">=</div>

          <div class="glass-subtle p-3.5 flex-1 space-y-0.5">
            <div class="text-[var(--muted-foreground)]">Total attempts</div>
            <div id="meq-att" class="text-xl font-extrabold mono-num text-[var(--foreground)]">7,333 / day</div>
            <div id="meq-att-sub" class="mono-num text-[var(--muted-foreground)]">611K attempts</div>
          </div>

          <div class="flex items-center justify-center text-base font-extrabold mono-num text-[var(--muted-foreground)] px-1">×</div>

          <div class="glass-subtle p-3.5 flex-1 space-y-0.5">
            <div class="text-[var(--muted-foreground)]">Human time each</div>
            <div id="meq-min" class="text-xl font-extrabold mono-num text-[var(--primary)]">1.8 min</div>
            <div class="mono-num text-[var(--muted-foreground)]">÷ 360 min / day</div>
          </div>

          <div class="flex items-center justify-center text-base font-extrabold mono-num text-[var(--primary)] px-1">=</div>

          <div class="glass-subtle p-3.5 flex-[1.2] space-y-0.5" style="border-color: var(--primary);">
            <div class="font-semibold text-[var(--primary)]">Peak reviewers</div>
            <div id="meq-hc" class="text-xl sm:text-2xl font-extrabold mono-num text-[var(--primary)]">37 people</div>
            <div id="meq-cost" class="mono-num font-semibold text-[var(--foreground)]">$2.00 / item · $1.14M</div>
          </div>
        </div>

        <div id="meq-how" class="text-xs text-[var(--muted-foreground)] px-1"></div>

        <!-- Inline Peak-Target Justification Strip + Expandable Area-Balance Visual -->
        <div class="glass-subtle px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-[var(--muted-foreground)]">
            <span class="font-bold text-[var(--foreground)]">Why <span id="meq-why-num" class="mono-num text-[var(--primary)]">6,600 / day</span>?</span>
            <span class="mono-num">First 60d ramp: <strong class="text-[var(--foreground)]">~280K done</strong></span>
            <span>→</span>
            <span class="mono-num">720K left in ~65d = <strong class="text-[var(--foreground)]">12K/day full speed</strong></span>
            <span>→</span>
            <span class="mono-num">× <span id="meq-why-share">55% Text</span> = <strong id="meq-why-res" class="text-[var(--primary)]">6,600 / day</strong></span>
          </div>
          <button id="meq-peak-toggle" type="button" aria-expanded="false" aria-controls="meq-peak-drawer" class="smooth-ctrl inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] text-xs font-semibold text-[var(--link)] hover:border-[var(--primary)] cursor-pointer shrink-0">
            <span>Why 12K/day, not 8K avg?</span>
            <svg id="meq-peak-chevron" class="smooth-ctrl" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>

        <div id="meq-peak-drawer" class="hidden glass-subtle p-4">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div class="lg:col-span-7 space-y-2">
              <div class="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                <span class="font-bold text-[var(--foreground)]">Slow Start Means Faster Finish (12K/day vs 8K avg)</span>
                <span class="text-[var(--muted-foreground)]">280K in first 60d + 720K in last 65d = 1M</span>
              </div>
              <svg viewBox="0 0 470 132" class="w-full h-auto block" role="img" aria-label="Area balance diagram showing why slow early ramp weeks require a 12K per day peak pace">
                <!-- Y axis & grid -->
                <line x1="46" y1="16" x2="46" y2="104" stroke="var(--border-hairline)" stroke-width="1.5" />
                <line x1="46" y1="104" x2="452" y2="104" stroke="var(--border-hairline)" stroke-width="1.5" />
                <line x1="46" y1="48" x2="452" y2="48" stroke="var(--muted-foreground)" stroke-width="1.5" stroke-dasharray="5 4" />

                <text x="38" y="24" text-anchor="end" font-size="13" fill="var(--muted-foreground)">12K</text>
                <text x="38" y="52" text-anchor="end" font-size="13" fill="var(--muted-foreground)">8K</text>
                <text x="38" y="108" text-anchor="end" font-size="13" fill="var(--muted-foreground)">0</text>

                <text x="46" y="124" text-anchor="middle" font-size="13" fill="var(--muted-foreground)">Wk 0</text>
                <text x="144" y="124" text-anchor="middle" font-size="13" fill="var(--muted-foreground)">Wk 6</text>
                <text x="242" y="124" text-anchor="middle" font-size="13" fill="var(--muted-foreground)">Wk 12</text>
                <text x="452" y="124" text-anchor="end" font-size="13" fill="var(--muted-foreground)">Wk 25</text>

                <!-- Early shortfall area below 8K avg (Wk 0 to Wk 9) -->
                <polygon points="46,48 193,48 144,93 46,104" fill="var(--warning-soft)" />
                <!-- Catch-up area above 8K avg (Wk 9 to Wk 25) -->
                <polygon points="193,48 242,20 452,20 452,48" fill="var(--primary-soft)" />

                <!-- Actual daily pace curve -->
                <polyline points="46,104 144,93 193,48 242,20 452,20" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linejoin="round" />

                <text x="52" y="63" font-size="13" font-weight="600" fill="var(--warning)">Slow start (280K)</text>
                <text x="336" y="39" text-anchor="middle" font-size="13" font-weight="700" fill="var(--primary)">720K left → 12K/d pace</text>
              </svg>
            </div>

            <div class="lg:col-span-5 space-y-2.5 text-xs">
              <div class="rounded-xl p-3 border border-[var(--primary)] space-y-0.5" style="background: var(--glass-surface-strong);">
                <div id="meq-svg-peak" class="text-sm font-bold text-[var(--primary)]">Peak: 6,600 / day → Sets team size</div>
                <div id="meq-svg-avg" class="text-[var(--muted-foreground)]">Must staff for peak, not 4,400 / day avg</div>
              </div>
              <div class="rounded-xl p-3 border border-[var(--success)] space-y-0.5" style="background: var(--glass-surface-strong);">
                <div id="meq-svg-sixmo" class="text-sm font-bold text-[var(--success)]">6-mo total: 550K items → Sets budget</div>
                <div class="text-[var(--muted-foreground)]">You pay for items labeled across the 6 months</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Compact Clickable 4-Plan Comparison Table -->
        <div class="pt-3 border-t border-[var(--border-hairline)] overflow-x-auto">
          <table class="w-full text-xs border-collapse min-w-[640px]">
            <thead>
              <tr class="border-b border-[var(--border-hairline)] text-left text-[var(--muted-foreground)]">
                <th class="py-2 pr-3 font-semibold">Work Stream</th>
                <th class="py-2 px-3 font-semibold">All-Human</th>
                <th class="py-2 px-3 font-bold text-[var(--primary)]">Model-First (Plan)</th>
                <th class="py-2 px-3 font-semibold text-[var(--warning)]">Pessimistic</th>
                <th class="py-2 pl-3 font-semibold">+Audio Auto-Pass</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--border-hairline)] mono-num">
              <tr class="hover:bg-[var(--primary-soft)] smooth-ctrl">
                <td class="py-2.5 pr-3 font-sans font-bold text-[var(--foreground)]">Text (55%)</td>
                <td class="py-2.5 px-3 cursor-pointer" data-jump-eq="text:A">6.6m · 134 · $7.33</td>
                <td class="py-2.5 px-3 cursor-pointer font-bold text-[var(--primary)]" data-jump-eq="text:B">1.8m · 37 · $2.00</td>
                <td class="py-2.5 px-3 cursor-pointer text-[var(--warning)]" data-jump-eq="text:Bp">2.4m · 49 · $2.67</td>
                <td class="py-2.5 pl-3 cursor-pointer" data-jump-eq="text:C">1.05m · 21 · $1.17</td>
              </tr>
              <tr class="hover:bg-[var(--primary-soft)] smooth-ctrl">
                <td class="py-2.5 pr-3 font-sans font-bold text-[var(--foreground)]">Audio (30%)</td>
                <td class="py-2.5 px-3 cursor-pointer" data-jump-eq="audio:A">22.0m · 259 · $25.88</td>
                <td class="py-2.5 px-3 cursor-pointer font-bold text-[var(--primary)]" data-jump-eq="audio:B">10.1m · 119 · $11.88</td>
                <td class="py-2.5 px-3 cursor-pointer text-[var(--warning)]" data-jump-eq="audio:Bp">15.0m · 176 · $17.65</td>
                <td class="py-2.5 pl-3 cursor-pointer" data-jump-eq="audio:C">6.1m · 72 · $7.18</td>
              </tr>
              <tr class="hover:bg-[var(--primary-soft)] smooth-ctrl">
                <td class="py-2.5 pr-3 font-sans font-bold text-[var(--foreground)]">Clinical (15%)</td>
                <td class="py-2.5 px-3 cursor-pointer" data-jump-eq="clinical:A">27.5m · 172 · $34.38</td>
                <td class="py-2.5 px-3 cursor-pointer font-bold text-[var(--primary)]" data-jump-eq="clinical:B">13.6m · 85 · $17.00</td>
                <td class="py-2.5 px-3 cursor-pointer text-[var(--warning)]" data-jump-eq="clinical:Bp">18.5m · 116 · $23.13</td>
                <td class="py-2.5 pl-3 cursor-pointer" data-jump-eq="clinical:C">13.6m · 85 · $17.00</td>
              </tr>
              <tr class="font-bold border-t-2 border-[var(--border-hairline)]">
                <td class="py-2.5 pr-3 font-sans text-[var(--foreground)]">Peak Team (+Leads/QA + 24 RNs)</td>
                <td class="py-2.5 px-3 text-[var(--foreground)]">675 people ($25.2M)</td>
                <td class="py-2.5 px-3 text-[var(--primary)]">300 people ($13.3M)</td>
                <td class="py-2.5 px-3 text-[var(--warning)]">~420 people ($17.2M)</td>
                <td class="py-2.5 pl-3 text-[var(--foreground)]">235 people ($11.7M)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- =========================================================
           FIGURE 4: VISUAL NURSE TIERING FUNNEL SVG (172 -> 24 RNS)
      ========================================================== -->
      <div class="glass-panel p-5 sm:p-6 space-y-4">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 class="text-lg font-bold text-[var(--foreground)]">Why We Need 24 Direct-Hire Nurses Instead of 172</h2>
            <p class="text-xs sm:text-sm text-[var(--muted-foreground)]">Trained reviewers clean transcripts and flag triggers; nurses focus 100% on clinical judgment.</p>
          </div>
          <span class="text-xs font-bold mono-num text-[var(--success)]">Saves $3.2M before any AI</span>
        </div>

        <div class="glass-subtle p-3">
          <svg viewBox="0 0 880 185" class="w-full h-auto block" role="img" aria-label="Funnel showing 2,250 clinical attempts per day routing to 24 direct-hire nurses instead of 172 untiered nurses">
            <!-- Left Input Box -->
            <rect x="12" y="42" width="176" height="100" rx="12" fill="var(--glass-surface-strong)" stroke="var(--border-hairline)" stroke-width="1.5" />
            <text x="100" y="72" text-anchor="middle" font-size="17" font-weight="800" fill="var(--foreground)">2,250 / day</text>
            <text x="100" y="93" text-anchor="middle" font-size="13" font-weight="600" fill="var(--foreground)">Clinical attempts</text>
            <text x="100" y="112" text-anchor="middle" font-size="13" fill="var(--muted-foreground)">1,800 ÷ 80% yield</text>
            <text x="100" y="130" text-anchor="middle" font-size="13" font-weight="600" fill="var(--primary)">Tier 1 flags triggers</text>

            <!-- Split Curves -->
            <path d="M 188 72 C 212 72, 212 36, 236 36" fill="none" stroke="var(--warning)" stroke-width="2" />
            <path d="M 188 92 L 236 92" fill="none" stroke="var(--primary)" stroke-width="2" />
            <path d="M 188 112 C 212 112, 212 148, 236 148" fill="none" stroke="var(--chart-1)" stroke-width="2" stroke-dasharray="4 3" />

            <!-- Middle 3 Tier-2 Streams -->
            <rect x="236" y="12" width="340" height="48" rx="10" fill="var(--warning-soft)" stroke="var(--warning)" stroke-width="1.5" />
            <text x="250" y="33" font-size="13" font-weight="700" fill="var(--foreground)">30% Flagged (675/day)</text>
            <text x="250" y="51" font-size="13" fill="var(--muted-foreground)">9 min nurse review (40/day)</text>
            <text x="562" y="41" text-anchor="end" font-size="15" font-weight="800" fill="var(--warning)">16.9 RNs</text>

            <rect x="236" y="68" width="340" height="48" rx="10" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.5" />
            <text x="250" y="89" font-size="13" font-weight="700" fill="var(--foreground)">10% Unflagged Audit (158/d)</text>
            <text x="250" y="107" font-size="13" fill="var(--muted-foreground)">6 min safety check (60/day)</text>
            <text x="562" y="97" text-anchor="end" font-size="15" font-weight="800" fill="var(--primary)">2.6 RNs</text>

            <rect x="236" y="124" width="340" height="48" rx="10" fill="var(--chart-1-soft)" stroke="var(--chart-1)" stroke-width="1.5" />
            <text x="250" y="145" font-size="13" font-weight="700" fill="var(--foreground)">Guidelines &amp; Tie-Breakers</text>
            <text x="250" y="163" font-size="13" fill="var(--muted-foreground)">Fixed clinical core team</text>
            <text x="562" y="153" text-anchor="end" font-size="15" font-weight="800" fill="var(--chart-1)">+4.0 RNs</text>

            <!-- Merge Curves -->
            <path d="M 576 36 C 596 36, 596 54, 616 54" fill="none" stroke="var(--success)" stroke-width="2" />
            <path d="M 576 92 C 596 92, 596 64, 616 64" fill="none" stroke="var(--success)" stroke-width="2" />
            <path d="M 576 148 C 596 148, 596 74, 616 74" fill="none" stroke="var(--success)" stroke-width="2" />

            <!-- Right Outcome vs Untiered -->
            <rect x="616" y="12" width="252" height="96" rx="12" fill="var(--success-soft)" stroke="var(--success)" stroke-width="1.75" />
            <text x="742" y="40" text-anchor="middle" font-size="17" font-weight="800" fill="var(--success)">24 Direct-Hire RNs</text>
            <text x="742" y="61" text-anchor="middle" font-size="13" font-weight="600" fill="var(--foreground)">23.5 exact · $1.45M ($9.66/item)</text>
            <text x="742" y="81" text-anchor="middle" font-size="13" fill="var(--muted-foreground)">At 60% flag rate: 39 RNs</text>
            <text x="742" y="99" text-anchor="middle" font-size="13" fill="var(--muted-foreground)">$7.39 variable + $2.27 fixed</text>

            <rect x="616" y="118" width="252" height="54" rx="10" fill="var(--error-soft)" stroke="var(--error)" stroke-width="1.5" />
            <text x="742" y="141" text-anchor="middle" font-size="14" font-weight="800" fill="var(--error)">vs 172 RNs Untiered</text>
            <text x="742" y="161" text-anchor="middle" font-size="13" fill="var(--foreground)">Cuts clinical labor $9.8M → $6.6M</text>
          </svg>
        </div>
      </div>

      <!-- =========================================================
           FIGURE 5: COST BRIDGE WATERFALL ($25.2M -> $13.3M) & 2-BAR CHECK
      ========================================================== -->
      <div class="glass-panel p-5 sm:p-6 space-y-5">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 class="text-lg font-bold text-[var(--foreground)]">6-Month Cost Bridge: $25.2M → $13.3M (-47%)</h2>
            <p class="text-xs sm:text-sm text-[var(--muted-foreground)]">Spending $0.8M on engineering, APIs, and the 4-week pilot saves $12.7M in labor.</p>
          </div>
          <span class="glass-pill rounded-full px-3.5 py-1 text-xs font-bold mono-num text-[var(--success)]">
            Net Savings: -$11.9M
          </span>
        </div>

        <!-- SVG Waterfall Chart (y($0M)=186, 5.8px per $1M) -->
        <div class="glass-subtle p-3">
          <svg viewBox="0 0 880 230" class="w-full h-auto block" role="img" aria-label="Waterfall chart showing $25.2M All-Human stepping down to $13.3M Model-First">
            <!-- Gridlines -->
            <line x1="58" y1="186" x2="858" y2="186" stroke="var(--border-hairline)" stroke-width="1.5" />
            <line x1="58" y1="128" x2="858" y2="128" stroke="var(--border-hairline)" stroke-dasharray="3 3" />
            <line x1="58" y1="70" x2="858" y2="70" stroke="var(--border-hairline)" stroke-dasharray="3 3" />

            <text x="48" y="190" text-anchor="end" font-size="13" fill="var(--muted-foreground)">$0M</text>
            <text x="48" y="132" text-anchor="end" font-size="13" fill="var(--muted-foreground)">$10M</text>
            <text x="48" y="74" text-anchor="end" font-size="13" fill="var(--muted-foreground)">$20M</text>

            <!-- 1. All-Human ($25.22M -> top y=40, h=146) -->
            <rect x="78" y="40" width="76" height="146" rx="6" fill="var(--chart-4)" />
            <text x="116" y="31" text-anchor="middle" font-size="14" font-weight="800" fill="var(--foreground)">$25.2M</text>
            <text x="116" y="208" text-anchor="middle" font-size="13" font-weight="600" fill="var(--foreground)">All-Human</text>

            <line x1="154" y1="40" x2="190" y2="40" stroke="var(--border-hairline)" stroke-dasharray="3 3" />

            <!-- 2. Reviewers (-$9.59M: 25.22 -> 15.63, y=40..95, h=55) -->
            <rect x="190" y="40" width="76" height="55" rx="6" fill="var(--success)" />
            <text x="228" y="31" text-anchor="middle" font-size="13" font-weight="800" fill="var(--success)">-$9.6M</text>
            <text x="228" y="208" text-anchor="middle" font-size="13" fill="var(--muted-foreground)">Reviewers</text>

            <line x1="266" y1="95" x2="302" y2="95" stroke="var(--border-hairline)" stroke-dasharray="3 3" />

            <!-- 3. Leads & QA (-$1.59M: 15.63 -> 14.04, y=95..105, h=10) -->
            <rect x="302" y="95" width="76" height="10" rx="4" fill="var(--success)" />
            <text x="340" y="86" text-anchor="middle" font-size="13" font-weight="800" fill="var(--success)">-$1.6M</text>
            <text x="340" y="208" text-anchor="middle" font-size="13" fill="var(--muted-foreground)">Leads &amp; QA</text>

            <line x1="378" y1="105" x2="414" y2="105" stroke="var(--border-hairline)" stroke-dasharray="3 3" />

            <!-- 4. Training Ramp (-$1.54M: 14.04 -> 12.50, y=105..114, h=9) -->
            <rect x="414" y="105" width="76" height="9" rx="4" fill="var(--success)" />
            <text x="452" y="96" text-anchor="middle" font-size="13" font-weight="800" fill="var(--success)">-$1.5M</text>
            <text x="452" y="208" text-anchor="middle" font-size="13" fill="var(--muted-foreground)">Train Ramp</text>

            <line x1="490" y1="114" x2="526" y2="114" stroke="var(--border-hairline)" stroke-dasharray="3 3" />

            <!-- 5. Pipeline Eng (+$0.60M: 12.50 -> 13.10, y=110..114, h=5) -->
            <rect x="526" y="109" width="76" height="5" rx="2.5" fill="var(--link)" />
            <text x="564" y="100" text-anchor="middle" font-size="13" font-weight="800" fill="var(--link)">+$0.6M</text>
            <text x="564" y="208" text-anchor="middle" font-size="13" fill="var(--muted-foreground)">Pipeline Eng</text>

            <line x1="602" y1="109" x2="638" y2="109" stroke="var(--border-hairline)" stroke-dasharray="3 3" />

            <!-- 6. APIs & Pilot (+$0.18M: 13.10 -> 13.28, y=107..110, h=3) -->
            <rect x="638" y="106" width="76" height="4" rx="2" fill="var(--link)" />
            <text x="676" y="97" text-anchor="middle" font-size="13" font-weight="800" fill="var(--link)">+$0.2M</text>
            <text x="676" y="208" text-anchor="middle" font-size="13" fill="var(--muted-foreground)">APIs &amp; Pilot</text>

            <line x1="714" y1="109" x2="750" y2="109" stroke="var(--border-hairline)" stroke-dasharray="3 3" />

            <!-- 7. Model-First Total ($13.28M -> y=109..186, h=77) -->
            <rect x="750" y="109" width="84" height="77" rx="6" fill="var(--primary)" />
            <text x="792" y="98" text-anchor="middle" font-size="14" font-weight="800" fill="var(--primary)">$13.3M (-47%)</text>
            <text x="792" y="208" text-anchor="middle" font-size="13" font-weight="700" fill="var(--primary)">Model-First</text>
          </svg>
        </div>

        <!-- Bottom Split: Compact 8-Line Table + Visual 2-Bar Cross-Check -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div class="lg:col-span-7 overflow-x-auto">
            <table class="w-full text-xs border-collapse min-w-[480px]">
              <thead>
                <tr class="border-b border-[var(--border-hairline)] text-left text-[var(--muted-foreground)]">
                  <th class="py-2 pr-2 font-semibold">Budget Line</th>
                  <th class="py-2 px-2 text-right font-semibold">All-Human</th>
                  <th class="py-2 px-2 text-right font-bold text-[var(--primary)]">Model-First</th>
                  <th class="py-2 px-2 text-right font-semibold text-[var(--warning)]">Pessimistic</th>
                  <th class="py-2 pl-2 text-right font-semibold">+Audio Auto</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[var(--border-hairline)] mono-num">
                <tr><td class="py-2 pr-2 font-sans font-semibold">Reviewer labor ($45/h)</td><td class="py-2 px-2 text-right">$16.95M</td><td class="py-2 px-2 text-right font-bold text-[var(--primary)]">$7.36M</td><td class="py-2 px-2 text-right text-[var(--warning)]">$10.33M</td><td class="py-2 pl-2 text-right">$5.77M</td></tr>
                <tr><td class="py-2 pr-2 font-sans font-semibold">Leads, QA &amp; audits</td><td class="py-2 px-2 text-right">$2.97M</td><td class="py-2 px-2 text-right font-bold text-[var(--primary)]">$1.38M</td><td class="py-2 px-2 text-right text-[var(--warning)]">$1.87M</td><td class="py-2 pl-2 text-right">$1.27M</td></tr>
                <tr><td class="py-2 pr-2 font-sans font-semibold">Direct-hire nurses (24)</td><td class="py-2 px-2 text-right">$1.45M</td><td class="py-2 px-2 text-right font-bold text-[var(--primary)]">$1.45M</td><td class="py-2 px-2 text-right text-[var(--warning)]">$1.45M</td><td class="py-2 pl-2 text-right">$1.45M</td></tr>
                <tr><td class="py-2 pr-2 font-sans font-semibold">3-wk training ramp</td><td class="py-2 px-2 text-right">$2.75M</td><td class="py-2 px-2 text-right font-bold text-[var(--primary)]">$1.21M</td><td class="py-2 px-2 text-right text-[var(--warning)]">$1.69M</td><td class="py-2 pl-2 text-right">$0.97M</td></tr>
                <tr><td class="py-2 pr-2 font-sans font-semibold">Pipeline engineers</td><td class="py-2 px-2 text-right text-[var(--muted-foreground)]">$0.00M</td><td class="py-2 px-2 text-right font-bold text-[var(--primary)]">$0.60M</td><td class="py-2 px-2 text-right text-[var(--warning)]">$0.60M</td><td class="py-2 pl-2 text-right">$0.90M</td></tr>
                <tr><td class="py-2 pr-2 font-sans font-semibold">Model API calls</td><td class="py-2 px-2 text-right">$0.02M</td><td class="py-2 px-2 text-right font-bold text-[var(--primary)]">$0.10M</td><td class="py-2 px-2 text-right text-[var(--warning)]">$0.10M</td><td class="py-2 pl-2 text-right">$0.13M</td></tr>
                <tr><td class="py-2 pr-2 font-sans font-semibold">Tooling, mgmt &amp; MD</td><td class="py-2 px-2 text-right">$1.10M</td><td class="py-2 px-2 text-right font-bold text-[var(--primary)]">$1.10M</td><td class="py-2 px-2 text-right text-[var(--warning)]">$1.10M</td><td class="py-2 pl-2 text-right">$1.10M</td></tr>
                <tr><td class="py-2 pr-2 font-sans font-semibold">4-week dual pilot</td><td class="py-2 px-2 text-right text-[var(--muted-foreground)]">$0.00M</td><td class="py-2 px-2 text-right font-bold text-[var(--primary)]">$0.10M</td><td class="py-2 px-2 text-right text-[var(--warning)]">$0.10M</td><td class="py-2 pl-2 text-right">$0.10M</td></tr>
                <tr class="font-bold border-t-2 border-[var(--border-hairline)]">
                  <td class="py-2.5 pr-2 font-sans">6-Month Total</td>
                  <td class="py-2.5 px-2 text-right">$25.2M</td>
                  <td class="py-2.5 px-2 text-right text-[var(--primary)]">$13.3M</td>
                  <td class="py-2.5 px-2 text-right text-[var(--warning)]">$17.2M</td>
                  <td class="py-2.5 pl-2 text-right">$11.7M</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Visual 2-Bar Cross-Check -->
          <div class="lg:col-span-5 glass-subtle p-4 space-y-3.5 text-xs" style="border-color: var(--success);">
            <div class="flex items-center justify-between gap-2">
              <h3 class="text-sm font-bold text-[var(--foreground)]">Two Independent Checks Agree</h3>
              <span class="px-2.5 py-0.5 rounded-full font-bold mono-num" style="background: var(--success-soft); color: var(--success);">1.8% gap</span>
            </div>

            <div class="space-y-1">
              <div class="flex justify-between mono-num">
                <span class="font-sans font-semibold text-[var(--foreground)]">Bottom-Up Item Math</span>
                <span class="font-extrabold text-[var(--primary)]">$11.4M labor</span>
              </div>
              <div class="h-3 rounded-full overflow-hidden" style="background: var(--border-hairline);">
                <div class="h-full rounded-full bar-fill" style="transform: scaleX(1); background: var(--primary);"></div>
              </div>
              <div class="text-[var(--muted-foreground)] mono-num">$7.36M rev + $1.38M QA + $1.45M RN + $1.21M ramp</div>
            </div>

            <div class="space-y-1">
              <div class="flex justify-between mono-num">
                <span class="font-sans font-semibold text-[var(--foreground)]">Hiring Ramp Math</span>
                <span class="font-extrabold text-[var(--link)]">$11.2M labor</span>
              </div>
              <div class="h-3 rounded-full overflow-hidden" style="background: var(--border-hairline);">
                <div class="h-full rounded-full bar-fill" style="transform: scaleX(0.982); background: var(--link);"></div>
              </div>
              <div class="text-[var(--muted-foreground)] mono-num">~30,100 paid person-days × $393/day blended</div>
            </div>

            <p class="pt-2 border-t border-[var(--border-hairline)] text-[var(--muted-foreground)] leading-relaxed">
              Counting item minutes from the bottom up and simulating 45 hires/week from the top down land within <strong class="mono-num text-[var(--success)]">$0.2M (1.8%)</strong>.
            </p>
          </div>
        </div>
      </div>
    `;

    const segPills = root.querySelectorAll('.mseg-pill');
    const planPills = root.querySelectorAll('.mplan-pill');

    function updateEquation() {
      const seg = SEGMENTS[activeSeg];
      const pl = seg.plans[activePlan];

      segPills.forEach((btn) => {
        const isAct = btn.dataset.mseg === activeSeg;
        btn.style.backgroundColor = isAct ? 'var(--primary)' : 'var(--glass-subtle)';
        btn.style.color = isAct ? 'var(--primary-foreground)' : 'var(--foreground)';
        btn.style.borderColor = isAct ? 'var(--primary)' : 'var(--border-hairline)';
        btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
      });

      planPills.forEach((btn) => {
        const isAct = btn.dataset.mplan === activePlan;
        btn.style.backgroundColor = isAct ? 'var(--primary)' : 'var(--glass-subtle)';
        btn.style.color = isAct ? 'var(--primary-foreground)' : 'var(--foreground)';
        btn.style.borderColor = isAct ? 'var(--primary)' : 'var(--border-hairline)';
        btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
      });

      document.getElementById('meq-acc').textContent = seg.dailyAccepted;
      document.getElementById('meq-acc-sub').textContent = seg.sixMoAccepted;
      document.getElementById('meq-yield').textContent = seg.yieldPct;
      document.getElementById('meq-yield-sub').textContent = seg.reworkNote;
      document.getElementById('meq-att').textContent = seg.dailyAttempts;
      document.getElementById('meq-att-sub').textContent = seg.sixMoAttempts;
      document.getElementById('meq-min').textContent = pl.mins;
      document.getElementById('meq-hc').textContent = pl.people;
      document.getElementById('meq-cost').textContent = `${pl.unitCost} · ${pl.sixMoCost}`;
      document.getElementById('meq-how').textContent = pl.howLine;

      document.getElementById('meq-why-num').textContent = seg.dailyAccepted;
      document.getElementById('meq-why-share').textContent = `${seg.sharePct} ${seg.name}`;
      document.getElementById('meq-why-res').textContent = seg.dailyAccepted;
      document.getElementById('meq-svg-peak').textContent = `Peak: ${seg.dailyAccepted} → Sets team size`;
      document.getElementById('meq-svg-avg').textContent = `Must staff for peak, not ${seg.avgDaily} avg`;
      document.getElementById('meq-svg-sixmo').textContent = `6-mo total: ${seg.sixMoShort} items → Sets budget`;
    }

    const peakToggleBtn = document.getElementById('meq-peak-toggle');
    const peakDrawer = document.getElementById('meq-peak-drawer');
    const peakChevron = document.getElementById('meq-peak-chevron');
    if (peakToggleBtn && peakDrawer) {
      peakToggleBtn.addEventListener('click', () => {
        const isOpen = peakToggleBtn.getAttribute('aria-expanded') === 'true';
        const nextOpen = !isOpen;
        peakToggleBtn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
        peakDrawer.classList.toggle('hidden', !nextOpen);
        if (peakChevron) peakChevron.style.transform = nextOpen ? 'rotate(180deg)' : 'rotate(0deg)';
      });
    }

    segPills.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSeg = btn.dataset.mseg;
        updateEquation();
      });
    });

    planPills.forEach((btn) => {
      btn.addEventListener('click', () => {
        activePlan = btn.dataset.mplan;
        updateEquation();
      });
    });

    root.querySelectorAll('[data-jump-eq]').forEach((cell) => {
      cell.addEventListener('click', () => {
        const parts = cell.dataset.jumpEq.split(':');
        if (parts.length === 2 && SEGMENTS[parts[0]] && PLANS[parts[1]]) {
          activeSeg = parts[0];
          activePlan = parts[1];
          updateEquation();
        }
      });
    });

    updateEquation();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderMathTab);
  } else {
    renderMathTab();
  }
})();
