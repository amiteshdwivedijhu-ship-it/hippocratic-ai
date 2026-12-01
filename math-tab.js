(function () {
  'use strict';

  const TRACE_SEGMENTS = {
    text: {
      key: 'text',
      pillLabel: 'Text · 55%',
      name: 'Text Stream (55% Share · ~9 Task Types)',
      share: '55%',
      sixMoAccepted: '550,000',
      avgDailyAccepted: '4,400',
      peakDailyAccepted: '6,600',
      yieldPct: '90%',
      yieldDec: 0.90,
      sixMoAttempts: '611,111',
      reworkAttempts: '61,111',
      peakDailyAttempts: '7,333',
      peakDailyWithQA: '8,067',
      neverAutoPassed: false,
      scenarios: {
        A: {
          m: '6.60',
          aLead: '0.00',
          symbolicM: 'm = 6.0m full dialogue × (1 + 0.10 blind QA)',
          pluggedM: '6.00m + 0.60m QA = 6.60 min/attempt',
          auditNote: '0% auto-pass → 0.000 lead audit min/attempt',
          hcExact: '134.4',
          hcRounded: '134',
          hcCalc: '7,333.3 att/d × 6.60m = 48,400 prod min/d ÷ 360',
          unitCost: '$7.33',
          unitCalc: '(6.60m ÷ 0.90 yield) × $1.00/min = $7.33/accepted',
          unitExtra: 'No model pre-screen; 100% human dialogue read',
          schedFormula: '100% @ A (611,111 att × 6.60m ÷ 360)',
          prodDays: '11,204',
          prodCost: '$4.03M'
        },
        B: {
          m: '1.80',
          aLead: '0.135',
          symbolicM: 'm = p_auto(0) + (1 − p_auto)(3m unsure) + 0.10(6m QA)',
          pluggedM: '0.60(0) + 0.40(3.0m) + 0.10(6.0m) = 1.20 + 0.60 = 1.80 min/attempt',
          auditNote: '+ Lead auto-pass audit a_lead = 0.60 × 7.5% × 3m = 0.135 lead-m/att (+$0.18/acc)',
          hcExact: '36.7',
          hcRounded: '37',
          hcCalc: '7,333.3 att/d × 1.80m = 13,200 prod min/d ÷ 360',
          unitCost: '$2.00',
          unitCalc: '(1.80m ÷ 0.90 yield) × $1.00/min = $2.00/accepted',
          unitExtra: '+$0.18/accepted Lead audit (0.135m ÷ 0.90 × $1.167)',
          schedFormula: '1.5% @ A (168d) + 98.5% @ B (3,010d)',
          prodDays: '3,178',
          prodCost: '$1.14M'
        },
        Bp: {
          m: '2.40',
          aLead: '0.090',
          symbolicM: 'm = 0.40(0) + 0.60(3m unsure) + 0.10(6m QA)',
          pluggedM: '0.40(0) + 0.60(3.0m) + 0.10(6.0m) = 1.80 + 0.60 = 2.40 min/attempt',
          auditNote: '+ Lead auto-pass audit a_lead = 0.40 × 7.5% × 3m = 0.090 lead-m/att (+$0.12/acc)',
          hcExact: '48.9',
          hcRounded: '49',
          hcCalc: '7,333.3 att/d × 2.40m = 17,600 prod min/d ÷ 360',
          unitCost: '$2.67',
          unitCalc: '(2.40m ÷ 0.90 yield) × $1.00/min = $2.67/accepted',
          unitExtra: 'Downside: only 40% of text clears held-out gold bar',
          schedFormula: '1.5% @ A (168d) + 98.5% @ Bp (4,013d)',
          prodDays: '4,181',
          prodCost: '$1.51M'
        },
        C: {
          m: '1.05',
          aLead: '0.1125',
          symbolicM: 'm = 0.75(0) + 0.25(3m unsure) + 0.05(6m QA)',
          pluggedM: '0.75(0) + 0.25(3.0m) + 0.05(6.0m) = 0.75 + 0.30 = 1.05 min/attempt',
          auditNote: '+ Lead auto-pass audit a_lead = 0.75 × 5.0% × 3m = 0.1125 lead-m/att (+$0.15/acc)',
          hcExact: '21.4',
          hcRounded: '21',
          hcCalc: '7,333.3 att/d × 1.05m = 7,700 prod min/d ÷ 360',
          unitCost: '$1.17',
          unitCalc: '(1.05m ÷ 0.90 yield) × $1.00/min = $1.17/accepted',
          unitExtra: 'Month 3+ expansion after sustained gold stability',
          schedFormula: '1.5% A (168d) + 13.5% B (413d) + 85% C (1,515d)',
          prodDays: '2,096',
          prodCost: '$0.75M'
        }
      }
    },
    audio: {
      key: 'audio',
      pillLabel: 'Audio · 30%',
      name: 'Audio Stream (30% Share · 5m Call × R=4 = 20m Full Listen)',
      share: '30%',
      sixMoAccepted: '300,000',
      avgDailyAccepted: '2,400',
      peakDailyAccepted: '3,600',
      yieldPct: '85%',
      yieldDec: 0.85,
      sixMoAttempts: '352,941',
      reworkAttempts: '52,941',
      peakDailyAttempts: '4,235',
      peakDailyWithQA: '4,659',
      neverAutoPassed: false,
      scenarios: {
        A: {
          m: '22.00',
          aLead: '0.00',
          symbolicM: 'm = (5m call × R4) × (1 + 0.10 blind QA)',
          pluggedM: '20.00m full listen + 2.00m QA = 22.00 min/attempt',
          auditNote: '0% auto-pass; consumes 42% of all-human workforce on 30% of volume',
          hcExact: '258.8',
          hcRounded: '259',
          hcCalc: '4,235.3 att/d × 22.00m = 93,176 prod min/d ÷ 360',
          unitCost: '$25.88',
          unitCalc: '(22.00m ÷ 0.85 yield) × $1.00/min = $25.88/accepted',
          unitExtra: '18 attempts/day per reviewer at R=4 listen-and-edit ratio',
          schedFormula: '100% @ A (352,941 att × 22.00m ÷ 360)',
          prodDays: '21,569',
          prodCost: '$7.76M'
        },
        B: {
          m: '10.10',
          aLead: '0.00',
          symbolicM: 'm = 0.85[(0.20 × 5m × R4) + 2m med] + 0.15(20m) + 0.10(20m QA)',
          pluggedM: '0.85(4.0m diff + 2.0m drug/dose/lab) + 3.00m full + 2.00m QA = 5.10 + 3.00 + 2.00 = 10.10m',
          auditNote: '0% audio auto-pass in Plan B — every call heard on diffs + med spans (or in full)',
          hcExact: '118.8',
          hcRounded: '119',
          hcCalc: '4,235.3 att/d × 10.10m = 42,776 prod min/d ÷ 360',
          unitCost: '$11.88',
          unitCalc: '(10.10m ÷ 0.85 yield) × $1.00/min = $11.88/accepted',
          unitExtra: 'Saves $14.00/accepted (-54%) without auto-passing audio',
          schedFormula: '1.5% @ A (324d) + 98.5% @ B (9,753d)',
          prodDays: '10,077',
          prodCost: '$3.63M'
        },
        Bp: {
          m: '15.00',
          aLead: '0.00',
          symbolicM: 'm = 0.70[(0.40 × 5m × R4) + 2m med] + 0.30(20m) + 0.10(20m QA)',
          pluggedM: '0.70(8.0m diff + 2.0m med) + 6.00m fallback + 2.00m QA = 7.00 + 6.00 + 2.00 = 15.00m',
          auditNote: 'Noisy audio downside: 40% ASR disagreement span & 30% full-listen fallback',
          hcExact: '176.5',
          hcRounded: '176',
          hcCalc: '4,235.3 att/d × 15.00m = 63,529 prod min/d ÷ 360',
          unitCost: '$17.65',
          unitCalc: '(15.00m ÷ 0.85 yield) × $1.00/min = $17.65/accepted',
          unitExtra: '0% audio auto-pass preserved even in downside scenario',
          schedFormula: '1.5% @ A (324d) + 98.5% @ Bp (14,485d)',
          prodDays: '14,809',
          prodCost: '$5.33M'
        },
        C: {
          m: '6.10',
          aLead: '0.50',
          symbolicM: 'm = 0.50(0) + 0.35(6m span) + 0.15(20m full) + 0.05(20m QA)',
          pluggedM: '0.00 + 2.10m span + 3.00m full + 1.00m QA = 6.10 min/attempt',
          auditNote: '+ Lead auto-pass audit a_lead = 0.50 × 5.0% × 20m = 0.50 lead-m/att (+$0.69/acc)',
          hcExact: '71.8',
          hcRounded: '72',
          hcCalc: '4,235.3 att/d × 6.10m = 25,835 prod min/d ÷ 360',
          unitCost: '$7.18',
          unitCalc: '(6.10m ÷ 0.85 yield) × $1.00/min = $7.18/accepted',
          unitExtra: 'Deferred in Plan B: saves only -$1.6M all-in vs correlated ASR risk',
          schedFormula: '1.5% A (324d) + 13.5% B (1,337d) + 85% C (5,083d)',
          prodDays: '6,744',
          prodCost: '$2.43M'
        }
      }
    },
    clinical: {
      key: 'clinical',
      pillLabel: 'Clinical Tier 1 · 15%',
      name: 'Clinical Tier 1 Screening (15% Share · Never Auto-Passed)',
      share: '15%',
      sixMoAccepted: '150,000',
      avgDailyAccepted: '1,200',
      peakDailyAccepted: '1,800',
      yieldPct: '80%',
      yieldDec: 0.80,
      sixMoAttempts: '187,500',
      reworkAttempts: '37,500',
      peakDailyAttempts: '2,250',
      peakDailyWithQA: '2,475',
      neverAutoPassed: true,
      scenarios: {
        A: {
          m: '27.50',
          aLead: '0.00',
          symbolicM: 'm = (20m full listen + 5m safety Qs) × (1 + 0.10 QA)',
          pluggedM: '25.00m first pass + 2.50m blind QA = 27.50 min/attempt',
          auditNote: 'NEVER auto-passed · +$9.66/accepted Tier 2 Direct-Hire RN judgment',
          hcExact: '171.9',
          hcRounded: '172',
          hcCalc: '2,250.0 att/d × 27.50m = 61,875 prod min/d ÷ 360',
          unitCost: '$34.38',
          unitCalc: '(27.50m ÷ 0.80 yield) × $1.00/min = $34.38/accepted (Tier 1)',
          unitExtra: '+$9.66/accepted Tier 2 RN = $44.04/accepted combined clinical labor',
          schedFormula: '100% @ A (187,500 att × 27.50m ÷ 360)',
          prodDays: '14,323',
          prodCost: '$5.16M'
        },
        B: {
          m: '13.60',
          aLead: '0.00',
          symbolicM: 'm = 8.10m (audio transcript flow) + 3.00m trigger screen + 0.10(25m QA)',
          pluggedM: '8.10m Dual-ASR flow + 3.00m clinical trigger screen + 2.50m QA = 13.60 min/attempt',
          auditNote: 'NEVER auto-passed · Tier 1 can raise flags, never clear flags (+24 RNs Tier 2)',
          hcExact: '85.0',
          hcRounded: '85',
          hcCalc: '2,250.0 att/d × 13.60m = 30,600 prod min/d ÷ 360',
          unitCost: '$17.00',
          unitCalc: '(13.60m ÷ 0.80 yield) × $1.00/min = $17.00/accepted (Tier 1)',
          unitExtra: '+$9.66/accepted Tier 2 RN = $26.66/accepted combined clinical labor',
          schedFormula: '1.5% @ A (215d) + 98.5% @ B (6,977d)',
          prodDays: '7,192',
          prodCost: '$2.59M'
        },
        Bp: {
          m: '18.50',
          aLead: '0.00',
          symbolicM: 'm = 13.00m (noisy transcript flow) + 3.00m trigger screen + 0.10(25m QA)',
          pluggedM: '13.00m noisy Dual-ASR flow + 3.00m trigger screen + 2.50m QA = 18.50 min/attempt',
          auditNote: 'NEVER auto-passed · Tier 2 RNs remain 100% human clinical gate',
          hcExact: '115.6',
          hcRounded: '116',
          hcCalc: '2,250.0 att/d × 18.50m = 41,625 prod min/d ÷ 360',
          unitCost: '$23.13',
          unitCalc: '(18.50m ÷ 0.80 yield) × $1.00/min = $23.13/accepted (Tier 1)',
          unitExtra: '+$9.66/accepted Tier 2 RN = $32.79/accepted combined clinical labor',
          schedFormula: '1.5% @ A (215d) + 98.5% @ Bp (9,491d)',
          prodDays: '9,706',
          prodCost: '$3.49M'
        },
        C: {
          m: '13.60',
          aLead: '0.00',
          symbolicM: 'm = 8.10m (audio transcript flow) + 3.00m trigger screen + 0.10(25m QA)',
          pluggedM: '8.10m Dual-ASR flow + 3.00m trigger screen + 2.50m QA = 13.60m (identical to B)',
          auditNote: 'NEVER auto-passed even in Scenario C — clinical safety stays 100% human-screened',
          hcExact: '85.0',
          hcRounded: '85',
          hcCalc: '2,250.0 att/d × 13.60m = 30,600 prod min/d ÷ 360',
          unitCost: '$17.00',
          unitCalc: '(13.60m ÷ 0.80 yield) × $1.00/min = $17.00/accepted (Tier 1)',
          unitExtra: '+$9.66/accepted Tier 2 RN = $26.66/accepted (unchanged vs B)',
          schedFormula: '1.5% A (215d) + 13.5% B (956d) + 85% C (6,021d)',
          prodDays: '7,192',
          prodCost: '$2.59M'
        }
      }
    }
  };

  const SCENARIO_META = {
    A: {
      key: 'A',
      pillLabel: 'A · All-Human',
      fullTitle: 'Scenario A · All-Human Baseline',
      totalCost: '$25.2M',
      peakHC: '675',
      totalProdDays: '47,095d',
      totalProdDollars: '$16.95M',
      scheduleRule: '100% of 1,000,000 accepted items run at All-Human manual rates.'
    },
    B: {
      key: 'B',
      pillLabel: 'B · Model-First Plan',
      fullTitle: 'Scenario B · Model-First Plan (Recommended)',
      totalCost: '$13.3M',
      peakHC: '300',
      totalProdDays: '20,447d',
      totalProdDollars: '$7.36M',
      scheduleRule: 'Pre-Week-6 gate 1.5% (15K items) run at A rates; remaining 98.5% (985K items) run at B rates.'
    },
    Bp: {
      key: 'Bp',
      pillLabel: 'Bp · Pessimistic',
      fullTitle: 'Scenario Bp · Model-First Pessimistic Downside',
      totalCost: '$17.2M',
      peakHC: '~420',
      totalProdDays: '28,696d',
      totalProdDollars: '$10.33M',
      scheduleRule: 'Pre-Week-6 gate 1.5% (15K items) run at A rates; remaining 98.5% (985K items) run at Bp rates.'
    },
    C: {
      key: 'C',
      pillLabel: 'C · +Audio Auto-Pass',
      fullTitle: 'Scenario C · +50% Audio Auto-Pass (Deferred)',
      totalCost: '$11.7M',
      peakHC: '235',
      totalProdDays: '16,031d',
      totalProdDollars: '$5.77M',
      scheduleRule: '1.5% at A (pre-Wk 6) + 13.5% at B (Month 2) + 85.0% at C (Months 3–6); Clinical never auto-passed.'
    }
  };

  function renderMathTab() {
    const root = document.getElementById('view-math');
    if (!root) return;

    let activeSeg = 'text';
    let activeScen = 'B';

    root.innerHTML = `
      <!-- =========================================================
           SECTION A: THE UNIFYING PHYSICAL LAW
      ========================================================== -->
      <div class="glass-panel p-5 sm:p-6 space-y-5">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="space-y-1 max-w-3xl">
            <h2 class="text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="text-[var(--primary)] shrink-0" aria-hidden="true">
                <circle cx="12" cy="12" r="9"></circle>
                <polyline points="12 7 12 12 15.5 14"></polyline>
              </svg>
              <span>The Unifying Physical Law: Everything Is Human Minutes</span>
            </h2>
            <p class="text-xs sm:text-sm text-[var(--muted-foreground)] leading-relaxed">
              Every headcount and labor-dollar figure in the entire blueprint is a single physical quantity—<strong class="text-[var(--foreground)]">Total Productive Human Minutes</strong>—passed through two fixed conversion filters.
            </p>
          </div>
          <span class="glass-pill rounded-full px-3.5 py-1.5 text-xs font-semibold mono-num text-[var(--primary)]">
            <strong class="text-sm font-extrabold">1 Prod Min = $1.00</strong> @ 1.5× Markup
          </span>
        </div>

        <!-- Two Fixed Conversion Filters -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="glass-subtle p-4 space-y-2.5">
            <div class="flex items-baseline justify-between gap-2">
              <h3 class="text-sm font-bold text-[var(--foreground)]">Filter 1 · Shift Capacity → People</h3>
              <span class="text-xl font-extrabold mono-num text-[var(--primary)]">360 min/d</span>
            </div>
            <div class="mono-num text-xs sm:text-sm font-semibold text-[var(--foreground)] pt-2 border-t border-[var(--border-hairline)]">
              8 paid hrs × 60 min × 75% util = 360 productive min / reviewer-day
            </div>
            <div class="mono-num text-xs font-semibold text-[var(--link)]">
              Headcount = Daily Productive Minutes ÷ 360
            </div>
            <p class="text-xs text-[var(--muted-foreground)] leading-relaxed">
              The remaining 25% (<span class="mono-num">120 min/day</span>) absorbs daily calibration huddles, rubric updates, breaks, and task-queue switching.
            </p>
          </div>

          <div class="glass-subtle p-4 space-y-2.5" style="border-color: var(--primary);">
            <div class="flex items-baseline justify-between gap-2">
              <h3 class="text-sm font-bold text-[var(--primary)]">Filter 2 · Bill-Rate Cancelation → Dollars</h3>
              <span class="text-xl font-extrabold mono-num text-[var(--success)]">$1.00 / min</span>
            </div>
            <div class="mono-num text-xs sm:text-sm font-semibold text-[var(--foreground)] pt-2 border-t border-[var(--border-hairline)]">
              $30/h pay × 1.5 markup = $45/h billed = $360 / paid day ($0.75 / paid min)
            </div>
            <div class="mono-num text-xs font-semibold text-[var(--success)]">
              $360/day ÷ 360 prod min/day = $1.00 / productive min (or $(markup ÷ 1.50))
            </div>
            <p class="text-xs text-[var(--muted-foreground)] leading-relaxed">
              Dividing <span class="mono-num">$0.75/paid min</span> by <span class="mono-num">0.75</span> utilization cancels both <span class="mono-num">0.75</span> terms identically—so productive minutes equal dollars one-for-one at base markup.
            </p>
          </div>
        </div>

        <!-- 4 Labor Tiers Under the Same 360-Min Filter -->
        <div class="glass-subtle grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-hairline)] text-xs">
          <div class="p-3.5 space-y-1">
            <div class="font-bold text-[var(--foreground)]">Tier-1 Partner Reviewer</div>
            <div class="mono-num font-semibold text-[var(--primary)]">$1.000 / prod min</div>
            <div class="mono-num text-[var(--muted-foreground)]">$30/h × 1.5 = $45.00/h = $360.00/day</div>
          </div>
          <div class="p-3.5 space-y-1">
            <div class="font-bold text-[var(--foreground)]">Lead / QA / Auto-Pass Auditor</div>
            <div class="mono-num font-semibold text-[var(--link)]">$1.167 / prod min</div>
            <div class="mono-num text-[var(--muted-foreground)]">$35/h × 1.5 = $52.50/h = $420.00/day</div>
          </div>
          <div class="p-3.5 space-y-1">
            <div class="font-bold text-[var(--foreground)]">Direct-Hire W-2 Nurse (RN)</div>
            <div class="mono-num font-semibold text-[var(--success)]">$1.893 / prod min</div>
            <div class="mono-num text-[var(--muted-foreground)]">$60/h × 1.42 BLS ECEC = $85.20/h = $681.60/d</div>
          </div>
          <div class="p-3.5 space-y-1">
            <div class="font-bold text-[var(--foreground)]">On-Call Physician (MD)</div>
            <div class="mono-num font-semibold text-[var(--warning)]">~$150/h contract</div>
            <div class="mono-num text-[var(--muted-foreground)]">MD Tier 2 (~$213/h loaded) would add +$2.2M</div>
          </div>
        </div>

        <!-- 2-Column Split: Fixed Planning Constants vs Pilot-Measured Unknowns -->
        <div class="pt-4 border-t border-[var(--border-hairline)] grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
          <div class="space-y-2">
            <h3 class="text-sm font-bold text-[var(--foreground)] flex items-center gap-2">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="text-[var(--primary)] shrink-0" aria-hidden="true">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
              <span>Fixed Planning Constants (Structural Inputs)</span>
            </h3>
            <ul class="space-y-1.5 text-[var(--muted-foreground)] leading-relaxed">
              <li>• <strong class="text-[var(--foreground)] mono-num">8h paid shift · 75% utilization:</strong> <span class="mono-num">360</span> productive min / person-day across every hourly &amp; W-2 role.</li>
              <li>• <strong class="text-[var(--foreground)] mono-num">$30 / $35 / $60 base pay:</strong> Tier-1 reviewer / Lead &amp; QA / Direct-hire W-2 Registered Nurse.</li>
              <li>• <strong class="text-[var(--foreground)] mono-num">1.5× partner markup · 1.42× W-2 load:</strong> Staffing-partner overhead vs BLS ECEC employer benefit factor.</li>
              <li>• <strong class="text-[var(--foreground)] mono-num">125 working days (25 wks × 5d):</strong> <span class="mono-num">1,000,000+</span> accepted items (<span class="mono-num">8,000/d</span> avg; <span class="mono-num">12,000/d</span> steady peak).</li>
            </ul>
          </div>

          <div class="lg:border-l lg:border-[var(--border-hairline)] lg:pl-5 space-y-2">
            <h3 class="text-sm font-bold text-[var(--foreground)] flex items-center gap-2">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="text-[var(--warning)] shrink-0" aria-hidden="true">
                <path d="M10 2v7.31l-4.89 8.15A2 2 0 0 0 6.83 20.5h10.34a2 2 0 0 0 1.72-3.04L14 9.31V2"></path>
                <path d="M8.5 2h7"></path>
                <path d="M7 16h10"></path>
              </svg>
              <span>Pilot-Measured Unknowns (Measured in Weeks 1–4 Dual-Run)</span>
            </h3>
            <ul class="space-y-1.5 text-[var(--muted-foreground)] leading-relaxed">
              <li>• <strong class="text-[var(--foreground)]">Auto-pass % &amp; gold error rate:</strong> Share of Text tasks clearing Research's locked held-out gold bar (<span class="mono-num">60%</span> base vs <span class="mono-num">40%</span> downside).</li>
              <li>• <strong class="text-[var(--foreground)]">Human min / item:</strong> True dialogue read time &amp; audio listen-and-edit ratio (<span class="mono-num">R = 4</span> base vs <span class="mono-num">2.4–7</span> range).</li>
              <li>• <strong class="text-[var(--foreground)]">Clinical flag %:</strong> Share of clinical calls escalated by Tier-1 trigger screen to RNs (<span class="mono-num">30%</span> base vs <span class="mono-num">60%</span> stress test).</li>
              <li>• <strong class="text-[var(--foreground)]">First-pass yield % (Y):</strong> Share of attempts accepted without rework (<span class="mono-num">90%</span> Text · <span class="mono-num">85%</span> Audio · <span class="mono-num">80%</span> Clinical).</li>
            </ul>
          </div>
        </div>
      </div>

      <!-- =========================================================
           SECTION B: INTERACTIVE 6-STEP ALGEBRAIC TRACE EXPLORER
      ========================================================== -->
      <div class="glass-panel p-5 sm:p-6 space-y-5">
        <div class="space-y-3">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="space-y-1">
              <h2 class="text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="text-[var(--primary)] shrink-0" aria-hidden="true">
                  <polyline points="4 17 10 11 4 5"></polyline>
                  <line x1="12" y1="19" x2="20" y2="19"></line>
                </svg>
                <span>Interactive 6-Step Algebraic Trace Explorer</span>
              </h2>
              <p class="text-xs sm:text-sm text-[var(--muted-foreground)]">
                Select any work stream and operating design to trace the exact symbolic equation and plugged-in arithmetic from raw volume to 6-month cost.
              </p>
            </div>
            <div id="math-trace-active-badge" class="glass-pill rounded-full px-3 py-1.5 text-xs font-semibold mono-num text-[var(--foreground)]"></div>
          </div>

          <!-- Dual Interactive Pill Bars -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-1">
            <div class="lg:col-span-5 space-y-1.5">
              <div class="text-xs font-semibold text-[var(--muted-foreground)]">1. Work Stream Segment</div>
              <div class="flex flex-wrap gap-1.5" role="group" aria-label="Select work stream segment">
                ${Object.values(TRACE_SEGMENTS).map((seg) => `
                  <button type="button" data-math-seg="${seg.key}" class="math-seg-pill smooth-ctrl px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer min-h-[38px] num-tabular">
                    ${seg.pillLabel}
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="lg:col-span-7 space-y-1.5">
              <div class="text-xs font-semibold text-[var(--muted-foreground)]">2. Operating Design Scenario</div>
              <div class="flex flex-wrap gap-1.5" role="group" aria-label="Select operating design scenario">
                ${Object.values(SCENARIO_META).map((sc) => `
                  <button type="button" data-math-scen="${sc.key}" class="math-scen-pill smooth-ctrl px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer min-h-[38px] num-tabular">
                    ${sc.pillLabel}
                  </button>
                `).join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- 6-Step Algebraic Chain Card Grid -->
        <div id="math-trace-grid" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 text-xs"></div>
      </div>

      <!-- =========================================================
           SECTION C: COMPLETE SCENARIO × SEGMENT FORMULA & HEADCOUNT MATRIX
      ========================================================== -->
      <div class="glass-panel p-5 sm:p-6 space-y-4">
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div class="space-y-1">
            <h2 class="text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="text-[var(--primary)] shrink-0" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="2"></rect>
                <line x1="3" y1="9" x2="21" y2="9"></line>
                <line x1="3" y1="15" x2="21" y2="15"></line>
                <line x1="9" y1="3" x2="9" y2="21"></line>
              </svg>
              <span>Complete Scenario × Segment Formula &amp; Headcount Matrix</span>
            </h2>
            <p class="text-xs sm:text-sm text-[var(--muted-foreground)]">
              Side-by-side minute equations (<span class="mono-num">m</span>), rework-adjusted peak producers, overhead roles, and rounded peak headcount across all four designs.
            </p>
          </div>
          <span class="text-xs text-[var(--muted-foreground)] num-tabular">Click any segment cell to load its 6-step trace above</span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-xs border-collapse min-w-[760px]">
            <thead>
              <tr class="border-b border-[var(--border-hairline)] text-left text-[var(--muted-foreground)]">
                <th class="py-2.5 pr-3 font-semibold w-[22%]">Segment / Role Layer</th>
                <th class="py-2.5 px-3 font-semibold w-[19.5%]">A · All-Human</th>
                <th class="py-2.5 px-3 font-bold text-[var(--primary)] w-[19.5%]">B · Model-First Plan</th>
                <th class="py-2.5 px-3 font-semibold text-[var(--warning)] w-[19.5%]">Bp · Pessimistic</th>
                <th class="py-2.5 pl-3 font-semibold w-[19.5%]">C · +Audio Auto-Pass</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--border-hairline)] align-top">
              <tr class="hover:bg-[var(--primary-soft)] smooth-ctrl">
                <td class="py-3 pr-3">
                  <div class="font-bold text-[var(--foreground)]">Text · 55%</div>
                  <div class="mono-num text-[var(--muted-foreground)]">6,600 acc/d · Y=90% → 7,333 att/d</div>
                </td>
                <td class="py-3 px-3 cursor-pointer" data-jump-trace="text:A">
                  <div class="mono-num font-bold text-[var(--foreground)]">6.60m · 134 prod</div>
                  <div class="mono-num text-[var(--muted-foreground)] mt-0.5">6.0 × 1.10 QA · $7.33/acc</div>
                </td>
                <td class="py-3 px-3 cursor-pointer" data-jump-trace="text:B">
                  <div class="mono-num font-bold text-[var(--primary)]">1.80m · 37 prod</div>
                  <div class="mono-num text-[var(--muted-foreground)] mt-0.5">0.6(0)+0.4(3m)+0.1(6m) · $2.00/acc</div>
                  <div class="mono-num text-[var(--link)]">+0.135 lead-m audit</div>
                </td>
                <td class="py-3 px-3 cursor-pointer" data-jump-trace="text:Bp">
                  <div class="mono-num font-bold text-[var(--warning)]">2.40m · 49 prod</div>
                  <div class="mono-num text-[var(--muted-foreground)] mt-0.5">0.4(0)+0.6(3m)+0.1(6m) · $2.67/acc</div>
                  <div class="mono-num text-[var(--muted-foreground)]">+0.090 lead-m audit</div>
                </td>
                <td class="py-3 pl-3 cursor-pointer" data-jump-trace="text:C">
                  <div class="mono-num font-bold text-[var(--foreground)]">1.05m · 21 prod</div>
                  <div class="mono-num text-[var(--muted-foreground)] mt-0.5">0.75(0)+0.25(3m)+0.05(6m) · $1.17</div>
                  <div class="mono-num text-[var(--muted-foreground)]">+0.1125 lead-m audit</div>
                </td>
              </tr>

              <tr class="hover:bg-[var(--primary-soft)] smooth-ctrl">
                <td class="py-3 pr-3">
                  <div class="font-bold text-[var(--foreground)]">Audio · 30%</div>
                  <div class="mono-num text-[var(--muted-foreground)]">3,600 acc/d · Y=85% → 4,235 att/d</div>
                </td>
                <td class="py-3 px-3 cursor-pointer" data-jump-trace="audio:A">
                  <div class="mono-num font-bold text-[var(--foreground)]">22.00m · 259 prod</div>
                  <div class="mono-num text-[var(--muted-foreground)] mt-0.5">20.0 × 1.10 QA · $25.88/acc</div>
                </td>
                <td class="py-3 px-3 cursor-pointer" data-jump-trace="audio:B">
                  <div class="mono-num font-bold text-[var(--primary)]">10.10m · 119 prod</div>
                  <div class="mono-num text-[var(--muted-foreground)] mt-0.5">0.85(6m)+0.15(20m)+2m QA · $11.88</div>
                </td>
                <td class="py-3 px-3 cursor-pointer" data-jump-trace="audio:Bp">
                  <div class="mono-num font-bold text-[var(--warning)]">15.00m · 176 prod</div>
                  <div class="mono-num text-[var(--muted-foreground)] mt-0.5">0.70(10m)+0.30(20m)+2m QA · $17.65</div>
                </td>
                <td class="py-3 pl-3 cursor-pointer" data-jump-trace="audio:C">
                  <div class="mono-num font-bold text-[var(--foreground)]">6.10m · 72 prod</div>
                  <div class="mono-num text-[var(--muted-foreground)] mt-0.5">0.5(0)+0.35(6m)+0.15(20m)+1m QA</div>
                  <div class="mono-num text-[var(--muted-foreground)]">+0.50 lead-m audit · $7.18/acc</div>
                </td>
              </tr>

              <tr class="hover:bg-[var(--primary-soft)] smooth-ctrl">
                <td class="py-3 pr-3">
                  <div class="font-bold text-[var(--foreground)]">Clinical Tier 1 · 15%</div>
                  <div class="mono-num text-[var(--muted-foreground)]">1,800 acc/d · Y=80% → 2,250 att/d</div>
                  <div class="font-semibold text-[var(--error)]">Never auto-passed</div>
                </td>
                <td class="py-3 px-3 cursor-pointer" data-jump-trace="clinical:A">
                  <div class="mono-num font-bold text-[var(--foreground)]">27.50m · 172 prod</div>
                  <div class="mono-num text-[var(--muted-foreground)] mt-0.5">(20m+5m) × 1.10 QA · $34.38/acc</div>
                </td>
                <td class="py-3 px-3 cursor-pointer" data-jump-trace="clinical:B">
                  <div class="mono-num font-bold text-[var(--primary)]">13.60m · 85 prod</div>
                  <div class="mono-num text-[var(--muted-foreground)] mt-0.5">8.1m + 3.0m screen + 2.5m QA · $17.00</div>
                </td>
                <td class="py-3 px-3 cursor-pointer" data-jump-trace="clinical:Bp">
                  <div class="mono-num font-bold text-[var(--warning)]">18.50m · 116 prod</div>
                  <div class="mono-num text-[var(--muted-foreground)] mt-0.5">13.0m + 3.0m + 2.5m QA · $23.13</div>
                </td>
                <td class="py-3 pl-3 cursor-pointer" data-jump-trace="clinical:C">
                  <div class="mono-num font-bold text-[var(--foreground)]">13.60m · 85 prod</div>
                  <div class="mono-num text-[var(--muted-foreground)] mt-0.5">Same as Plan B · $17.00/acc</div>
                </td>
              </tr>

              <tr class="mono-num">
                <td class="py-2.5 pr-3 font-sans font-semibold text-[var(--foreground)]">Peak Producers Subtotal</td>
                <td class="py-2.5 px-3 font-semibold text-[var(--foreground)]">565 producers</td>
                <td class="py-2.5 px-3 font-bold text-[var(--primary)]">241 producers</td>
                <td class="py-2.5 px-3 font-semibold text-[var(--warning)]">341 producers</td>
                <td class="py-2.5 pl-3 font-semibold text-[var(--foreground)]">178 producers</td>
              </tr>

              <tr class="mono-num">
                <td class="py-2.5 pr-3 font-sans text-[var(--muted-foreground)]">+ Leads, QA &amp; Auto-Pass Audits (~15%) + Tier 2 RNs</td>
                <td class="py-2.5 px-3 text-[var(--muted-foreground)]">+85 leads/QA · +24 RNs</td>
                <td class="py-2.5 px-3 text-[var(--muted-foreground)]">+39 leads/QA · +24 RNs</td>
                <td class="py-2.5 px-3 text-[var(--muted-foreground)]">+53 leads/QA · +24 RNs</td>
                <td class="py-2.5 pl-3 text-[var(--muted-foreground)]">+35 leads/QA · +24 RNs</td>
              </tr>

              <tr class="mono-num font-bold border-t-2 border-[var(--border-hairline)]">
                <td class="py-3 pr-3 font-sans text-[var(--foreground)]">Total Peak Headcount (Plan Rounded)</td>
                <td class="py-3 px-3 text-[var(--foreground)]">675 peak ($25.2M)</td>
                <td class="py-3 px-3 text-[var(--primary)]">300 peak ($13.3M)</td>
                <td class="py-3 px-3 text-[var(--warning)]">~420 peak ($17.2M)</td>
                <td class="py-3 pl-3 text-[var(--foreground)]">235 peak ($11.7M)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- =========================================================
           SECTION D: TIER 2 DIRECT-HIRE NURSE (RN) MATH & TIERING SAVINGS
      ========================================================== -->
      <div class="glass-panel p-5 sm:p-6 space-y-5">
        <div class="space-y-1">
          <h2 class="text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="text-[var(--success)] shrink-0" aria-hidden="true">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              <path d="M9 12h6"></path>
              <path d="M12 9v6"></path>
            </svg>
            <span>Tier 2 Direct-Hire Nurse (RN) Math &amp; Tiering Savings</span>
          </h2>
          <p class="text-xs sm:text-sm text-[var(--muted-foreground)] max-w-3xl">
            Separating transcript cleanup + trigger screening (Tier 1) from clinical judgment (Tier 2) reduces peak nurse staffing from <strong class="mono-num text-[var(--foreground)]">172 RNs</strong> to <strong class="mono-num text-[var(--success)]">24 RNs</strong> on <span class="mono-num">2,250</span> peak clinical attempts/day (<span class="mono-num">1,800 ÷ 0.80</span>).
          </p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <!-- Left: 3-Part RN FTE Derivation -->
          <div class="lg:col-span-7 glass-subtle divide-y divide-[var(--border-hairline)] text-xs">
            <div class="p-4 flex flex-wrap items-start justify-between gap-3">
              <div class="space-y-1 max-w-md">
                <div class="font-bold text-sm text-[var(--foreground)]">1. Flagged Clinical Calls (30% × 2,250 = 675/day)</div>
                <div class="mono-num text-[var(--muted-foreground)]">~9 min clinical judgment/item → 360 ÷ 9 = 40 items/day/RN</div>
                <div class="text-[var(--muted-foreground)]">At 60% flag-rate stress test (<span class="mono-num">1,350/day ÷ 40</span>): <span class="mono-num font-semibold text-[var(--warning)]">33.8 FTE</span></div>
              </div>
              <div class="text-right mono-num shrink-0">
                <div class="text-base font-extrabold text-[var(--primary)]">16.9 FTE</div>
                <div class="text-[var(--muted-foreground)]">675 ÷ 40 = 16.88</div>
              </div>
            </div>

            <div class="p-4 flex flex-wrap items-start justify-between gap-3">
              <div class="space-y-1 max-w-md">
                <div class="font-bold text-sm text-[var(--foreground)]">2. 10% Blind Audit of Unflagged (10% × 1,575 = 158/day)</div>
                <div class="mono-num text-[var(--muted-foreground)]">~6 min safety verification/item → 360 ÷ 6 = 60 items/day/RN</div>
                <div class="text-[var(--muted-foreground)]">At 60% flag-rate stress test (<span class="mono-num">10% × 900 = 90/day ÷ 60</span>): <span class="mono-num font-semibold text-[var(--warning)]">1.5 FTE</span></div>
              </div>
              <div class="text-right mono-num shrink-0">
                <div class="text-base font-extrabold text-[var(--primary)]">2.6 FTE</div>
                <div class="text-[var(--muted-foreground)]">157.5 ÷ 60 = 2.63</div>
              </div>
            </div>

            <div class="p-4 flex flex-wrap items-start justify-between gap-3">
              <div class="space-y-1 max-w-md">
                <div class="font-bold text-sm text-[var(--foreground)]">3. Fixed Clinical Guidelines, Calibration &amp; Adjudication</div>
                <div class="mono-num text-[var(--muted-foreground)]">4.0 core RNs × 125 working days = 500 fixed RN-days ($0.34M)</div>
              </div>
              <div class="text-right mono-num shrink-0">
                <div class="text-base font-extrabold text-[var(--primary)]">4.0 FTE</div>
                <div class="text-[var(--muted-foreground)]">Constant across flags</div>
              </div>
            </div>

            <div class="p-4 flex flex-wrap items-center justify-between gap-3" style="background: var(--primary-soft);">
              <div>
                <div class="font-bold text-sm text-[var(--foreground)]">Total Direct-Hire Tier 2 Nurse Staffing</div>
                <div class="mono-num text-[var(--muted-foreground)]">60% flag sensitivity: 33.75 + 1.50 + 4.00 = <strong class="text-[var(--warning)]">39.3 ≈ 39 RNs</strong></div>
              </div>
              <div class="text-right mono-num">
                <div class="text-xl sm:text-2xl font-extrabold text-[var(--success)]">23.5 ≈ 24 RNs</div>
                <div class="text-[var(--foreground)] font-semibold">$1.45M 6-mo total</div>
              </div>
            </div>
          </div>

          <!-- Right: Untiered Comparison & Unit Cost -->
          <div class="lg:col-span-5 space-y-4 text-xs">
            <div class="glass-subtle p-4 space-y-3">
              <div class="font-bold text-sm text-[var(--foreground)]">Tiered vs Untiered Nurse Headcount &amp; Labor</div>

              <div class="space-y-1">
                <div class="flex justify-between mono-num">
                  <span class="font-sans font-semibold text-[var(--success)]">Tiered Base (30% flag)</span>
                  <span class="font-bold text-[var(--success)]">24 RNs</span>
                </div>
                <div class="h-2.5 rounded-full overflow-hidden" style="background: var(--border-hairline);">
                  <div class="h-full rounded-full bar-fill" style="transform: scaleX(0.140); background: var(--success);"></div>
                </div>
              </div>

              <div class="space-y-1">
                <div class="flex justify-between mono-num">
                  <span class="font-sans font-semibold text-[var(--warning)]">Tiered High-Flag (60% flag)</span>
                  <span class="font-bold text-[var(--warning)]">39 RNs</span>
                </div>
                <div class="h-2.5 rounded-full overflow-hidden" style="background: var(--border-hairline);">
                  <div class="h-full rounded-full bar-fill" style="transform: scaleX(0.227); background: var(--warning);"></div>
                </div>
              </div>

              <div class="space-y-1">
                <div class="flex justify-between mono-num">
                  <span class="font-sans font-semibold text-[var(--error)]">Untiered RNs (2,475 × 25m ÷ 360)</span>
                  <span class="font-bold text-[var(--error)]">171.9 → 172 RNs</span>
                </div>
                <div class="h-2.5 rounded-full overflow-hidden" style="background: var(--border-hairline);">
                  <div class="h-full rounded-full bar-fill" style="transform: scaleX(1); background: var(--error);"></div>
                </div>
              </div>

              <div class="pt-3 border-t border-[var(--border-hairline)] space-y-1.5 leading-relaxed text-[var(--muted-foreground)]">
                <div>
                  • <strong class="text-[var(--foreground)]">Saves -$3.2M before any AI:</strong> Untiered nurses cost <span class="mono-num font-semibold text-[var(--foreground)]">$9.8M</span> vs <span class="mono-num font-semibold text-[var(--success)]">$6.6M</span> tiered clinical direct labor (<span class="mono-num">$5.16M</span> Tier 1 + <span class="mono-num">$1.45M</span> Tier 2 in All-Human).
                </div>
                <div>
                  • <strong class="text-[var(--foreground)]">Exact RN Unit Cost ($9.66/accepted):</strong> <span class="mono-num">$7.39</span> variable (<span class="mono-num">19.5 FTE × $681.60/d ÷ 1,800 acc/d</span>) + <span class="mono-num">$2.27</span> fixed (<span class="mono-num">500 RN-days × $681.60 ÷ 150K</span>) = <strong class="mono-num text-[var(--primary)]">$9.66 / accepted</strong> (<span class="mono-num">$1.45M</span> over 6 months).
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- =========================================================
           SECTION E: 8-LINE 6-MONTH COST ROLLUP & TWO-MODEL CROSS-CHECK
      ========================================================== -->
      <div class="glass-panel p-5 sm:p-6 space-y-5">
        <div class="space-y-1">
          <h2 class="text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="text-[var(--primary)] shrink-0" aria-hidden="true">
              <line x1="12" y1="1" x2="12" y2="23"></line>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
            </svg>
            <span>8-Line 6-Month Cost Rollup Equations &amp; Two-Model Cross-Check (Within 2%)</span>
          </h2>
          <p class="text-xs sm:text-sm text-[var(--muted-foreground)] max-w-3xl">
            Complete governing equations for all eight budget lines across <span class="mono-num">1,000,000</span> accepted items, verified against an independent weekly hiring-cohort simulation.
          </p>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-xs border-collapse min-w-[780px]">
            <thead>
              <tr class="border-b border-[var(--border-hairline)] text-left text-[var(--muted-foreground)]">
                <th class="py-2.5 pr-3 font-semibold w-[22%]">Cost Line</th>
                <th class="py-2.5 px-3 font-semibold w-[38%]">Governing Equation &amp; Volume Driver</th>
                <th class="py-2.5 px-2 text-right font-semibold w-[10%]">A</th>
                <th class="py-2.5 px-2 text-right font-bold text-[var(--primary)] w-[10%]">B (Plan)</th>
                <th class="py-2.5 px-2 text-right font-semibold text-[var(--warning)] w-[10%]">Bp</th>
                <th class="py-2.5 pl-2 text-right font-semibold w-[10%]">C</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--border-hairline)] mono-num align-top">
              <tr>
                <td class="py-2.5 pr-3 font-sans font-semibold text-[var(--foreground)]">1. Producer Labor</td>
                <td class="py-2.5 px-3 text-[var(--muted-foreground)]">Producer_Days × $360/d (47,095d · 20,447d · 28,696d · 16,031d)</td>
                <td class="py-2.5 px-2 text-right">$16.95M</td>
                <td class="py-2.5 px-2 text-right font-bold text-[var(--primary)]">$7.36M</td>
                <td class="py-2.5 px-2 text-right text-[var(--warning)]">$10.33M</td>
                <td class="py-2.5 pl-2 text-right">$5.77M</td>
              </tr>
              <tr>
                <td class="py-2.5 pr-3 font-sans font-semibold text-[var(--foreground)]">2. Leads + QA + Audits</td>
                <td class="py-2.5 px-3 text-[var(--muted-foreground)]">(0.15 × Producer_Days + Audit_Days) × $420/d (~1:14 span + ~7.5% audits)</td>
                <td class="py-2.5 px-2 text-right">$2.97M</td>
                <td class="py-2.5 px-2 text-right font-bold text-[var(--primary)]">$1.38M</td>
                <td class="py-2.5 px-2 text-right text-[var(--warning)]">$1.87M</td>
                <td class="py-2.5 pl-2 text-right">$1.27M</td>
              </tr>
              <tr>
                <td class="py-2.5 pr-3 font-sans font-semibold text-[var(--foreground)]">3. Clinical Tier 2 (RNs)</td>
                <td class="py-2.5 px-3 text-[var(--muted-foreground)]">24 Direct-Hire W-2 RNs @ $681.60/d ($9.66/acc × 150K clinical)</td>
                <td class="py-2.5 px-2 text-right">$1.45M</td>
                <td class="py-2.5 px-2 text-right font-bold text-[var(--primary)]">$1.45M</td>
                <td class="py-2.5 px-2 text-right text-[var(--warning)]">$1.45M</td>
                <td class="py-2.5 pl-2 text-right">$1.45M</td>
              </tr>
              <tr>
                <td class="py-2.5 pr-3 font-sans font-semibold text-[var(--foreground)]">4. Training Ramp</td>
                <td class="py-2.5 px-3 text-[var(--muted-foreground)]">Hires × ~10.3 unprod. paid days × $360 (740 · 325 · 455 · 260 hires; Wk1 0%, Wk2–3 50% + ~10% attr.)</td>
                <td class="py-2.5 px-2 text-right">$2.75M</td>
                <td class="py-2.5 px-2 text-right font-bold text-[var(--primary)]">$1.21M</td>
                <td class="py-2.5 px-2 text-right text-[var(--warning)]">$1.69M</td>
                <td class="py-2.5 pl-2 text-right">$0.97M</td>
              </tr>
              <tr>
                <td class="py-2.5 pr-3 font-sans font-semibold text-[var(--foreground)]">5. Pipeline Engineering</td>
                <td class="py-2.5 px-3 text-[var(--muted-foreground)]">3–4 engineers × 6 mo (routing, Dual-ASR diff, Jev calibration)</td>
                <td class="py-2.5 px-2 text-right text-[var(--muted-foreground)]">$0.00M</td>
                <td class="py-2.5 px-2 text-right font-bold text-[var(--primary)]">$0.60M</td>
                <td class="py-2.5 px-2 text-right text-[var(--warning)]">$0.60M</td>
                <td class="py-2.5 pl-2 text-right">$0.90M</td>
              </tr>
              <tr>
                <td class="py-2.5 pr-3 font-sans font-semibold text-[var(--foreground)]">6. Model API Calls</td>
                <td class="py-2.5 px-3 text-[var(--muted-foreground)]">Attempts × ($0.01 Text, $0.15 Audio, $0.20 Clin in B)</td>
                <td class="py-2.5 px-2 text-right">$0.02M</td>
                <td class="py-2.5 px-2 text-right font-bold text-[var(--primary)]">$0.10M</td>
                <td class="py-2.5 px-2 text-right text-[var(--warning)]">$0.10M</td>
                <td class="py-2.5 pl-2 text-right">$0.13M</td>
              </tr>
              <tr>
                <td class="py-2.5 pr-3 font-sans font-semibold text-[var(--foreground)]">7. Tooling, Mgmt &amp; MD</td>
                <td class="py-2.5 px-3 text-[var(--muted-foreground)]">$1.00M workflow tooling/ops mgmt + $0.10M on-call MD (~$150/h)</td>
                <td class="py-2.5 px-2 text-right">$1.10M</td>
                <td class="py-2.5 px-2 text-right font-bold text-[var(--primary)]">$1.10M</td>
                <td class="py-2.5 px-2 text-right text-[var(--warning)]">$1.10M</td>
                <td class="py-2.5 pl-2 text-right">$1.10M</td>
              </tr>
              <tr>
                <td class="py-2.5 pr-3 font-sans font-semibold text-[var(--foreground)]">8. 4-Week Dual-Run Pilot</td>
                <td class="py-2.5 px-3 text-[var(--muted-foreground)]">Weeks 1–4 parallel all-human vs model-first benchmark run</td>
                <td class="py-2.5 px-2 text-right text-[var(--muted-foreground)]">$0.00M</td>
                <td class="py-2.5 px-2 text-right font-bold text-[var(--primary)]">$0.10M</td>
                <td class="py-2.5 px-2 text-right text-[var(--warning)]">$0.10M</td>
                <td class="py-2.5 pl-2 text-right">$0.10M</td>
              </tr>
              <tr class="font-bold border-t-2 border-[var(--border-hairline)] text-sm">
                <td class="py-3 pr-3 font-sans text-[var(--foreground)]">6-Month Total (All-In)</td>
                <td class="py-3 px-3 font-sans text-xs font-normal text-[var(--muted-foreground)]">All 4 designs meet identical Research held-out gold bars</td>
                <td class="py-3 px-2 text-right text-[var(--foreground)]">$25.2M</td>
                <td class="py-3 px-2 text-right text-[var(--primary)]">$13.3M</td>
                <td class="py-3 px-2 text-right text-[var(--warning)]">$17.2M</td>
                <td class="py-3 pl-2 text-right text-[var(--foreground)]">$11.7M</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Independent Cohort Ramp Cross-Check -->
        <div class="glass-subtle grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-[var(--border-hairline)] text-xs" style="border-color: var(--success);">
          <div class="p-4 space-y-1.5">
            <div class="font-bold text-sm text-[var(--foreground)]">Model 1 · Bottom-Up Item Minutes</div>
            <div class="mono-num text-xl sm:text-2xl font-extrabold text-[var(--primary)]">$11.4M Labor</div>
            <p class="text-[var(--muted-foreground)] leading-relaxed mono-num">
              $7.36M (Producers) + $1.38M (Leads/QA/Audits) + $1.45M (Tier 2 RNs) + $1.21M (Training Ramp) = $11.40M across 1.00M items.
            </p>
          </div>

          <div class="p-4 space-y-1.5">
            <div class="font-bold text-sm text-[var(--foreground)]">Model 2 · Weekly Cohort Ramp Sim</div>
            <div class="mono-num text-xl sm:text-2xl font-extrabold text-[var(--link)]">$11.2M / 1M</div>
            <p class="text-[var(--muted-foreground)] leading-relaxed">
              Seed team of <span class="mono-num">5</span> + <span class="mono-num">45 hires/wk</span> (Wks 2–9), survival <span class="mono-num">KEEP ≈ 0.914</span>, ramp curve <span class="mono-num">f(age) = 0</span> (Wk 1), <span class="mono-num">0.5</span> (Wks 2–3), <span class="mono-num">1.0</span> (Wk 4+) → <span class="mono-num">~30,100 paid person-days × $393/d</span> blended rate.
            </p>
          </div>

          <div class="p-4 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <span class="font-bold text-sm text-[var(--success)]">Two-Model Convergence</span>
              <span class="px-2 py-0.5 rounded-full font-bold mono-num" style="background: var(--success-soft); color: var(--success);">Within 2%</span>
            </div>
            <div class="mono-num text-xl sm:text-2xl font-extrabold text-[var(--success)]">Δ = $0.2M (1.8%)</div>
            <p class="text-[var(--muted-foreground)] leading-relaxed">
              Confirms the <span class="mono-num">325</span>-hire schedule, <span class="mono-num">10.3</span> unproductive ramp days/hire, <span class="mono-num">75%</span> utilization, and per-item minute budgets close algebraically.
            </p>
          </div>
        </div>
      </div>
    `;

    const segPills = root.querySelectorAll('.math-seg-pill');
    const scenPills = root.querySelectorAll('.math-scen-pill');
    const traceGrid = document.getElementById('math-trace-grid');
    const activeBadge = document.getElementById('math-trace-active-badge');

    function updateTrace() {
      const seg = TRACE_SEGMENTS[activeSeg];
      const sc = seg.scenarios[activeScen];
      const meta = SCENARIO_META[activeScen];

      segPills.forEach((btn) => {
        const isAct = btn.dataset.mathSeg === activeSeg;
        btn.style.backgroundColor = isAct ? 'var(--primary)' : 'var(--glass-subtle)';
        btn.style.color = isAct ? 'var(--primary-foreground)' : 'var(--foreground)';
        btn.style.borderColor = isAct ? 'var(--primary)' : 'var(--border-hairline)';
        btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
      });

      scenPills.forEach((btn) => {
        const isAct = btn.dataset.mathScen === activeScen;
        btn.style.backgroundColor = isAct ? 'var(--primary)' : 'var(--glass-subtle)';
        btn.style.color = isAct ? 'var(--primary-foreground)' : 'var(--foreground)';
        btn.style.borderColor = isAct ? 'var(--primary)' : 'var(--border-hairline)';
        btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
      });

      activeBadge.textContent = `${seg.pillLabel} × ${meta.pillLabel} → ${sc.m}m/att · ${sc.hcRounded} peak prod · ${sc.unitCost}/acc`;

      const compareStrip = ['A', 'B', 'Bp', 'C'].map((k) => {
        const item = seg.scenarios[k];
        const cur = k === activeScen;
        const tone = cur ? 'text-[var(--primary)] font-bold' : 'text-[var(--muted-foreground)]';
        return `<span class="${tone}">${k}: ${item.hcExact}→${item.hcRounded}</span>`;
      }).join(' · ');

      traceGrid.innerHTML = `
        <!-- Step 1 -->
        <div class="glass-subtle p-4 flex flex-col justify-between space-y-3">
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2">
              <h3 class="text-sm font-bold text-[var(--foreground)]">Step 1 · Volume &amp; Ramp Peak</h3>
              <span class="mono-num font-bold text-[var(--primary)]">${seg.share} share</span>
            </div>
            <div class="mono-num text-[var(--muted-foreground)]">V_6mo = 1,000,000 × ${seg.share} · V_peak = 12,000/d × ${seg.share}</div>
          </div>
          <div class="pt-2.5 border-t border-[var(--border-hairline)] space-y-1">
            <div class="mono-num text-sm font-extrabold text-[var(--foreground)]">${seg.sixMoAccepted} accepted · ${seg.peakDailyAccepted}/day peak</div>
            <p class="text-[var(--muted-foreground)] leading-relaxed">
              125-day average is <span class="mono-num">${seg.avgDailyAccepted}/day</span> (<span class="mono-num">8,000/d</span> total), compressed to <span class="mono-num">${seg.peakDailyAccepted}/day</span> (<span class="mono-num">12,000/d</span> peak) by setup, 4-wk pilot, and 3-wk hire ramp.
            </p>
          </div>
        </div>

        <!-- Step 2 -->
        <div class="glass-subtle p-4 flex flex-col justify-between space-y-3">
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2">
              <h3 class="text-sm font-bold text-[var(--foreground)]">Step 2 · Rework Multiplier (Yield Y)</h3>
              <span class="mono-num font-bold text-[var(--primary)]">Y = ${seg.yieldPct}</span>
            </div>
            <div class="mono-num text-[var(--muted-foreground)]">Attempts = Accepted ÷ Y (1 rejected = 1 full re-attempt)</div>
          </div>
          <div class="pt-2.5 border-t border-[var(--border-hairline)] space-y-1">
            <div class="mono-num text-sm font-extrabold text-[var(--foreground)]">${seg.sixMoAttempts} 6-mo · ${seg.peakDailyAttempts} att/day</div>
            <p class="text-[var(--muted-foreground)] leading-relaxed">
              Adds <span class="mono-num">+${seg.reworkAttempts}</span> rework attempts over 6 months (<span class="mono-num">${seg.peakDailyWithQA}/day</span> equivalent manual passes when including <span class="mono-num">+10%</span> blind QA).
            </p>
          </div>
        </div>

        <!-- Step 3 -->
        <div class="glass-subtle p-4 flex flex-col justify-between space-y-3" style="border-color: var(--primary);">
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2">
              <h3 class="text-sm font-bold text-[var(--primary)]">Step 3 · Minute Decomposition (m)</h3>
              <span class="mono-num font-bold text-[var(--primary)]">${sc.m} min/att</span>
            </div>
            <div class="mono-num text-[var(--muted-foreground)]">${sc.symbolicM}</div>
          </div>
          <div class="pt-2.5 border-t border-[var(--border-hairline)] space-y-1">
            <div class="mono-num font-bold text-[var(--foreground)]">${sc.pluggedM}</div>
            <p class="text-[var(--muted-foreground)] leading-relaxed mono-num">${sc.auditNote}</p>
          </div>
        </div>

        <!-- Step 4 -->
        <div class="glass-subtle p-4 flex flex-col justify-between space-y-3">
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2">
              <h3 class="text-sm font-bold text-[var(--foreground)]">Step 4 · Peak Producer Headcount</h3>
              <span class="mono-num font-bold text-[var(--success)]">${sc.hcExact} → ${sc.hcRounded}</span>
            </div>
            <div class="mono-num text-[var(--muted-foreground)]">Producers = (Peak_Accepted ÷ Y) × m ÷ 360</div>
          </div>
          <div class="pt-2.5 border-t border-[var(--border-hairline)] space-y-1">
            <div class="mono-num font-bold text-[var(--foreground)]">${sc.hcCalc} = ${sc.hcExact} ≈ ${sc.hcRounded}</div>
            <div class="mono-num leading-relaxed">${compareStrip}</div>
          </div>
        </div>

        <!-- Step 5 -->
        <div class="glass-subtle p-4 flex flex-col justify-between space-y-3">
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2">
              <h3 class="text-sm font-bold text-[var(--foreground)]">Step 5 · Producer Unit Cost ($/acc)</h3>
              <span class="mono-num font-bold text-[var(--primary)]">${sc.unitCost} / acc</span>
            </div>
            <div class="mono-num text-[var(--muted-foreground)]">Unit_Cost = (m ÷ Y) × $1.00 / prod min</div>
          </div>
          <div class="pt-2.5 border-t border-[var(--border-hairline)] space-y-1">
            <div class="mono-num font-bold text-[var(--foreground)]">${sc.unitCalc}</div>
            <p class="text-[var(--muted-foreground)] leading-relaxed">${sc.unitExtra}</p>
          </div>
        </div>

        <!-- Step 6 -->
        <div class="glass-subtle p-4 flex flex-col justify-between space-y-3">
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2">
              <h3 class="text-sm font-bold text-[var(--foreground)]">Step 6 · 6-Mo Weighted Producer Cost</h3>
              <span class="mono-num font-bold text-[var(--foreground)]">${sc.prodDays}d · ${sc.prodCost}</span>
            </div>
            <div class="mono-num text-[var(--muted-foreground)]">${sc.schedFormula} × $360/d</div>
          </div>
          <div class="pt-2.5 border-t border-[var(--border-hairline)] space-y-1">
            <div class="mono-num font-bold text-[var(--primary)]">All-Stream Total (${activeScen}): ${meta.totalProdDays} × $360 = ${meta.totalProdDollars}</div>
            <p class="text-[var(--muted-foreground)] leading-relaxed">${meta.scheduleRule}</p>
          </div>
        </div>
      `;
    }

    segPills.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSeg = btn.dataset.mathSeg;
        updateTrace();
      });
    });

    scenPills.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeScen = btn.dataset.mathScen;
        updateTrace();
      });
    });

    root.querySelectorAll('[data-jump-trace]').forEach((cell) => {
      cell.addEventListener('click', () => {
        const parts = cell.dataset.jumpTrace.split(':');
        if (parts.length === 2 && TRACE_SEGMENTS[parts[0]] && SCENARIO_META[parts[1]]) {
          activeSeg = parts[0];
          activeScen = parts[1];
          updateTrace();
          traceGrid.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    });

    updateTrace();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderMathTab);
  } else {
    renderMathTab();
  }
})();
