import React from 'react';

interface ThreePillarsSectionProps {
  onNavigateCyberPhysical: (subtab: 'overview' | 'algorithm' | 'ingestion' | 'delivery' | 'regulatory') => void;
}

interface PillarCard {
  number: string;
  title: string;
  subtitle: string;
  accentText: string;
  accentBorder: string;
  accentBg: string;
  icon: string;
  liveSummary: string;
  liveSpecs: string[];
  roadmapSpecs: string[];
  metricLabel: string;
  metricValue: string;
  ctaLabel: string;
  targetSubtab: 'algorithm' | 'ingestion' | 'delivery';
}

const PILLARS: PillarCard[] = [
  {
    number: '01',
    title: 'Mobile App',
    subtitle: 'Offline-First Android & Wear OS Estimator',
    accentText: 'text-[#ff5a1f]',
    accentBorder: 'hover:border-[#ff5a1f]/50',
    accentBg: 'bg-[#ff5a1f]/10 border-[#ff5a1f]/25 text-[#ff5a1f]',
    icon: 'smartphone',
    liveSummary:
      'Native Android + Wear OS apps (minSdk 34) with offline-first local Room + DataStore storage and zero cloud account required.',
    liveSpecs: [
      'Deterministic on-device Kotlin pharmacokinetic decay engine for real-time estimated caffeine remaining & bedtime cutoff (timezone & DST-safe)',
      'Fast 1-tap shot & hydration logging on Android phone and Pixel Watch / Wear OS',
      'Configurable daily ceiling and bedtime guardrails stored locally on-device',
    ],
    roadmapSpecs: [
      'Native iOS app, Apple Watch companion, Live Activities & WidgetKit timelines',
      'Shared Rust PK/PD core (Bateman absorption + Borbély–UMP alertness modeling)',
      'Lock Screen, NFC tap, and barcode scanning quick-log triggers',
    ],
    metricLabel: 'V1 RELEASE STATUS',
    metricValue: 'ANDROID + WEAR OS • OFFLINE-FIRST',
    ctaLabel: 'Open PK/PD Bio-Simulator',
    targetSubtab: 'algorithm',
  },
  {
    number: '02',
    title: 'Health Trackers',
    subtitle: 'Local-Only Biometric & Sleep Context',
    accentText: 'text-[#00f0ff]',
    accentBorder: 'hover:border-[#00f0ff]/50',
    accentBg: 'bg-[#00f0ff]/10 border-[#00f0ff]/25 text-[#00f0ff]',
    icon: 'watch',
    liveSummary:
      'Direct Android Health Connect integration with local-only processing, explicit user permission controls, and Leave-No-Trace backup exclusion.',
    liveSpecs: [
      'Android Health Connect 30-day foreground read window for Sleep, HRV, Heart Rate, Steps, Hydration, and Nutrition',
      'Write support for logged Hydration and Nutrition records directly on-device',
      'Local-only processing with strict permission controls and backup exclusion',
    ],
    roadmapSpecs: [
      'Apple HealthKit integration for iPhone & Apple Watch',
      'Direct Oura v2, WHOOP v2, and Garmin integrations (Expanding to 6 Wearable Platforms)',
      'Long-horizon 21-day RMSSD/SDNN trend scoring & sleep-perception gap analysis',
    ],
    metricLabel: 'V1 RELEASE STATUS',
    metricValue: 'HEALTH CONNECT • 30-DAY LOCAL SYNC',
    ctaLabel: 'Inspect Wearable Matrix',
    targetSubtab: 'ingestion',
  },
  {
    number: '03',
    title: 'AI',
    subtitle: 'Privacy-Walled Advisory & Future Adaptive Modeling',
    accentText: 'text-[#ffb77f]',
    accentBorder: 'hover:border-[#ffb77f]/50',
    accentBg: 'bg-[#ffb77f]/10 border-[#ffb77f]/25 text-[#ffb77f]',
    icon: 'neurology',
    liveSummary:
      'Bounded, privacy-walled AI advisory layer (CaffeineAdvisoryAiService) with deterministic fallback translating daily estimates into concise wellness guidance.',
    liveSpecs: [
      'Bounded CaffeineAdvisoryAiService with reliable deterministic fallback',
      'Strict Privacy Wall: architecturally isolated from raw Health Connect records',
      'Can never override deterministic Kotlin ceiling or estimated clearance math',
    ],
    roadmapSpecs: [
      'Adaptive Bayesian (Student-t) personalization learning individual estimated clearance rates over 14–28 nights',
      'Contextual Bandit timing recommendations tailored to daily routines',
      'Expanded on-device local LLM summaries for offline coaching',
    ],
    metricLabel: 'V1 RELEASE STATUS',
    metricValue: 'DETERMINISTIC CORE + PRIVACY-WALLED AI',
    ctaLabel: 'Explore AI Architecture',
    targetSubtab: 'delivery',
  },
];

const ROADMAP_STAGES = [
  {
    version: 'V1 · LIVE NOW',
    badgeClass: 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300',
    borderClass: 'border-emerald-400/35 bg-[#121619]',
    title: 'Offline-First Android & Wear OS Foundation',
    items:
      'Android + Wear OS (minSdk 34) · Kotlin decay engine · 1-tap shot & hydration logging · Android Health Connect (30-day local sync) · Privacy-walled CaffeineAdvisoryAiService',
  },
  {
    version: 'V2 · ROADMAP',
    badgeClass: 'bg-amber-500/10 border-amber-400/35 text-[#ffb77f]',
    borderClass: 'border-[#282a36] bg-[#131315]',
    title: 'Cross-Platform iOS, Rust Core & Multi-Wearable Sync',
    items:
      'Native iOS & Apple Watch · HealthKit, Oura v2, WHOOP v2 & Garmin (6 platforms) · Shared Rust PK/PD core (Bateman + Borbély–UMP) · Lock Screen, NFC & barcode logging',
  },
  {
    version: 'V3 · ROADMAP',
    badgeClass: 'bg-slate-500/15 border-slate-500/35 text-[#8d90a5]',
    borderClass: 'border-[#282a36] bg-[#131315]',
    title: 'Adaptive Bayesian Personalization & Local LLMs',
    items:
      '14–28 night Student-t personalized estimated clearance rates · 21-day RMSSD/SDNN trend scoring · Contextual Bandit timing & expanded on-device LLM summaries',
  },
];

export const ThreePillarsSection: React.FC<ThreePillarsSectionProps> = ({
  onNavigateCyberPhysical,
}) => {
  return (
    <section
      id="three-pillars"
      className="relative w-full bg-[#0e0e10] py-16 md:py-24 border-y border-[#282a36]/70 overflow-hidden"
    >
      {/* Subtle Background Accent Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[760px] h-[280px] bg-gradient-to-r from-[#ff5a1f]/8 via-[#00f0ff]/6 to-[#ffb77f]/8 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-[1280px] mx-auto px-5 md:px-12 relative z-10">
        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12 md:mb-14">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 font-['JetBrains_Mono'] text-[11px] font-bold text-emerald-300 uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Live in V1: Android &amp; Wear OS
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1c1b1d] border border-[#282a36] font-['JetBrains_Mono'] text-[11px] text-[#ffb77f] uppercase tracking-wider">
                Roadmap Transparent
              </span>
            </div>
            <h2 className="font-['Space_Grotesk'] text-3xl sm:text-4xl lg:text-5xl font-bold text-[#e5e1e4] tracking-tight leading-[1.08]">
              The Only System Uniting{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff5a1f] via-[#ffb77f] to-[#00f0ff]">
                All 3 Pillars
              </span>
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="font-['Manrope'] text-sm sm:text-base text-[#e4beb3]/80 leading-relaxed">
              Built on a live offline-first{' '}
              <strong className="text-[#e5e1e4] font-semibold">Android &amp; Wear OS</strong> foundation—with cross-platform wearables and adaptive modeling rolling out next. Uniting a{' '}
              <strong className="text-[#e5e1e4] font-semibold">Mobile App</strong>,{' '}
              <strong className="text-[#e5e1e4] font-semibold">Health Trackers</strong>, and{' '}
              <strong className="text-[#e5e1e4] font-semibold">AI</strong> around exact 10 mg microdosing.
            </p>
          </div>
        </div>

        {/* 3 Pillars Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {PILLARS.map((pillar) => (
            <article
              key={pillar.number}
              className={`group rounded-2xl bg-[#121318] border border-[#282a36] ${pillar.accentBorder} p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1`}
            >
              <div className="space-y-5">
                {/* Top Row: Pillar Number + Icon */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-xl border flex items-center justify-center ${pillar.accentBg}`}
                    >
                      <span className="material-symbols-outlined text-[24px]">{pillar.icon}</span>
                    </div>
                    <div>
                      <span className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-widest text-[#8d90a5] block">
                        Pillar {pillar.number}
                      </span>
                      <h3 className="font-['Space_Grotesk'] text-2xl font-bold text-[#e5e1e4] tracking-tight">
                        {pillar.title}
                      </h3>
                    </div>
                  </div>
                  <span
                    className={`font-['Space_Grotesk'] text-3xl font-bold opacity-20 group-hover:opacity-45 transition-opacity ${pillar.accentText}`}
                  >
                    {pillar.number}
                  </span>
                </div>

                <div>
                  <p className={`font-['JetBrains_Mono'] text-xs uppercase tracking-wider font-semibold mb-2 ${pillar.accentText}`}>
                    {pillar.subtitle}
                  </p>
                  <p className="font-['Manrope'] text-sm text-[#e4beb3]/85 leading-relaxed">
                    {pillar.liveSummary}
                  </p>
                </div>

                {/* BLOCK A: AVAILABLE NOW (LIVE IN V1) */}
                <div className="rounded-xl bg-[#0e0e10] border border-emerald-400/30 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 font-['JetBrains_Mono'] text-[10px] font-bold text-emerald-300 uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      LIVE IN V1
                    </span>
                    <span className="font-['JetBrains_Mono'] text-[10px] text-[#8d90a5] uppercase">
                      Available Now
                    </span>
                  </div>

                  <ul className="space-y-2">
                    {pillar.liveSpecs.map((spec, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs text-[#e5e1e4]/95 leading-snug"
                      >
                        <span className="material-symbols-outlined text-[15px] mt-0.5 shrink-0 text-emerald-400">
                          check_circle
                        </span>
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* BLOCK B: ON THE ROADMAP (PLANNED / IN DEVELOPMENT) */}
                <div className="rounded-xl bg-[#16171d]/70 border border-dashed border-[#383a4a] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-400/30 font-['JetBrains_Mono'] text-[10px] font-bold text-[#ffb77f]/90 uppercase tracking-wider">
                      <span className="material-symbols-outlined text-[12px]">schedule</span>
                      ROADMAP
                    </span>
                    <span className="font-['JetBrains_Mono'] text-[10px] text-[#8d90a5]/80 uppercase">
                      Planned / In Dev
                    </span>
                  </div>

                  <ul className="space-y-2">
                    {pillar.roadmapSpecs.map((spec, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs text-[#8d90a5] leading-snug"
                      >
                        <span className="material-symbols-outlined text-[15px] mt-0.5 shrink-0 text-[#ffb77f]/70">
                          schedule
                        </span>
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Footer Telemetry + Deep Link */}
              <div className="pt-4 mt-5 border-t border-[#282a36]/80 space-y-3.5">
                <div className="flex flex-col gap-0.5 font-['JetBrains_Mono'] text-[11px]">
                  <span className="text-[#8d90a5] text-[10px] uppercase">{pillar.metricLabel}</span>
                  <span className={`font-semibold tabular-nums ${pillar.accentText}`}>
                    {pillar.metricValue}
                  </span>
                </div>

                <button
                  onClick={() => onNavigateCyberPhysical(pillar.targetSubtab)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#1c1b1d] hover:bg-[#232226] border border-[#282a36] hover:border-[#3e4052] text-[#e5e1e4] font-['JetBrains_Mono'] text-xs uppercase tracking-wider font-semibold flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span>{pillar.ctaLabel}</span>
                  <span className={`material-symbols-outlined text-[16px] ${pillar.accentText}`}>
                    arrow_forward
                  </span>
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* V1 -> V2 -> V3 Release Progression Strip */}
        <div className="mt-8 rounded-2xl bg-[#121318] border border-[#282a36] p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
              <span className="font-['JetBrains_Mono'] text-xs uppercase tracking-widest text-[#e5e1e4] font-semibold">
                Release Transparency · V1 Live Foundation &rarr; V2 &amp; V3 Roadmap
              </span>
            </div>
            <span className="font-['JetBrains_Mono'] text-[11px] text-[#8d90a5]">
              Android Package: com.zoewave.probase.goswift
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
            {ROADMAP_STAGES.map((stage) => (
              <div key={stage.version} className={`rounded-xl border p-4 space-y-2 ${stage.borderClass}`}>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full border font-['JetBrains_Mono'] text-[10px] font-bold uppercase tracking-wider ${stage.badgeClass}`}
                >
                  {stage.version}
                </span>
                <div className="font-['Space_Grotesk'] text-sm font-bold text-[#e5e1e4]">
                  {stage.title}
                </div>
                <p className="font-['Manrope'] text-xs text-[#8d90a5] leading-relaxed">
                  {stage.items}
                </p>
              </div>
            ))}
          </div>

          {/* Experimental Work in Progress Research Track */}
          <div className="rounded-xl border border-dashed border-fuchsia-400/35 bg-fuchsia-950/15 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-fuchsia-500/15 border border-fuchsia-400/40 font-['JetBrains_Mono'] text-[10px] font-bold text-fuchsia-300 uppercase tracking-wider">
                  <span className="material-symbols-outlined text-[12px]">science</span>
                  EXPERIMENTAL WORK IN PROGRESS
                </span>
                <span className="font-['Space_Grotesk'] text-xs font-bold text-[#e5e1e4]">
                  R&amp;D Lab Prototypes (Not Part of Shipping V1 Consumer Wellness App)
                </span>
              </div>
              <p className="font-['Manrope'] text-xs text-[#e4beb3]/80 leading-relaxed">
                Ongoing exploratory research includes CYP1A2 metabolic phenotype priors, estimated plasma concentration (mg/L) PK curves, 4-gate pharmacological drug-interaction checks (e.g., CYP1A2 inhibitors / hepatic / maternal rules), and laboratory PSG sleep-perception gap validation.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateCyberPhysical('regulatory')}
              className="px-3.5 py-2 rounded-lg bg-[#1c1b1d] border border-fuchsia-400/35 hover:border-fuchsia-300 text-fuchsia-300 font-['JetBrains_Mono'] text-[11px] uppercase tracking-wider shrink-0 cursor-pointer transition-colors whitespace-nowrap self-start md:self-center"
            >
              Inspect R&amp;D Prototypes &rarr;
            </button>
          </div>
        </div>

        {/* Non-Medical Personal Wellness Disclaimer */}
        <div className="mt-5 px-4 py-3 rounded-xl bg-[#131315] border border-[#282a36]/80 flex items-start gap-2.5 text-xs font-['Manrope'] text-[#8d90a5]">
          <span className="material-symbols-outlined text-[16px] text-[#ffb77f] mt-0.5 shrink-0">info</span>
          <p className="leading-relaxed">
            <strong className="text-[#e5e1e4]">Personal Wellness Estimator — Not a Medical Device:</strong>{' '}
            GoSwift / Hummingbird Fuel is an offline-first personal wellness tool. All estimated caffeine remaining curves, clearance cutoffs, and AI summaries are personal wellness estimates for informational use only and do not constitute medical advice, diagnosis, or treatment.
          </p>
        </div>
      </div>
    </section>
  );
};
