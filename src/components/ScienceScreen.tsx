import React, { useState } from 'react';
import { buildAbsoluteUrl } from '../utils/router';

interface ScienceScreenProps {
  onOrderClick: () => void;
  onSimulateSpray: () => void;
  onNavigateToCyberPhysical?: () => void;
  onShowToast?: (message: string) => void;
}

export const ScienceScreen: React.FC<ScienceScreenProps> = ({
  onOrderClick,
  onSimulateSpray,
  onNavigateToCyberPhysical,
  onShowToast,
}) => {
  const [activeComparison, setActiveComparison] = useState<'microdose' | 'gum' | 'bolus'>('microdose');
  const [activeIngredientPillar, setActiveIngredientPillar] = useState<'day' | 'night'>('day');

  const handleShareScience = () => {
    const url = buildAbsoluteUrl({ screen: 'science' });
    navigator.clipboard.writeText(url).then(() => {
      onShowToast?.(`Deep link copied: ${url}`);
    });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full bg-[#0e0e10] py-8 md:py-14 text-[#e5e1e4]">
      <div className="w-full max-w-[1280px] mx-auto px-5 md:px-12">
        {/* Page Top Sub-Menu Strip */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-8 pb-4 border-b border-[#282a36]">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none font-['JetBrains_Mono'] text-xs pb-1 lg:pb-0">
            <span className="text-[#8d90a5] text-[11px] mr-1 shrink-0">Sections:</span>
            <button
              onClick={() => scrollToSection('pk-curve')}
              className="px-3 py-1.5 rounded-lg bg-[#16171d] hover:bg-[#20212b] text-[#e4beb3]/80 hover:text-[#ff5a1f] border border-[#282a36] transition-colors whitespace-nowrap cursor-pointer"
            >
              01. Bateman PK Curve
            </button>
            <button
              onClick={() => scrollToSection('delivery-kinetics')}
              className="px-3 py-1.5 rounded-lg bg-[#16171d] hover:bg-[#20212b] text-[#e4beb3]/80 hover:text-[#ff5a1f] border border-[#282a36] transition-colors whitespace-nowrap cursor-pointer"
            >
              02. Spray vs. Gum &amp; Coffee
            </button>
            <button
              onClick={() => scrollToSection('active-matrix')}
              className="px-3 py-1.5 rounded-lg bg-[#16171d] hover:bg-[#20212b] text-[#e4beb3]/80 hover:text-[#ff5a1f] border border-[#282a36] transition-colors whitespace-nowrap cursor-pointer"
            >
              03. Formulation Matrix
            </button>
            <button
              onClick={() => scrollToSection('clinical-telemetry')}
              className="px-3 py-1.5 rounded-lg bg-[#16171d] hover:bg-[#20212b] text-[#e4beb3]/80 hover:text-[#ff5a1f] border border-[#282a36] transition-colors whitespace-nowrap cursor-pointer"
            >
              04. PSG &amp; Wearable Evidence
            </button>
            <button
              onClick={() => scrollToSection('clinical-citations')}
              className="px-3 py-1.5 rounded-lg bg-[#16171d] hover:bg-[#20212b] text-[#e4beb3]/80 hover:text-[#ff5a1f] border border-[#282a36] transition-colors whitespace-nowrap cursor-pointer"
            >
              05. Peer References
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end lg:self-auto">
            {onNavigateToCyberPhysical && (
              <button
                onClick={onNavigateToCyberPhysical}
                className="text-xs font-['JetBrains_Mono'] text-[#ffb59e] hover:text-[#ff5a1f] flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#16171d] border border-[#ff5a1f]/30 hover:border-[#ff5a1f] transition-all cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[15px] text-[#ff5a1f]">memory</span>
                <span>Bio-Control Explorer &rarr;</span>
              </button>
            )}

            <button
              onClick={handleShareScience}
              className="text-xs font-['JetBrains_Mono'] text-[#8d90a5] hover:text-[#e5e1e4] flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1c1b1d] border border-[#282a36] hover:border-[#8d90a5]/50 transition-all cursor-pointer shrink-0 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[15px]">share</span>
              <span>Share Page</span>
            </button>
          </div>
        </div>

        {/* Screen Header */}
        <div className="max-w-3xl mb-14">
          <div className="flex items-center gap-2 text-xs font-['JetBrains_Mono'] text-[#ffb59e] mb-3">
            <span>Pharmacokinetics &amp; Circadian Bio-Control</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#8d90a5]">Bateman PK + Borbély–UMP Alertness</span>
          </div>
          <h1 className="font-['Space_Grotesk'] text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#e5e1e4] mb-4">
            The Science of <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff5a1f] via-[#ffb77f] to-[#00f0ff]">
              Precision Circadian Microdosing
            </span>
          </h1>
          <p className="font-['Manrope'] text-base md:text-lg text-[#e4beb3]/80 leading-relaxed">
            Orally ingested caffeine already has high oral availability—so the real challenge with conventional coffee and energy drinks is dose volatility and late-day carryover. Hummingbird Fuel pairs exact 10 mg metered fractionation with an offline-first personal wellness estimator to help keep estimated caffeine remaining &le;50 mg (&le;35 mg for slower clearance profiles) by target bedtime.
          </p>
        </div>

        {/* SECTION 1: Interactive Pharmacokinetic Curve Comparison */}
        <div id="pk-curve" className="p-6 md:p-10 rounded-2xl bg-[#121318] border border-[#282a36] mb-16 scroll-mt-24">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="font-['JetBrains_Mono'] text-xs text-[#ffb59e]">
                  Estimated Clearance Curve (Slower Clearance / Slow CYP1A2 · t½ = 7.5 h)
                </span>
                <span className="px-2 py-0.5 rounded-full bg-fuchsia-500/15 border border-fuchsia-400/40 font-['JetBrains_Mono'] text-[9px] font-bold text-fuchsia-300 uppercase">
                  CYP1A2 Modeling: Experimental Work in Progress
                </span>
              </div>
              <h2 className="font-['Space_Grotesk'] text-2xl md:text-3xl font-bold text-[#e5e1e4]">
                Estimated Caffeine Remaining vs. Elapsed Time
              </h2>
            </div>

            {/* Comparison switcher */}
            <div className="flex rounded-lg bg-[#1c1b1d] p-1 border border-[#282a36] text-xs font-['JetBrains_Mono']">
              <button
                onClick={() => setActiveComparison('microdose')}
                className={`px-3.5 py-1.5 rounded-md font-semibold cursor-pointer transition-all whitespace-nowrap ${
                  activeComparison === 'microdose'
                    ? 'bg-[#ff5a1f] text-[#0e0e10]'
                    : 'text-[#8d90a5] hover:text-[#e5e1e4]'
                }`}
              >
                5&times;35 mg Microdose
              </button>
              <button
                onClick={() => setActiveComparison('gum')}
                className={`px-3.5 py-1.5 rounded-md font-semibold cursor-pointer transition-all whitespace-nowrap ${
                  activeComparison === 'gum'
                    ? 'bg-[#00f0ff] text-[#0e0e10]'
                    : 'text-[#8d90a5] hover:text-[#e5e1e4]'
                }`}
              >
                Buccal Gum (kₐ=3.21)
              </button>
              <button
                onClick={() => setActiveComparison('bolus')}
                className={`px-3.5 py-1.5 rounded-md font-semibold cursor-pointer transition-all whitespace-nowrap ${
                  activeComparison === 'bolus'
                    ? 'bg-rose-500 text-[#0e0e10]'
                    : 'text-[#8d90a5] hover:text-[#e5e1e4]'
                }`}
              >
                350 mg Bolus Coffee
              </button>
            </div>
          </div>

          {/* Interactive Chart Graphic */}
          <div className="relative w-full h-72 bg-[#0e0e10] rounded-xl border border-[#282a36] p-4 flex flex-col justify-between overflow-hidden">
            <div className="relative z-10 flex flex-wrap justify-between gap-2 text-[11px] font-['JetBrains_Mono'] text-[#8d90a5]">
              <span>180 mg Comfort Ceiling (~3.8 mg/L · Experimental WIP)</span>
              <span>Steady Focus Plateau</span>
              <span>23:00 Bedtime Estimate Target (&le;50 / &le;35 mg)</span>
            </div>

            {/* Curve Renderings */}
            <div className="relative w-full h-44 flex items-end">
              {activeComparison === 'microdose' && (
                <div className="w-full h-full flex flex-col justify-end relative">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 500 120" preserveAspectRatio="none">
                    {/* 180mg jitter line */}
                    <line x1="0" y1="36" x2="500" y2="36" stroke="#fb7185" strokeWidth="1" strokeDasharray="4 4" opacity="0.7" />
                    {/* 50mg bedtime line */}
                    <line x1="0" y1="95" x2="500" y2="95" stroke="#00f0ff" strokeWidth="1" strokeDasharray="3 3" opacity="0.7" />
                    <path
                      d="M 20 118 Q 40 92, 65 88 Q 95 74, 125 68 Q 160 58, 195 54 Q 235 52, 265 56 C 320 68, 395 85, 480 96"
                      fill="none"
                      stroke="#ff5a1f"
                      strokeWidth="3.5"
                    />
                  </svg>
                  <div className="absolute top-1 left-4 p-2.5 rounded-lg bg-[#1c1b1d]/95 border border-[#ff5a1f]/60 text-[11px] font-['JetBrains_Mono'] text-[#ffb59e]">
                    5&times;35 mg (07:30–12:30, 175 mg total) · 0% Jitter Zone · 88.2% Optimal Coverage · 55.8 mg at 23:00 (-56%)
                  </div>
                </div>
              )}

              {activeComparison === 'gum' && (
                <div className="w-full h-full flex flex-col justify-end relative">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 500 120" preserveAspectRatio="none">
                    <line x1="0" y1="36" x2="500" y2="36" stroke="#fb7185" strokeWidth="1" strokeDasharray="4 4" opacity="0.7" />
                    <line x1="0" y1="95" x2="500" y2="95" stroke="#00f0ff" strokeWidth="1" strokeDasharray="3 3" opacity="0.7" />
                    <path
                      d="M 25 118 C 33 78, 45 72, 65 76 C 95 82, 115 58, 138 62 C 175 68, 200 50, 230 56 C 295 72, 390 92, 480 104"
                      fill="none"
                      stroke="#00f0ff"
                      strokeWidth="3.5"
                    />
                  </svg>
                  <div className="absolute top-1 left-4 p-2.5 rounded-lg bg-[#1c1b1d]/95 border border-[#00f0ff]/60 text-[11px] font-['JetBrains_Mono'] text-[#00f0ff]">
                    Buccal Gum (&ge;5 min chew) · kₐ = 3.21 /h · ~85% Release in 5 min · Biphasic Peaks (~10 min &amp; ~45 min)
                  </div>
                </div>
              )}

              {activeComparison === 'bolus' && (
                <div className="w-full h-full flex flex-col justify-end relative">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 500 120" preserveAspectRatio="none">
                    <line x1="0" y1="36" x2="500" y2="36" stroke="#fb7185" strokeWidth="1" strokeDasharray="4 4" opacity="0.9" />
                    <line x1="0" y1="95" x2="500" y2="95" stroke="#00f0ff" strokeWidth="1" strokeDasharray="3 3" opacity="0.7" />
                    <path
                      d="M 35 118 C 55 48, 85 26, 115 34 C 165 48, 210 64, 245 70 C 265 25, 290 8, 320 18 C 375 38, 430 58, 480 68"
                      fill="none"
                      stroke="#fb7185"
                      strokeWidth="3.5"
                    />
                  </svg>
                  <div className="absolute top-1 left-4 p-2.5 rounded-lg bg-[#1c1b1d]/95 border border-rose-500/70 text-[11px] font-['JetBrains_Mono'] text-rose-300">
                    200 mg @ 08:00 + 150 mg @ 15:00 · 26.6% Workday &gt;180 mg Jitter · 127.3 mg Active at 23:00 Bedtime
                  </div>
                </div>
              )}
            </div>

            {/* Time markers */}
            <div className="relative z-10 flex justify-between text-[11px] font-['JetBrains_Mono'] text-[#8d90a5] border-t border-[#282a36] pt-2">
              <span>06:00</span>
              <span>09:00</span>
              <span>12:00</span>
              <span>15:00</span>
              <span>18:00</span>
              <span>21:00</span>
              <span>23:00 (Bed)</span>
            </div>
          </div>
        </div>

        {/* SECTION 2: Honest Delivery Route Comparison (McCarthy 2025 Calibration) */}
        <div id="delivery-kinetics" className="mb-16 scroll-mt-24">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="font-['JetBrains_Mono'] text-xs text-[#ffb77f] mb-2">
              Evidence-Calibrated Delivery Kinetics
            </div>
            <h2 className="font-['Space_Grotesk'] text-3xl font-bold text-[#e5e1e4]">
              Metered Microdose Spray &amp; Buccal Gum vs. Bolus Beverages
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Metered Microdose Spray + Buccal Gum Card */}
            <div className="p-8 rounded-2xl bg-[#121318] border border-[#ff5a1f]/40 relative overflow-hidden">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-[#ff5a1f]/15 border border-[#ff5a1f]/30 flex items-center justify-center text-[#ff5a1f]">
                  <span className="material-symbols-outlined text-[24px]">tune</span>
                </div>
                <div>
                  <h3 className="font-['Space_Grotesk'] text-xl font-bold text-[#e5e1e4]">
                    Metered 10 mg Spray &amp; Buccal Gum
                  </h3>
                  <span className="font-['JetBrains_Mono'] text-xs text-[#ffb59e]">
                    Volumetric Fractionation &amp; Optional Rapid Buccal Onset
                  </span>
                </div>
              </div>

              <div className="space-y-3 font-['Manrope'] text-sm text-[#e4beb3]/80 leading-relaxed mb-6">
                <p>
                  1. <strong>Honest 2025 Spray Kinetics (McCarthy et al., Feb 2025):</strong> Crossover serum sampling (n = 14, 60 mg;{' '}
                  <span className="text-fuchsia-300 font-['JetBrains_Mono'] text-[11px]">serum/blood PK integration: experimental work in progress</span>) showed commercial oral caffeine sprays match swallowed beverages in blood Tmax (~90 min, kₐ = 2.06 /h, F &approx; 0.99) because liquid mist is swallowed rapidly.
                </p>
                <p>
                  2. <strong>Exact 10 mg Dose Determinism:</strong> Eliminates retail coffee’s 8–9&times; caffeine variance across shops and brew methods, delivering zero liquid bloat, zero sugar, and precision micro-titration (Wyatt et al., 2004).
                </p>
                <p>
                  3. <strong>Buccal Gum Option for ~10-Min Onset:</strong> When faster onset is desired, caffeinated gum chewed &ge;5 minutes (kₐ = 3.21 /h) releases ~85% of dose in 5 minutes (96% by 10 min) with early and secondary peaks near ~10 and ~45 minutes.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#1c1b1d] border border-[#282a36] font-['JetBrains_Mono'] text-xs flex justify-between items-center">
                <span className="text-[#8d90a5]">Bottle Safety Payload (DSHEA):</span>
                <span className="text-[#ffb59e] font-bold">500 mg Max (50 &times; 10 mg Sealed)</span>
              </div>
            </div>

            {/* Traditional Bolus Beverages Card */}
            <div className="p-8 rounded-2xl bg-[#121318] border border-[#282a36] relative overflow-hidden">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-[#201f21] border border-[#282a36] flex items-center justify-center text-[#8d90a5]">
                  <span className="material-symbols-outlined text-[24px]">local_cafe</span>
                </div>
                <div>
                  <h3 className="font-['Space_Grotesk'] text-xl font-bold text-[#e5e1e4]">
                    Unmanaged Coffee &amp; 200+ mg Energy Drinks
                  </h3>
                  <span className="font-['JetBrains_Mono'] text-xs text-[#8d90a5]">
                    High-Variance Bolus Dosing &amp; Nocturnal Carryover
                  </span>
                </div>
              </div>

              <div className="space-y-3 font-['Manrope'] text-sm text-[#8d90a5] leading-relaxed mb-6">
                <p>
                  1. <strong>8–9&times; Retail Dose Volatility:</strong> Café espresso, drip, and cold brew vary dramatically in actual milligram load, routinely pushing estimated caffeine remaining above 180 mg (plasma concentration modeling for tremor/sympathetic bands:{' '}
                  <span className="text-fuchsia-300 font-['JetBrains_Mono'] text-[11px]">experimental work in progress</span>).
                </p>
                <p>
                  2. <strong>Circadian Timing Shift (Burke et al., 2015):</strong> A ~200 mg double-espresso dose 3 hours before bed shifted evening melatonin timing ~40 minutes later in published circadian research.
                </p>
                <p>
                  3. <strong>Slower-Clearance / Slow CYP1A2 Bedtime Trap:</strong> On 200 mg at 08:00 plus 150 mg at 15:00, a slower clearance pace / slow CYP1A2 profile (t½ = 7.5 h;{' '}
                  <span className="text-fuchsia-300 font-['JetBrains_Mono'] text-[11px]">CYP1A2 profiling: experimental work in progress</span>) leaves an estimated 127.3 mg remaining at 23:00—more than a fresh cup of coffee still active at bedtime.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#1c1b1d] border border-[#282a36] font-['JetBrains_Mono'] text-xs flex justify-between items-center">
                <span className="text-[#8d90a5]">Retail Café Dose Variance:</span>
                <span className="text-rose-400 font-bold">8&times; – 9&times; Uncalibrated Spread</span>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 3: Formulation Breakdown (AM vs PM) */}
        <div id="active-matrix" className="mb-16 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <div className="font-['JetBrains_Mono'] text-xs text-[#ffb59e] mb-1">
                Daytime Alertness &amp; Nighttime Recovery Wellness
              </div>
              <h2 className="font-['Space_Grotesk'] text-3xl font-bold text-[#e5e1e4]">
                Molecular Active Matrix
              </h2>
            </div>

            <div className="inline-flex rounded-lg bg-[#1c1b1d] p-1 border border-[#282a36]">
              <button
                onClick={() => setActiveIngredientPillar('day')}
                className={`px-4 py-2 rounded-md font-['JetBrains_Mono'] text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  activeIngredientPillar === 'day'
                    ? 'bg-[#ff5a1f] text-[#0e0e10]'
                    : 'text-[#8d90a5] hover:text-[#e5e1e4]'
                }`}
              >
                AM Daytime Microdose
              </button>
              <button
                onClick={() => setActiveIngredientPillar('night')}
                className={`px-4 py-2 rounded-md font-['JetBrains_Mono'] text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  activeIngredientPillar === 'night'
                    ? 'bg-[#00f0ff] text-[#0e0e10]'
                    : 'text-[#8d90a5] hover:text-[#e5e1e4]'
                }`}
              >
                PM Sleep Wellness
              </button>
            </div>
          </div>

          {activeIngredientPillar === 'day' ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-[#121318] border border-[#282a36]">
                <div className="text-xs font-['JetBrains_Mono'] text-[#ffb59e] mb-1">Metered Micro-Alkaloid</div>
                <h3 className="font-['Space_Grotesk'] text-xl font-bold text-[#e5e1e4] mb-2">
                  Purified Caffeine (10 mg / Actuation)
                </h3>
                <p className="font-['Manrope'] text-xs text-[#e4beb3]/80 leading-relaxed mb-4">
                  Sealed, non-refillable 500 mg max bottle payload (50 metered sprays, well below 1 g toxicity thresholds). Enables 10–40 mg front-loaded microdoses that competitively antagonize adenosine A1/A2A receptors while staying below the 180 mg jitter ceiling.
                </p>
                <div className="text-[11px] font-['JetBrains_Mono'] text-[#8d90a5] border-t border-[#282a36] pt-3">
                  Vd ≈ 0.67 L/kg · F ≈ 0.99 · DSHEA 21 CFR § 101.36
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-[#121318] border border-[#282a36]">
                <div className="text-xs font-['JetBrains_Mono'] text-[#ffb59e] mb-1">Botanical Nootropic</div>
                <h3 className="font-['Space_Grotesk'] text-xl font-bold text-[#e5e1e4] mb-2">
                  Lion’s Mane Extract (Hericium erinaceus)
                </h3>
                <p className="font-['Manrope'] text-xs text-[#e4beb3]/80 leading-relaxed mb-4">
                  Standardized fruiting-body aromatic hericenones paired with zero-sugar aqueous delivery to support daytime cognitive clarity and focus without glycemic spikes or beverage volume.
                </p>
                <div className="text-[11px] font-['JetBrains_Mono'] text-[#8d90a5] border-t border-[#282a36] pt-3">
                  Glycemic Index: 0.0 · Zero Sugar · Portable Flask
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-[#121318] border border-[#282a36]">
                <div className="text-xs font-['JetBrains_Mono'] text-[#ffb59e] mb-1">Co-Enzymatic Methylation</div>
                <h3 className="font-['Space_Grotesk'] text-xl font-bold text-[#e5e1e4] mb-2">
                  Methylcobalamin &amp; L-Methylfolate
                </h3>
                <p className="font-['Manrope'] text-xs text-[#e4beb3]/80 leading-relaxed mb-4">
                  Biologically active methylated B-vitamins supporting cellular energy metabolism and one-carbon synthesis alongside calibrated daytime stimulant titration.
                </p>
                <div className="text-[11px] font-['JetBrains_Mono'] text-[#8d90a5] border-t border-[#282a36] pt-3">
                  Mechanism: One-Carbon Cycle Cofactors
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-[#121318] border border-[#282a36]">
                <div className="text-xs font-['JetBrains_Mono'] text-[#00f0ff] mb-1">Alpha-Wave Calm</div>
                <h3 className="font-['Space_Grotesk'] text-xl font-bold text-[#e5e1e4] mb-2">
                  L-Theanine (120 mg)
                </h3>
                <p className="font-['Manrope'] text-xs text-[#e4beb3]/80 leading-relaxed mb-4">
                  Crosses the blood-brain barrier to support relaxed alpha-wave activity (8–12 Hz) and evening decompression without exogenous melatonin or next-day grogginess.
                </p>
                <div className="text-[11px] font-['JetBrains_Mono'] text-[#8d90a5] border-t border-[#282a36] pt-3">
                  Supports Evening Relaxation &amp; Sleep Wellness
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-[#121318] border border-[#282a36]">
                <div className="text-xs font-['JetBrains_Mono'] text-[#00f0ff] mb-1">Neuromuscular Relaxation</div>
                <h3 className="font-['Space_Grotesk'] text-xl font-bold text-[#e5e1e4] mb-2">
                  Chelated Magnesium Bisglycinate
                </h3>
                <p className="font-['Manrope'] text-xs text-[#e4beb3]/80 leading-relaxed mb-4">
                  Gentle chelated magnesium bound to glycine, supporting somatic muscular relaxation and parasympathetic wind-down alongside an enforced afternoon caffeine cutoff.
                </p>
                <div className="text-[11px] font-['JetBrains_Mono'] text-[#8d90a5] border-t border-[#282a36] pt-3">
                  Zero Melatonin · Non-Habit-Forming Wellness
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-[#121318] border border-[#282a36]">
                <div className="text-xs font-['JetBrains_Mono'] text-[#00f0ff] mb-1">Botanical Flavonoid</div>
                <h3 className="font-['Space_Grotesk'] text-xl font-bold text-[#e5e1e4] mb-2">
                  Chamomile Apigenin Extract
                </h3>
                <p className="font-['Manrope'] text-xs text-[#e4beb3]/80 leading-relaxed mb-4">
                  Standardized botanical flavonoid paired with strict bedtime caffeine clearance (&le;50 / &le;35 mg active load) to protect natural slow-wave restorative sleep.
                </p>
                <div className="text-[11px] font-['JetBrains_Mono'] text-[#8d90a5] border-t border-[#282a36] pt-3">
                  General Wellness · Sleep Hygiene Support
                </div>
              </div>
            </div>
          )}
        </div>

        {/* SECTION 4: Peer-Reviewed PSG & Wearable Telemetry Evidence */}
        <div id="clinical-telemetry" className="p-8 md:p-12 rounded-3xl bg-[#121318] border border-[#282a36] mb-16 scroll-mt-24">
          <div className="max-w-3xl mb-8">
            <div className="font-['JetBrains_Mono'] text-xs text-[#ffb59e] mb-1">
              Polysomnography &amp; Multi-Modal Bayesian Benchmarks
            </div>
            <h2 className="font-['Space_Grotesk'] text-3xl font-bold text-[#e5e1e4]">
              Why Objective Wearable Telemetry Matters
            </h2>
            <p className="font-['Manrope'] text-sm text-[#e4beb3]/80 mt-2 leading-relaxed">
              Controlled PSG trials (Gardiner et al., 2023 &amp; 2025) prove late caffeine suppresses deep slow-wave sleep even when users perceive normal sleep—and consumer wearables require within-device SDNN/RMSSD z-score normalization rather than raw stage splits.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-5 rounded-xl bg-[#1c1b1d] border border-[#282a36]">
              <div className="text-xs font-['JetBrains_Mono'] text-[#8d90a5]">Unmanaged Caffeine TST Loss</div>
              <div className="font-['JetBrains_Mono'] tabular-nums text-3xl font-bold text-rose-400 mt-2">-45.3 min</div>
              <div className="font-['Manrope'] text-xs text-[#e4beb3]/80 mt-1">
                Gardiner 2023 meta-analysis (24 studies): -7.0% efficiency, -11.4m deep sleep
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#1c1b1d] border border-[#282a36]">
              <div className="text-xs font-['JetBrains_Mono'] text-[#8d90a5]">Melatonin Phase Shift</div>
              <div className="font-['JetBrains_Mono'] tabular-nums text-3xl font-bold text-[#ffb77f] mt-2">~40 min</div>
              <div className="font-['Manrope'] text-xs text-[#e4beb3]/80 mt-1">
                Burke 2015: ~200 mg taken 3h pre-bed delays circadian melatonin onset
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#1c1b1d] border border-[#282a36]">
              <div className="text-xs font-['JetBrains_Mono'] text-[#8d90a5]">Microdose Bedtime Reduction</div>
              <div className="font-['JetBrains_Mono'] tabular-nums text-3xl font-bold text-[#00f0ff] mt-2">-56%</div>
              <div className="font-['Manrope'] text-xs text-[#e4beb3]/80 mt-1">
                Slower clearance / Slow CYP1A2 (7.5 h · Experimental WIP): 5&times;35 mg cuts 23:00 estimate from 127.3 mg to 55.8 mg (88.2% optimal)
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#1c1b1d] border border-dashed border-fuchsia-400/35">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="text-xs font-['JetBrains_Mono'] text-[#8d90a5]">2D Bayesian t½ Precision</span>
                <span className="px-1.5 py-0.5 rounded bg-fuchsia-500/15 border border-fuchsia-400/40 font-['JetBrains_Mono'] text-[9px] text-fuchsia-300">
                  EXPERIMENTAL WIP
                </span>
              </div>
              <div className="font-['JetBrains_Mono'] tabular-nums text-3xl font-bold text-[#ffb59e] mt-2">&plusmn;0.59 h</div>
              <div className="font-['Manrope'] text-xs text-[#e4beb3]/80 mt-1">
                Roadmap / experimental Student-t (&nu;=3) personalization (5.0h &rarr; 6.50h by Day 3; 14–28d full convergence)
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 5: Peer-Reviewed Scientific References */}
        <div id="clinical-citations" className="p-8 rounded-2xl bg-[#1c1b1d] border border-[#282a36] mb-16 scroll-mt-24">
          <h3 className="font-['Space_Grotesk'] text-xl font-bold text-[#e5e1e4] mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-[#ff5a1f] text-[22px]">menu_book</span>
            <span>Peer-Reviewed Pharmacokinetic &amp; Circadian Citations</span>
          </h3>
          <ul className="space-y-3 font-['Manrope'] text-xs text-[#8d90a5] leading-relaxed">
            <li className="flex items-start gap-2.5">
              <span className="text-[#ff5a1f] font-['JetBrains_Mono'] shrink-0">01.</span>
              <span>
                <strong className="text-[#e5e1e4]">McCarthy et al. (Feb 2025):</strong> Randomized crossover pharmacokinetic trial (n = 14, 60 mg) demonstrating commercial sublingual caffeine oral sprays exhibit equivalent Tmax (~90 min, p = 0.06; 5-min p = 0.50) to coffee and energy drinks, while buccal chewing gum (&ge;5 min chew) yields rapid biphasic onset (~10 min &amp; ~45 min, ~85% release).
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-[#ff5a1f] font-['JetBrains_Mono'] shrink-0">02.</span>
              <span>
                <strong className="text-[#e5e1e4]">Gardiner et al. (2023 Sleep Medicine Reviews &amp; 2025 SLEEP):</strong> 24-study PSG meta-analysis (-45.3 min TST, -7.0% efficiency, -11.4 min deep sleep; 8.8h coffee &amp; 13.2h pre-workout cutoffs) and 2025 randomized double-blind RCT (n = 23) quantifying the subjective sleep perception blind spot at 12h &amp; 8h pre-bed for 400 mg doses.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-[#ff5a1f] font-['JetBrains_Mono'] shrink-0">03.</span>
              <span>
                <strong className="text-[#e5e1e4]">Wyatt et al. (2004 Sleep) &amp; Ramakrishnan &amp; Reifman (UMP / 2B-Alert):</strong> Forced-desynchrony demonstration of frequent low-dose caffeine (0.3 mg/kg/h &approx; 21 mg/h) sustaining neurobehavioral vigilance, coupled with the U.S. Army Unified Model of Performance two-process alertness formulation.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-[#ff5a1f] font-['JetBrains_Mono'] shrink-0">04.</span>
              <span>
                <strong className="text-[#e5e1e4]">Burke et al. (2015 Science Translational Medicine):</strong> Demonstration that ~200 mg evening caffeine taken 3 hours before habitual bedtime delays human circadian melatonin phase by ~40 minutes.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-[#ff5a1f] font-['JetBrains_Mono'] shrink-0">05.</span>
              <span>
                <strong className="text-[#e5e1e4]">Antonio et al. (2024 JISSN) &amp; Guest et al. (2021 ISSN Position Stand):</strong> Critical review refuting the 90–120 min morning caffeine delay hypothesis and establishing ergogenic caffeine dosing (3–6 mg/kg; min 2 mg/kg) alongside evening sleep trade-offs.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-[#ff5a1f] font-['JetBrains_Mono'] shrink-0">06.</span>
              <span>
                <strong className="text-[#e5e1e4]">Schyvens et al. (2025), Robbins et al. (2024) &amp; Lee et al. (2023):</strong> Head-to-head polysomnography validations defining consumer wearable accuracy ceilings (91.7–96.3% sleep sensitivity, 29–52% wake specificity, &kappa; = 0.60–0.65 healthy vs. 0.30–0.42 clinic) and Oura RMSSD CCC 0.99 vs. ECG.
              </span>
            </li>
          </ul>
        </div>

        {/* Cross-Link Banner to 3-Pillar Architecture Explorer Page */}
        {onNavigateToCyberPhysical && (
          <div className="mb-10 p-6 sm:p-8 rounded-2xl bg-[#14151c] border border-[#ff5a1f]/30 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#ff5a1f]/15 border border-[#ff5a1f]/30 flex items-center justify-center text-[#ff5a1f] shrink-0">
                <span className="material-symbols-outlined text-[28px]">memory</span>
              </div>
              <div>
                <h4 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4]">
                  Explore Live V1 Android + Wear OS &amp; Roadmap Architecture
                </h4>
                <p className="font-['Manrope'] text-xs text-[#e4beb3]/80">
                  Inspect our live offline-first Kotlin engine, Android Health Connect local sync, privacy-walled AI advisory, plus interactive Roadmap previews of our Rust simulator and multi-wearable expansion.
                </p>
              </div>
            </div>

            <button
              onClick={onNavigateToCyberPhysical}
              className="px-5 py-2.5 rounded-lg bg-[#201f21] border border-[#ff5a1f]/40 hover:bg-[#ff5a1f] text-[#ffb59e] hover:text-[#0e0e10] font-['Space_Grotesk'] font-bold text-xs transition-all cursor-pointer whitespace-nowrap"
            >
              Open Architecture Explorer &rarr;
            </button>
          </div>
        )}

        {/* Non-Medical Personal Wellness Disclaimer */}
        <div className="mb-14 p-4 rounded-xl bg-[#121318] border border-[#282a36] text-xs font-['Manrope'] text-[#8d90a5] leading-relaxed">
          <strong className="text-[#e5e1e4]">Personal Wellness Disclaimer:</strong> Published research citations provide general scientific context for caffeine timing and sleep wellness. GoSwift / Hummingbird Fuel is an offline-first personal wellness estimator—not a medical device—and does not diagnose, treat, cure, or prevent any disease or sleep disorder.
        </div>

        {/* CTA Conversion Box */}
        <div className="p-8 md:p-12 rounded-3xl bg-gradient-to-r from-[#121318] to-[#1a1c24] border border-[#ff5a1f]/30 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="font-['Space_Grotesk'] text-2xl md:text-3xl font-bold text-[#e5e1e4] mb-2">
              Experience 10 mg Metered Circadian Precision
            </h3>
            <p className="font-['Manrope'] text-sm text-[#e4beb3]/80 max-w-lg">
              Sealed non-refillable 500 mg safety-capped pocket flask engineered for exact microdose titration—zero sugar, zero liquid bloat, and DSHEA-compliant labeling.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={onOrderClick}
              className="px-6 py-3.5 rounded-lg bg-gradient-to-r from-[#ff5a1f] to-[#ff8a00] text-[#0e0e10] font-['Space_Grotesk'] font-bold text-xs hover:brightness-110 cursor-pointer whitespace-nowrap"
            >
              Order 24H Kit ($68)
            </button>
            <button
              onClick={onSimulateSpray}
              className="px-5 py-3.5 rounded-lg bg-[#201f21] border border-[#282a36] text-[#ffb59e] font-['JetBrains_Mono'] text-xs hover:bg-[#2a2a2c] cursor-pointer whitespace-nowrap"
            >
              Test 10 mg Mist
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
