import React, { useState } from 'react';
import { ActiveScreen } from '../types';

interface FooterProps {
  onNavigate: (screen: ActiveScreen) => void;
  onOpenPrivacy?: () => void;
  onOpenTerms?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onOpenPrivacy,
  onOpenTerms
}) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setTimeout(() => {
        setEmail('');
      }, 2500);
    }
  };

  return (
    <footer className="w-full bg-[#0e0e10] border-t border-[#282a36] text-[#e4beb3]/80">
      <div className="w-full max-w-[1280px] mx-auto px-5 md:px-12 pt-16 md:pt-20 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 md:gap-12 mb-14">
          {/* Brand Column */}
          <div className="lg:col-span-5 flex flex-col items-start gap-4">
            <button
              onClick={() => onNavigate('home')}
              className="flex items-center gap-3 cursor-pointer text-left group"
              title="Hummingbird Fuel"
            >
              <div className="h-12 px-2 rounded-xl bg-white flex items-center justify-center border border-[#ff5a1f]/35 shadow-[0_0_16px_rgba(255,90,31,0.18)] group-hover:border-[#ff5a1f] transition-all overflow-hidden shrink-0">
                <img
                  alt="Hummingbird Fuel Logo"
                  className="h-10 w-auto object-contain -scale-x-100"
                  src="/assets/aistudio/HummingbirdFuel_3452be21.png"
                />
              </div>
              <span className="font-['Space_Grotesk'] text-xl font-bold tracking-tight text-[#e5e1e4] whitespace-nowrap">
                HUMMINGBIRD<span className="text-[#ff5a1f]">.FUEL</span>
              </span>
            </button>

            <p className="font-['Manrope'] text-sm text-[#e4beb3]/80 max-w-md leading-relaxed">
              Precision 10 mg Microdose Energy Spray paired with our offline-first Android &amp; Wear OS personal wellness estimator—designed for daytime energy awareness and restorative evening wind-down.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <div className="px-3 py-1 rounded bg-[#201f21] border border-emerald-400/30 font-['JetBrains_Mono'] text-[11px] text-emerald-300 font-semibold">
                ANDROID + WEAR OS • OFFLINE-FIRST
              </div>
              <div className="px-3 py-1 rounded bg-[#201f21] border border-[#282a36] font-['JetBrains_Mono'] text-[11px] text-[#00f0ff] font-semibold">
                HEALTH CONNECT • 30-DAY LOCAL SYNC
              </div>
            </div>
          </div>

          {/* System Navigation Column */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            <span className="font-['JetBrains_Mono'] text-xs uppercase tracking-wider text-[#e5e1e4] font-bold">
              System Navigation
            </span>
            <ul className="flex flex-col gap-2.5 font-['Manrope'] text-sm">
              <li>
                <button
                  onClick={() => onNavigate('home')}
                  className="hover:text-[#ff5a1f] transition-colors cursor-pointer text-left"
                >
                  Formula Overview
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('science')}
                  className="hover:text-[#ff5a1f] transition-colors cursor-pointer text-left"
                >
                  Science • Precision Microdosing
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('cyberphysical')}
                  className="hover:text-[#ff5a1f] transition-colors cursor-pointer text-left"
                >
                  3-Pillar Architecture &amp; Roadmap
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('store')}
                  className="hover:text-[#ff5a1f] transition-colors cursor-pointer text-left"
                >
                  Microdose Store &amp; Hardware
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#ff5a1f] transition-colors cursor-pointer text-left"
                >
                  Biohacker Concierge &amp; Lab
                </button>
              </li>
            </ul>
          </div>

          {/* Telemetry Dispatch Newsletter */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <span className="font-['JetBrains_Mono'] text-xs uppercase tracking-wider text-[#e5e1e4] font-bold">
              Telemetry Dispatch
            </span>
            <p className="font-['Manrope'] text-sm text-[#e4beb3]/80 leading-relaxed">
              Receive circadian timing protocols, metabolic optimization data, and early access batch alerts.
            </p>

            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 w-full">
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#121318] text-[#e5e1e4] px-4 py-2.5 rounded-lg font-['JetBrains_Mono'] text-xs border border-[#282a36] focus:outline-none focus:border-[#ff5a1f] placeholder:text-[#8d90a5]/50"
                placeholder="neuro@domain.com"
                required
                type="email"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#ff5a1f] hover:bg-[#ff8a00] text-[#0e0e10] font-['Space_Grotesk'] text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap shadow-md"
              >
                {subscribed ? 'Connected' : 'Subscribe'}
              </button>
            </form>

            <div className="flex items-center gap-4 text-xs font-['JetBrains_Mono'] text-[#8d90a5] pt-2">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[15px] text-[#ffb59e]">lock</span>
                <span>Zero spam</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[15px] text-[#ffb59e]">verified</span>
                <span>Encrypted</span>
              </div>
            </div>
          </div>
        </div>

        {/* Non-Medical Personal Wellness Disclaimer */}
        <div className="mb-8 p-4 rounded-xl bg-[#121318] border border-[#282a36] text-xs font-['Manrope'] text-[#8d90a5] leading-relaxed">
          <strong className="text-[#e5e1e4]">Non-Medical Wellness Disclaimer:</strong> GoSwift / Hummingbird Fuel (Android package{' '}
          <code className="font-['JetBrains_Mono'] text-[#ffb59e]">com.zoewave.probase.goswift</code>) is an offline-first personal wellness estimator—not a medical device. All estimated caffeine remaining calculations, bedtime cutoff estimates, and advisory outputs are for personal wellness and informational purposes only and are not medical advice, diagnosis, or treatment.
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-[#282a36]/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-['JetBrains_Mono'] text-[#8d90a5]">
          <div>
            © 2026 Hummingbird Fuel / GoSwift. All rights reserved. Metered Microdose Delivery &amp; Offline-First Wellness Software.
          </div>

          <div className="flex items-center gap-6">
            <button
              onClick={onOpenPrivacy}
              className="hover:text-[#e5e1e4] transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              onClick={onOpenTerms}
              className="hover:text-[#e5e1e4] transition-colors cursor-pointer"
            >
              Terms of Service
            </button>
            <button
              onClick={() => onNavigate('contact')}
              className="hover:text-[#ff5a1f] transition-colors cursor-pointer"
            >
              Contact Support
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
