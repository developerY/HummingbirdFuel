import React from 'react';

interface CircadianProtocolProps {
  onLearnMore?: () => void;
}

export const CircadianProtocol: React.FC<CircadianProtocolProps> = ({ onLearnMore }) => {
  return (
    <section className="w-full bg-[#0e0e10] py-16 md:py-24 relative" id="fuel-protocol">
      <div className="w-full max-w-[1280px] mx-auto px-5 md:px-12">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-2xl mx-auto mb-14">
          <span className="font-['JetBrains_Mono'] text-xs text-[#ffb59e] mb-2 font-semibold">
            Circadian Bio-Control Protocol
          </span>
          <h2 className="font-['Space_Grotesk'] text-3xl md:text-4xl lg:text-5xl font-bold text-[#e5e1e4] tracking-tight mb-4">
            Energy All Day. Sleep All Night.
          </h2>
          <p className="font-['Manrope'] text-sm md:text-base text-[#e4beb3]/80 leading-relaxed">
            Conventional 200+ mg boluses overshoot the 180 mg comfort ceiling and leave elevated caffeine remaining at bedtime. Hummingbird Fuel couples front-loaded 10 mg metered microdoses with configurable daily ceilings and bedtime cutoff windows (individualized CYP1A2 clearance windows: <span className="text-fuchsia-300">experimental work in progress</span>).
          </p>
        </div>

        {/* Dual Protocol Cards (AM / PM Split) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* AM PROTOCOL: DAY FUEL */}
          <div className="relative rounded-2xl bg-[#121318] border border-[#282a36] p-7 md:p-9 flex flex-col justify-between overflow-hidden group hover:bg-[#1a1c24] transition-all">
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="font-['JetBrains_Mono'] text-xs text-[#ffb59e] font-semibold">
                  Phase 01 · AM Daytime Microdosing
                </span>
                <span className="material-symbols-outlined text-[#ff5a1f] text-[28px]">
                  light_mode
                </span>
              </div>

              <h3 className="font-['Space_Grotesk'] text-2xl md:text-3xl font-bold text-[#e5e1e4] mb-3">
                Day Fuel: Precision Titration
              </h3>

              <p className="font-['Manrope'] text-sm md:text-base text-[#e4beb3]/80 mb-6 leading-relaxed">
                Delivers exact 10 mg metered caffeine micro-aliquots alongside Lion’s Mane extract and methylated B-vitamins—tracked against your estimated clearance curve and configurable daily ceiling.
              </p>

              {/* Metric list */}
              <ul className="flex flex-col gap-3.5 mb-8">
                <li className="flex items-start gap-3 font-['Manrope'] text-sm text-[#e5e1e4]">
                  <span className="material-symbols-outlined text-[#ffb77f] text-[20px] shrink-0 mt-0.5">
                    check_circle
                  </span>
                  <span>Keeps estimated caffeine remaining below 180 mg (~3.8 mg/L plasma estimate: <span className="text-fuchsia-300">experimental work in progress</span>) to help avoid afternoon jitters</span>
                </li>
                <li className="flex items-start gap-3 font-['Manrope'] text-sm text-[#e5e1e4]">
                  <span className="material-symbols-outlined text-[#ffb77f] text-[20px] shrink-0 mt-0.5">
                    check_circle
                  </span>
                  <span>Zero sugar, zero liquid bloat, and zero retail café 8–9&times; dose volatility</span>
                </li>
                <li className="flex items-start gap-3 font-['Manrope'] text-sm text-[#e5e1e4]">
                  <span className="material-symbols-outlined text-[#ffb77f] text-[20px] shrink-0 mt-0.5">
                    check_circle
                  </span>
                  <span>Front-loaded slots cut slower-clearance bedtime estimates by 56% with half the caffeine</span>
                </li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-[#201f21] border border-[#282a36] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-['JetBrains_Mono'] text-xs text-[#8d90a5]">CADENCE:</span>
                <span className="font-['JetBrains_Mono'] text-xs text-[#e5e1e4] font-semibold">
                  10–40 mg &ge;60 min Apart
                </span>
              </div>
              <span className="font-['JetBrains_Mono'] text-xs text-[#ff5a1f] font-bold">
                CAP: &le;400 mg/24h
              </span>
            </div>
          </div>

          {/* PM PROTOCOL: NIGHT RESET */}
          <div className="relative rounded-2xl bg-[#121318] border border-[#282a36] p-7 md:p-9 flex flex-col justify-between overflow-hidden group hover:bg-[#1a1c24] transition-all">
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="font-['JetBrains_Mono'] text-xs text-[#00f0ff] font-semibold">
                  Phase 02 · PM Sleep Wellness
                </span>
                <span className="material-symbols-outlined text-[#00f0ff] text-[28px]">
                  bedtime
                </span>
              </div>

              <h3 className="font-['Space_Grotesk'] text-2xl md:text-3xl font-bold text-[#e5e1e4] mb-3">
                Night Reset: Clearance &amp; Calm
              </h3>

              <p className="font-['Manrope'] text-sm md:text-base text-[#e4beb3]/80 mb-6 leading-relaxed">
                Enforces an individualized afternoon cutoff (&le;50 mg standard, &le;35 mg slow metabolizer at bedtime) paired with L-Theanine, Chelated Magnesium Bisglycinate, and apigenin for evening decompression.
              </p>

              {/* Metric list */}
              <ul className="flex flex-col gap-3.5 mb-8">
                <li className="flex items-start gap-3 font-['Manrope'] text-sm text-[#e5e1e4]">
                  <span className="material-symbols-outlined text-[#00f0ff] text-[20px] shrink-0 mt-0.5">
                    check_circle
                  </span>
                  <span>Protects endogenous melatonin phase (zero intake within 3h of bed; Burke et al., 2015)</span>
                </li>
                <li className="flex items-start gap-3 font-['Manrope'] text-sm text-[#e5e1e4]">
                  <span className="material-symbols-outlined text-[#00f0ff] text-[20px] shrink-0 mt-0.5">
                    check_circle
                  </span>
                  <span>Pairs with local Android Health Connect sleep &amp; HRV context (30-day window)</span>
                </li>
                <li className="flex items-start gap-3 font-['Manrope'] text-sm text-[#e5e1e4]">
                  <span className="material-symbols-outlined text-[#00f0ff] text-[20px] shrink-0 mt-0.5">
                    check_circle
                  </span>
                  <span>Zero synthetic melatonin and zero morning grogginess</span>
                </li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-[#201f21] border border-[#282a36] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-['JetBrains_Mono'] text-xs text-[#8d90a5]">TARGET:</span>
                <span className="font-['JetBrains_Mono'] text-xs text-[#e5e1e4] font-semibold">
                  &le;50 mg (&le;35 mg Slower) at Bed
                </span>
              </div>
              <span className="font-['JetBrains_Mono'] text-xs text-[#00f0ff] font-bold">
                BEDTIME CUTOFF (BAYES SYNC: EXPERIMENTAL WIP)
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
