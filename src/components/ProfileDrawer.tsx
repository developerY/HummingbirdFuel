import React from 'react';

interface ProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToStore: () => void;
}

export const ProfileDrawer: React.FC<ProfileDrawerProps> = ({
  isOpen,
  onClose,
  onNavigateToStore
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div onClick={onClose} className="absolute inset-0 bg-black/75 backdrop-blur-sm" />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#121318] border-l border-[#282a36] shadow-2xl flex flex-col justify-between">
          {/* Header */}
          <div className="p-6 border-b border-[#282a36] flex items-center justify-between bg-[#1c1b1d]">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#ffb59e]/20 border border-[#ffb59e]/50 flex items-center justify-center font-['JetBrains_Mono'] text-xs font-bold text-[#ffb59e]">
                UI
              </div>
              <div>
                <h2 className="font-['Space_Grotesk'] text-base font-bold text-[#e5e1e4]">
                  Sample Wellness Profile
                </h2>
                <div className="text-[11px] font-['JetBrains_Mono'] text-[#ffb77f]">
                  Illustrative Demo • No Cloud Account Required
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-[#201f21] text-[#8d90a5] hover:text-[#e5e1e4] cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Explicit Sample Preview Banner */}
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/35 text-xs font-['Manrope'] text-[#e4beb3]/90 leading-relaxed">
              <div className="font-['JetBrains_Mono'] text-[10px] font-bold text-[#ffb77f] uppercase tracking-wider mb-1">
                Sample UI Preview — Not Live User Data
              </div>
              This drawer illustrates how our offline-first Android &amp; Wear OS app displays personal estimates locally on-device. No personal account or web login is active here.
            </div>

            {/* Sample Circadian Adherence Example */}
            <div className="p-4 rounded-xl bg-[#1c1b1d] border border-[#282a36]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-['JetBrains_Mono'] text-[#8d90a5] uppercase">
                  Example Cutoff Consistency
                </span>
                <span className="text-xs font-['JetBrains_Mono'] text-[#ffb59e] font-bold">
                  Sample: 14-Day Log
                </span>
              </div>
              <div className="w-full h-2 bg-[#201f21] rounded-full overflow-hidden mb-2">
                <div className="h-full bg-gradient-to-r from-[#ff5a1f] to-[#00f0ff] w-3/4 rounded-full" />
              </div>
              <div className="text-[11px] font-['Manrope'] text-[#e4beb3]/80">
                Illustrative goal: logging front-loaded 10 mg servings locally to keep estimated caffeine remaining below a configured bedtime target.
              </div>
            </div>

            {/* Health Connect Local Summary Example */}
            <div>
              <div className="text-xs font-['JetBrains_Mono'] text-[#e5e1e4] font-bold uppercase tracking-wider mb-3">
                Health Connect Local View (V1 Example)
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-lg bg-[#1c1b1d] border border-[#282a36]">
                  <div className="text-[10px] font-['JetBrains_Mono'] text-[#8d90a5]">Example Sleep Read</div>
                  <div className="font-['Space_Grotesk'] text-lg font-bold text-[#00f0ff] mt-0.5">7h 42m</div>
                  <div className="text-[10px] text-[#8d90a5] mt-1">30-day local sync</div>
                </div>
                <div className="p-3.5 rounded-lg bg-[#1c1b1d] border border-[#282a36]">
                  <div className="text-[10px] font-['JetBrains_Mono'] text-[#8d90a5]">Est. Bedtime Target</div>
                  <div className="font-['Space_Grotesk'] text-lg font-bold text-[#ffb59e] mt-0.5">&le;50 mg</div>
                  <div className="text-[10px] text-[#8d90a5] mt-1">Configurable cutoff</div>
                </div>
              </div>
              <div className="mt-3 p-3 rounded-lg bg-fuchsia-950/15 border border-dashed border-fuchsia-400/35 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 font-['JetBrains_Mono'] text-[10px] font-bold text-fuchsia-300 uppercase">
                    <span className="material-symbols-outlined text-[12px]">science</span>
                    Experimental Work in Progress
                  </span>
                  <span className="font-['JetBrains_Mono'] text-[9px] text-[#8d90a5]">Roadmap R&amp;D</span>
                </div>
                <div className="text-[11px] font-['Manrope'] text-[#e4beb3]/80">
                  Direct Oura, WHOOP, Garmin, and 21-day HRV baseline trends are on our roadmap and not active in V1.
                </div>
              </div>
            </div>

            {/* Example Daily Cadence */}
            <div>
              <div className="text-xs font-['JetBrains_Mono'] text-[#e5e1e4] font-bold uppercase tracking-wider mb-3">
                Example Target Cadence
              </div>
              <div className="space-y-2.5">
                <div className="p-3 rounded-lg bg-[#1c1b1d] border border-[#282a36] flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-[#ff5a1f] text-[20px]">wb_sunny</span>
                    <div>
                      <div className="text-xs font-['Space_Grotesk'] font-bold text-[#e5e1e4]">AM Day Fuel (Target)</div>
                      <div className="text-[11px] text-[#8d90a5]">Example: 2× 10 mg at 07:30 AM</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-['JetBrains_Mono'] text-[#ffb77f] font-bold px-2 py-0.5 rounded bg-[#201f21]">
                    SAMPLE
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-[#1c1b1d] border border-[#282a36] flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-[#00f0ff] text-[20px]">nightlight</span>
                    <div>
                      <div className="text-xs font-['Space_Grotesk'] font-bold text-[#e5e1e4]">PM Night Reset (Target)</div>
                      <div className="text-[11px] text-[#8d90a5]">Example: 2 sprays pre-bedtime</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-['JetBrains_Mono'] text-[#00f0ff] font-bold px-2 py-0.5 rounded bg-[#201f21]">
                    SAMPLE
                  </span>
                </div>
              </div>
            </div>

            {/* Lab Formulation Status Card */}
            <div className="p-4 rounded-xl bg-[#1c1b1d] border border-[#282a36]">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-['JetBrains_Mono'] text-[#e5e1e4] font-bold">
                  Closed Alpha / Beta Hardware
                </span>
                <span className="text-[10px] font-['JetBrains_Mono'] text-[#ffb77f]">
                  In Lab R&amp;D
                </span>
              </div>
              <div className="text-xs text-[#8d90a5] font-['Manrope'] mb-3">
                Physical spray products are still formulating in our labs and are not yet shipping to the general public.
              </div>
              <button
                onClick={() => {
                  onClose();
                  onNavigateToStore();
                }}
                className="w-full py-2 rounded-lg bg-[#2a2a2c] hover:bg-[#353437] text-xs font-['JetBrains_Mono'] uppercase tracking-wider text-[#e5e1e4] cursor-pointer"
              >
                Explore Lab Store Concepts
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-[#282a36] bg-[#1c1b1d]">
            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-lg bg-[#201f21] hover:bg-[#2a2a2c] text-[#8d90a5] hover:text-[#e5e1e4] font-['JetBrains_Mono'] text-xs uppercase tracking-wider cursor-pointer"
            >
              Close Preview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
