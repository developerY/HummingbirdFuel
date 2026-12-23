import React from 'react';
import { USE_CASE_SCENARIOS } from '../data/products';

export const Testimonials: React.FC = () => {
  return (
    <section className="w-full bg-[#131315] py-16 md:py-24 border-y border-[#282a36]/60">
      <div className="w-full max-w-[1280px] mx-auto px-5 md:px-12">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-2xl mx-auto mb-14">
          <span className="font-['JetBrains_Mono'] text-xs text-[#ffb77f] uppercase tracking-widest font-semibold block mb-2">
            Possible Use Cases
          </span>
          <h2 className="font-['Space_Grotesk'] text-3xl md:text-4xl lg:text-5xl font-bold text-[#e5e1e4] tracking-tight">
            Designed for Real-World Energy &amp; Cutoff Scenarios
          </h2>
          <p className="font-['Manrope'] text-sm md:text-base text-[#e4beb3]/75 mt-4 leading-relaxed">
            Illustrative examples of how metered 10 mg servings and offline-first clearance tracking on Android &amp; Wear OS can fit everyday schedules.
          </p>
        </div>

        {/* Use Cases Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {USE_CASE_SCENARIOS.map((item) => (
            <div
              key={item.id}
              className="p-8 rounded-2xl bg-[#121318] border border-[#282a36] flex flex-col justify-between shadow-sm hover:border-[#ff5a1f]/30 transition-all group"
            >
              <div>
                {/* Icon & Tag */}
                <div className="flex items-center gap-3 mb-5">
                  <div
                    className={`w-11 h-11 rounded-xl bg-[#1c1b1d] border border-[#282a36] flex items-center justify-center shrink-0 ${item.colorClass}`}
                  >
                    <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
                  </div>
                  <span className="font-['JetBrains_Mono'] text-[11px] uppercase tracking-wider text-[#8d90a5] font-semibold">
                    {item.tag}
                  </span>
                </div>

                {/* Title */}
                <h3 className="font-['Space_Grotesk'] text-xl font-bold text-[#e5e1e4] mb-3 leading-snug">
                  {item.title}
                </h3>

                {/* Description */}
                <p className="font-['Manrope'] text-sm text-[#e4beb3]/85 mb-8 leading-relaxed">
                  {item.summary}
                </p>
              </div>

              {/* Example Workflow Strip */}
              <div className="pt-4 border-t border-[#282a36]/60">
                <div className={`font-['JetBrains_Mono'] text-[10px] uppercase tracking-wider font-bold mb-1 ${item.colorClass}`}>
                  {item.workflowLabel}
                </div>
                <div className="font-['JetBrains_Mono'] text-xs text-[#e5e1e4]/90">
                  {item.workflowDetail}
                </div>
              </div>
            </div>
          ))}
        </div>

        <p className="text-center font-['JetBrains_Mono'] text-[11px] text-[#8d90a5] mt-10">
          Illustrative use-case scenarios for personal wellness planning—individual caffeine sensitivity and clearance rates vary.
        </p>
      </div>
    </section>
  );
};
