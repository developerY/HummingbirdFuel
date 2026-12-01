import React from 'react';

export const DeliveryPhysics: React.FC = () => {
  return (
    <section className="w-full bg-[#131315] py-16 md:py-24 border-y border-[#282a36]/60">
      <div className="w-full max-w-[1280px] mx-auto px-5 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-14">
          <div className="lg:col-span-6">
            <span className="font-['JetBrains_Mono'] text-xs text-[#ffb59e] font-semibold block mb-2">
              Evidence-Based Microdose Titration
            </span>
            <h2 className="font-['Space_Grotesk'] text-3xl md:text-4xl lg:text-5xl font-bold text-[#e5e1e4] tracking-tight">
              Why 10 mg Metered Microdosing Outperforms High-Variance Coffee &amp; Energy Drinks
            </h2>
          </div>
          <div className="lg:col-span-6">
            <p className="font-['Manrope'] text-base md:text-lg text-[#e4beb3]/80 leading-relaxed">
              Oral caffeine is already ~99% bioavailable—what breaks focus and sleep is retail coffee’s 8–9&times; caffeine volatility and 200+ mg bolus spikes. Metered 10 mg actuations enable exact front-loaded titration (Wyatt et al., 2004) without sugar, liquid bloat, or late-night carryover.
            </p>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1 */}
          <div className="p-6 rounded-2xl bg-[#121318] border border-[#282a36] flex flex-col justify-between hover:-translate-y-1 transition-transform group">
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#201f21] border border-[#282a36] flex items-center justify-center text-[#ffb59e] mb-5 group-hover:border-[#ff5a1f]/40 transition-colors">
                <span className="material-symbols-outlined text-[26px]">tune</span>
              </div>
              <h3 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4] mb-2">
                10 mg Exact Determinism
              </h3>
              <p className="font-['Manrope'] text-sm text-[#e4beb3]/80 leading-relaxed">
                Every actuation dispenses an exact 10 mg micro-aliquot, eliminating retail coffee’s 8–9&times; caffeine variance across shops and brew methods.
              </p>
            </div>
            <div className="mt-6 pt-3 border-t border-[#282a36]/60 font-['JetBrains_Mono'] tabular-nums text-xs text-[#ffb77f] font-semibold">
              INCREMENT: 10 mg / ACTUATION
            </div>
          </div>

          {/* Card 2 */}
          <div className="p-6 rounded-2xl bg-[#121318] border border-[#282a36] flex flex-col justify-between hover:-translate-y-1 transition-transform group">
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#201f21] border border-[#282a36] flex items-center justify-center text-[#ffb77f] mb-5 group-hover:border-[#ff8a00]/40 transition-colors">
                <span className="material-symbols-outlined text-[26px]">query_stats</span>
              </div>
              <h3 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4] mb-2">
                Bateman Zero-Jitter Plateau
              </h3>
              <p className="font-['Manrope'] text-sm text-[#e4beb3]/80 leading-relaxed">
                Front-loaded 20–40 mg microdoses keep estimated caffeine remaining safely under the 180 mg comfort ceiling (~3.8 mg/L plasma model: <span className="text-fuchsia-300">experimental work in progress</span>) while cutting slower-clearance bedtime estimates by 56%.
              </p>
            </div>
            <div className="mt-6 pt-3 border-t border-[#282a36]/60 font-['JetBrains_Mono'] tabular-nums text-xs text-[#ffb77f] font-semibold">
              OPTIMAL COVERAGE: 88.2% WORKDAY
            </div>
          </div>

          {/* Card 3 */}
          <div className="p-6 rounded-2xl bg-[#121318] border border-[#282a36] flex flex-col justify-between hover:-translate-y-1 transition-transform group">
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#201f21] border border-[#282a36] flex items-center justify-center text-[#ffb95a] mb-5 group-hover:border-[#ffb95a]/40 transition-colors">
                <span className="material-symbols-outlined text-[26px]">bolt</span>
              </div>
              <h3 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4] mb-2">
                Zero Sugar &amp; Buccal Option
              </h3>
              <p className="font-['Manrope'] text-sm text-[#e4beb3]/80 leading-relaxed">
                Zero liquid bloat or glycemic spikes (kₐ = 2.06 /h oral spray). When rapid ~10-minute onset is needed, pair with buccal chewing gum (kₐ = 3.21 /h, &ge;5 min chew).
              </p>
            </div>
            <div className="mt-6 pt-3 border-t border-[#282a36]/60 font-['JetBrains_Mono'] tabular-nums text-xs text-[#ffb95a] font-semibold">
              GLYCEMIC INDEX: 0.0 · F ≈ 0.99
            </div>
          </div>

          {/* Card 4 */}
          <div className="p-6 rounded-2xl bg-[#121318] border border-[#282a36] flex flex-col justify-between hover:-translate-y-1 transition-transform group">
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#201f21] border border-[#282a36] flex items-center justify-center text-[#00f0ff] mb-5 group-hover:border-[#00f0ff]/40 transition-colors">
                <span className="material-symbols-outlined text-[26px]">verified_user</span>
              </div>
              <h3 className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4] mb-2">
                500 mg Safety-Capped Flask
              </h3>
              <p className="font-['Manrope'] text-sm text-[#e4beb3]/80 leading-relaxed">
                Sealed, non-refillable opaque child-resistant actuator capped at 500 mg total payload (50 sprays)—well below 1 g toxicity and aligned with FDA DSHEA guidance.
              </p>
            </div>
            <div className="mt-6 pt-3 border-t border-[#282a36]/60 font-['JetBrains_Mono'] tabular-nums text-xs text-[#00f0ff] font-semibold">
              PAYLOAD: 500 mg MAX (50 SPRAYS)
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
