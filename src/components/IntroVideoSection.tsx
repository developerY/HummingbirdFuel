import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, RotateCcw } from 'lucide-react';

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        options: {
          videoId: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: (event: { target: YTPlayerInstance }) => void;
            onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
          };
        }
      ) => YTPlayerInstance;
      PlayerState?: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
        BUFFERING: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
}

interface IntroVideoSectionProps {
  onOrderClick?: () => void;
  onExploreScienceClick?: () => void;
}

const YOUTUBE_VIDEO_ID = 'HMZMGq9rml8';

export const IntroVideoSection: React.FC<IntroVideoSectionProps> = ({
  onOrderClick,
  onExploreScienceClick,
}) => {
  const playerMountRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const frameContainerRef = useRef<HTMLDivElement | null>(null);
  const pendingPlayRef = useRef(false);

  const [isReady, setIsReady] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [posterSrc, setPosterSrc] = useState(
    `https://i.ytimg.com/vi/${YOUTUBE_VIDEO_ID}/maxresdefault.jpg`
  );

  // Initialize YouTube IFrame Player API
  useEffect(() => {
    let isMounted = true;

    const initPlayer = () => {
      if (!isMounted || !playerMountRef.current || !window.YT?.Player) return;

      // Clear any previous instance
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore destroy errors
        }
      }

      playerRef.current = new window.YT.Player(playerMountRef.current, {
        videoId: YOUTUBE_VIDEO_ID,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          enablejsapi: 1,
          origin: typeof window !== 'undefined' ? window.location.origin : '',
        },
        events: {
          onReady: (event) => {
            if (!isMounted) return;
            setIsReady(true);
            try {
              setIsMuted(event.target.isMuted());
            } catch {
              // ignore
            }
            if (pendingPlayRef.current) {
              pendingPlayRef.current = false;
              event.target.unMute();
              setIsMuted(false);
              event.target.playVideo();
            }
          },
          onStateChange: (event) => {
            if (!isMounted) return;
            const state = event.data;
            // 1 = PLAYING, 2 = PAUSED, 0 = ENDED
            if (state === 1) {
              setHasStarted(true);
              setIsPlaying(true);
            } else if (state === 2) {
              setIsPlaying(false);
            } else if (state === 0) {
              setIsPlaying(false);
              setProgress(100);
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      const existingCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        existingCallback?.();
        initPlayer();
      };

      const existingScript = document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]'
      );
      if (!existingScript) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.async = true;
        document.body.appendChild(tag);
      }
    }

    return () => {
      isMounted = false;
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
        playerRef.current = null;
      }
    };
  }, []);

  // Poll playback progress while playing
  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      try {
        const duration = player.getDuration();
        const current = player.getCurrentTime();
        if (duration > 0) {
          setProgress(Math.min(100, (current / duration) * 100));
        }
      } catch {
        // ignore polling error
      }
    }, 300);

    return () => window.clearInterval(interval);
  }, [isPlaying]);

  const handleTogglePlay = () => {
    const player = playerRef.current;
    if (!player || !isReady) {
      pendingPlayRef.current = true;
      setHasStarted(true);
      setIsPlaying(true);
      return;
    }

    if (isPlaying) {
      player.pauseVideo();
      setIsPlaying(false);
    } else {
      if (!hasStarted) {
        player.unMute();
        setIsMuted(false);
      }
      setHasStarted(true);
      player.playVideo();
      setIsPlaying(true);
    }
  };

  const handleToggleMute = () => {
    const player = playerRef.current;
    if (!player || !isReady) {
      setIsMuted((prev) => !prev);
      return;
    }

    if (isMuted) {
      player.unMute();
      setIsMuted(false);
    } else {
      player.mute();
      setIsMuted(true);
    }
  };

  const handleRestart = () => {
    const player = playerRef.current;
    setProgress(0);
    setHasStarted(true);
    if (!player || !isReady) {
      pendingPlayRef.current = true;
      setIsPlaying(true);
      return;
    }
    player.seekTo(0, true);
    player.playVideo();
    setIsPlaying(true);
  };

  const handleFullscreen = () => {
    const container = frameContainerRef.current;
    if (!container) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (container.requestFullscreen) {
      container.requestFullscreen().catch(() => {});
    }
  };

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
              Watch how exact 10 mg metered fractionation and sleep-constrained pharmacokinetic modeling deliver steady daytime alertness while protecting restorative sleep at night.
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
                Explore Lab Store
              </button>
            )}
          </div>
        </div>

        {/* Clean Widescreen Obsidian Video Frame */}
        <div
          ref={frameContainerRef}
          className="relative rounded-2xl p-1.5 sm:p-2.5 bg-gradient-to-b from-[#282a36] via-[#1c1b1d] to-[#121318] border border-[#282a36] shadow-[0_20px_60px_rgba(0,0,0,0.65)]"
        >
          <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#0e0e10] group">
            {/* YouTube IFrame Player Target */}
            <div
              ref={playerMountRef}
              className="absolute inset-0 w-full h-full [&>iframe]:w-full [&>iframe]:h-full"
            />

            {/* Pre-playback Poster Cover so default YouTube badge never clashes */}
            {!hasStarted && (
              <img
                src={posterSrc}
                onError={() =>
                  setPosterSrc(`https://i.ytimg.com/vi/${YOUTUBE_VIDEO_ID}/hqdefault.jpg`)
                }
                alt="Hummingbird Fuel Introductory Video Preview"
                className="absolute inset-0 w-full h-full object-cover z-10 transition-opacity duration-500"
              />
            )}

            {/* Clickable Video Surface to Toggle Play/Pause */}
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={isPlaying ? 'Pause video' : 'Play video'}
              className="absolute inset-0 z-20 w-full h-full cursor-pointer focus:outline-none bg-gradient-to-t from-black/55 via-transparent to-black/15"
            />

            {/* Floating Frosted Glass Control Bar Overlay */}
            <div className="absolute bottom-3 left-3 right-3 sm:bottom-5 sm:left-5 sm:right-5 z-30 pointer-events-auto">
              <div className="relative rounded-2xl bg-[#121318]/65 backdrop-blur-xl border border-white/15 px-3.5 sm:px-5 py-2.5 sm:py-3 shadow-[0_12px_36px_rgba(0,0,0,0.55)] flex items-center justify-between gap-4 overflow-hidden">
                {/* Ultra-subtle Playback Progress Hairline */}
                <div
                  className="absolute top-0 left-0 h-[2px] bg-gradient-to-r from-[#ff5a1f] via-[#ffb77f] to-[#00f0ff] transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />

                {/* Left Control Buttons Cluster */}
                <div className="flex items-center gap-2.5 sm:gap-3">
                  {/* White Primary Play / Pause Button */}
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    aria-label={isPlaying ? 'Pause video' : 'Play video'}
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#f4f2f0] hover:bg-white text-[#121318] flex items-center justify-center shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                    ) : (
                      <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current ml-0.5" />
                    )}
                  </button>

                  {/* Circular Mute / Unmute Button */}
                  <button
                    type="button"
                    onClick={handleToggleMute}
                    aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                    title={isMuted ? 'Unmute audio' : 'Mute audio'}
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/45 hover:bg-black/70 border border-white/15 text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer"
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4 text-[#ffb4ab]" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-white" />
                    )}
                  </button>

                  {/* Circular Replay / Restart Button */}
                  <button
                    type="button"
                    onClick={handleRestart}
                    aria-label="Restart video"
                    title="Restart video"
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/45 hover:bg-black/70 border border-white/15 text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4 text-white" />
                  </button>
                </div>

                {/* Right Editorial Caption & Sound Status */}
                <div className="flex items-center gap-2.5 sm:gap-3 text-right min-w-0">
                  <span className="hidden sm:inline font-serif italic text-white/95 text-sm md:text-base tracking-wide truncate">
                    “Energy All Day. Sleep All Night.”
                  </span>
                  <span className="hidden sm:inline text-white/40 text-xs">·</span>
                  <span
                    className={`font-['JetBrains_Mono'] text-[11px] sm:text-xs uppercase tracking-[0.16em] font-semibold shrink-0 ${
                      isMuted ? 'text-[#8d90a5]' : 'text-[#ffb59e]'
                    }`}
                  >
                    {isMuted ? 'SOUND MUTED' : 'SOUND ACTIVE'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Subtle Bottom Specs Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-3 sm:px-4 pt-3 pb-1 text-[11px] font-['JetBrains_Mono'] text-[#8d90a5]">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-[#ffb59e]">
                <span className="material-symbols-outlined text-[15px] text-[#ff5a1f]">
                  {isPlaying ? 'graphic_eq' : 'play_circle'}
                </span>
                {isPlaying ? 'STREAMING BRIEFING' : 'PROTOCOL OVERVIEW'}
              </span>
              <span className="hidden sm:inline text-[#282a36]">|</span>
              <span className="hidden sm:inline">90s Sublingual Uptake • Zero Sugar • Day / Night Sync</span>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={handleFullscreen}
                className="inline-flex items-center gap-1 text-[#8d90a5] hover:text-[#e5e1e4] transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">fullscreen</span>
                <span>Fullscreen</span>
              </button>
              <a
                href={`https://youtu.be/${YOUTUBE_VIDEO_ID}`}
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
      </div>
    </section>
  );
};
