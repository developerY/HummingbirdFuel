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
  summary: string;
  specs: string[];
  metricLabel: string;
  metricValue: string;
  ctaLabel: string;
  targetSubtab: 'algorithm' | 'ingestion' | 'delivery';
}

const PILLARS: PillarCard[] = [
  {
    number: '01',
    title: 'Mobile App',
    subtitle: 'Deterministic On-Device Bio-Control',
    accentText: 'text-[#ff5a1f]',
    accentBorder: 'hover:border-[#ff5a1f]/50',
    accentBg: 'bg-[#ff5a1f]/10 border-[#ff5a1f]/25 text-[#ff5a1f]',
    icon: 'smartphone',
    summary:
      'Native iOS and Android apps powered by a shared Rust pharmacokinetic core that computes your real-time Bateman caffeine curve, Borbély–UMP alertness, and exact bedtime clearance cutoff locally on your phone.',
    specs: [
      'Sub-10s 1-tap logging via Watch, Lock Screen, NFC & barcode',
      'Live Activity countdowns (8h) & 32-slot WidgetKit timelines',
      'Hard-coded 4-gate safety guardrails (400 mg cap & drug checks)',
    ],
    metricLabel: 'LOGGING FRICTION',
    metricValue: '< 10 SEC · OFFLINE-FIRST',
    ctaLabel: 'Open PK/PD Bio-Simulator',
    targetSubtab: 'algorithm',
  },
  {
    number: '02',
    title: 'Health Trackers',
    subtitle: 'Automated Biometric Sleep & HRV Sync',
    accentText: 'text-[#00f0ff]',
    accentBorder: 'hover:border-[#00f0ff]/50',
    accentBg: 'bg-[#00f0ff]/10 border-[#00f0ff]/25 text-[#00f0ff]',
    icon: 'watch',
    summary:
      'Connects directly to Apple Watch, Oura Ring, WHOOP, Garmin, and Android Health Connect to capture overnight sleep efficiency, sleep onset latency, and 21-day RMSSD/SDNN z-scores—catching hidden caffeine disruption you cannot feel.',
    specs: [
      'Apple HealthKit (iOS 27 RMSSD) & Health Connect (API 36)',
      'Native Oura v2, WHOOP v2, Garmin & Google Health API v4',
      'Detects Gardiner (2025) sleep perception blind spots objectively',
    ],
    metricLabel: 'ECOSYSTEM COVERAGE',
    metricValue: '6 WEARABLE PLATFORMS',
    ctaLabel: 'Inspect Wearable Matrix',
    targetSubtab: 'ingestion',
  },
  {
    number: '03',
    title: 'AI',
    subtitle: 'Bayesian Personalization & Hybrid Coaching',
    accentText: 'text-[#ffb77f]',
    accentBorder: 'hover:border-[#ffb77f]/50',
    accentBg: 'bg-[#ffb77f]/10 border-[#ffb77f]/25 text-[#ffb77f]',
    icon: 'neurology',
    summary:
      'A 2D Bayesian Student-t filter continuously learns your true CYP1A2 clearance half-life (2–12 h) from wearable sleep data, paired with a 3-tier hybrid AI coach that translates numbers into concise daily guidance without ever overriding safety math.',
    specs: [
      'Learns personal caffeine half-life within ~14–28 nights',
      'On-device private AI summaries + Contextual Bandit timing',
      'Strictly isolated from deterministic Rust dosing safety gates',
    ],
    metricLabel: 'ADAPTIVE ENGINE',
    metricValue: 'BAYESIAN t(ν=3) + HYBRID AI',
    ctaLabel: 'Explore AI Architecture',
    targetSubtab: 'delivery',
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
            <span className="font-['JetBrains_Mono'] text-xs text-[#ffb59e] uppercase tracking-widest font-semibold block mb-3">
              Category-First Closed-Loop Architecture
            </span>
            <h2 className="font-['Space_Grotesk'] text-3xl sm:text-4xl lg:text-5xl font-bold text-[#e5e1e4] tracking-tight leading-[1.08]">
              The Only System Uniting{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff5a1f] via-[#ffb77f] to-[#00f0ff]">
                All 3 Pillars
              </span>
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="font-['Manrope'] text-sm sm:text-base text-[#e4beb3]/80 leading-relaxed">
              Ordinary caffeine products guess your dose, and standalone wearables only report sleep damage after the fact. Hummingbird Fuel is the only closed-loop system combining a{' '}
              <strong className="text-[#e5e1e4] font-semibold">Mobile App</strong>,{' '}
              <strong className="text-[#e5e1e4] font-semibold">Health Trackers</strong>, and{' '}
              <strong className="text-[#e5e1e4] font-semibold">AI</strong> to calibrate every 10 mg microdose to your biology.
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
              <div>
                {/* Top Row: Pillar Number + Icon */}
                <div className="flex items-center justify-between mb-6">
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

                <p className={`font-['JetBrains_Mono'] text-xs uppercase tracking-wider font-semibold mb-3 ${pillar.accentText}`}>
                  {pillar.subtitle}
                </p>

                <p className="font-['Manrope'] text-sm text-[#e4beb3]/80 leading-relaxed mb-5">
                  {pillar.summary}
                </p>

                {/* Key Capabilities */}
                <ul className="space-y-2.5 mb-6">
                  {pillar.specs.map((spec, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#e5e1e4]/90 leading-snug"
                    >
                      <span className={`material-symbols-outlined text-[16px] mt-0.5 shrink-0 ${pillar.accentText}`}>
                        check_circle
                      </span>
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Footer Telemetry + Deep Link */}
              <div className="pt-4 border-t border-[#282a36]/80 space-y-3.5">
                <div className="flex items-center justify-between gap-2 font-['JetBrains_Mono'] text-[11px]">
                  <span className="text-[#8d90a5] uppercase">{pillar.metricLabel}</span>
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

        {/* Closed-Loop Synchronization Bar */}
        <div className="mt-8 rounded-2xl bg-[#131315] border border-[#282a36] p-5 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-center gap-3 shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff5a1f] shadow-[0_0_10px_#ff5a1f]" />
              <span className="font-['JetBrains_Mono'] text-xs uppercase tracking-widest text-[#e5e1e4] font-semibold">
                Continuous 24H Closed-Loop
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 flex-1 lg:max-w-3xl">
              <div className="flex items-center gap-2.5 rounded-xl bg-[#1c1b1d] border border-[#282a36] px-3.5 py-2.5">
                <span className="font-['JetBrains_Mono'] text-xs font-bold text-[#ff5a1f]">01</span>
                <span className="font-['Manrope'] text-xs text-[#e4beb3]">
                  <strong className="text-[#e5e1e4]">Mobile App</strong> logs exact 10 mg sprays &amp; tracks live clearance
                </span>
              </div>

              <div className="flex items-center gap-2.5 rounded-xl bg-[#1c1b1d] border border-[#282a36] px-3.5 py-2.5">
                <span className="font-['JetBrains_Mono'] text-xs font-bold text-[#00f0ff]">02</span>
                <span className="font-['Manrope'] text-xs text-[#e4beb3]">
                  <strong className="text-[#e5e1e4]">Health Trackers</strong> measure true overnight sleep &amp; HRV impact
                </span>
              </div>

              <div className="flex items-center gap-2.5 rounded-xl bg-[#1c1b1d] border border-[#282a36] px-3.5 py-2.5">
                <span className="font-['JetBrains_Mono'] text-xs font-bold text-[#ffb77f]">03</span>
                <span className="font-['Manrope'] text-xs text-[#e4beb3]">
                  <strong className="text-[#e5e1e4]">AI</strong> recalibrates your half-life &amp; tomorrow’s cutoff window
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
