import React from 'react';

interface IntroVideoSectionProps {
  onOrderClick?: () => void;
  onExploreScienceClick?: () => void;
}

export const IntroVideoSection: React.FC<IntroVideoSectionProps> = ({
  onOrderClick,
  onExploreScienceClick,
}) => {
  return (
    <section
      id="intro-video"
      className="relative w-full bg-[#131315] border-t border-b border-[#282a36]/60 py-14 md:py-20 overflow-hidden"
    >
      {/* Subtle Ambient Accent Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[380px] rounded-full bg-gradient-to-r from-[#ff5a1f]/10 via-[#ffb77f]/5 to-[#00f0ff]/10 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-[1280px] mx-auto px-5 md:px-12 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 md:mb-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#121318] border border-[#282a36] text-[#ffb59e] font-['JetBrains_Mono'] text-xs uppercase tracking-widest mb-3">
              <span className="w-2 h-2 rounded-full bg-[#ff5a1f]" />
              <span>System Briefing • Introductory Film</span>
            </div>
            <h2 className="font-['Space_Grotesk'] text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#e5e1e4]">
              Meet <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff5a1f] to-[#ffb77f]">Hummingbird Fuel</span>
            </h2>
            <p className="font-['Manrope'] text-sm sm:text-base text-[#e4beb3]/80 mt-2 leading-relaxed">
              Watch how precision sublingual micro-mist delivery bypasses digestive lag to give you clean circadian focus all day and restorative sleep at night.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {onExploreScienceClick && (
              <button
                onClick={onExploreScienceClick}
                className="px-4 py-2.5 rounded-lg bg-[#1c1b1d] border border-[#282a36] hover:border-[#ff5a1f]/40 text-[#e5e1e4] font-['JetBrains_Mono'] text-xs uppercase tracking-wider transition-all cursor-pointer"
              >
                Explore PK/PD Science
              </button>
            )}
            {onOrderClick && (
              <button
                onClick={onOrderClick}
                className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#ff5a1f] to-[#ff8a00] text-[#0e0e10] font-['Space_Grotesk'] font-bold text-xs uppercase tracking-wider hover:brightness-110 shadow-lg transition-all cursor-pointer"
              >
                Order System
              </button>
            )}
          </div>
        </div>

        {/* Clean Widescreen Obsidian Video Frame */}
        <div className="relative rounded-2xl p-1.5 sm:p-2.5 bg-gradient-to-b from-[#282a36] via-[#1c1b1d] to-[#121318] border border-[#282a36] shadow-[0_20px_60px_rgba(0,0,0,0.65)]">
          <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#0e0e10]">
            <iframe
              className="absolute inset-0 w-full h-full"
              src="https://www.youtube.com/embed/HMZMGq9rml8?rel=0&modestbranding=1"
              title="Hummingbird Fuel Introductory Video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>

          {/* Subtle Bottom Specs Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-3 sm:px-4 pt-3 pb-1 text-[11px] font-['JetBrains_Mono'] text-[#8d90a5]">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-[#ffb59e]">
                <span className="material-symbols-outlined text-[15px] text-[#ff5a1f]">play_circle</span>
                PROTOCOL OVERVIEW
              </span>
              <span className="hidden sm:inline text-[#282a36]">|</span>
              <span className="hidden sm:inline">90s Sublingual Uptake • Zero Sugar • Day / Night Sync</span>
            </div>

            <a
              href="https://youtu.be/HMZMGq9rml8"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#8d90a5] hover:text-[#ffb59e] transition-colors"
            >
              <span>Watch on YouTube</span>
              <span className="material-symbols-outlined text-[14px]">open_in_new</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
