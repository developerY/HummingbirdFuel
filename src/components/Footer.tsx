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
  const [website, setWebsite] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || isSending) return;

    setSubmitError(null);
    setSubscribed(false);
    setIsSending(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Early Access Subscriber',
          email: email.trim(),
          category: 'Closed Alpha / Beta Early Access Updates',
          message: 'Please add this address to Hummingbird Fuel early access and research release updates.',
          website,
        }),
      });

      const data = await response.json().catch(() => ({ ok: false }));
      if (!response.ok || !data.ok) {
        setSubmitError(
          typeof data.error === 'string'
            ? data.error
            : 'Unable to submit right now. Please try again shortly.'
        );
        return;
      }

      setSubscribed(true);
      setEmail('');
      setWebsite('');
    } catch {
      setSubmitError('Network error while submitting. Please try again.');
    } finally {
      setIsSending(false);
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
              Worldwide virtual R&amp;D team building our live offline-first Android &amp; Wear OS personal wellness estimator alongside precision 10 mg metered spray formulations currently in closed alpha/beta lab development.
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
                  Overview &amp; 3-Pillar System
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
                  Lab Store (Closed Alpha / Beta)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#ff5a1f] transition-colors cursor-pointer text-left"
                >
                  Contact &amp; Research Inquiries
                </button>
              </li>
            </ul>
          </div>

          {/* Early Access & Research Dispatch (Real /api/contact submission) */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <span className="font-['JetBrains_Mono'] text-xs uppercase tracking-wider text-[#e5e1e4] font-bold">
              Closed Alpha / Beta Updates
            </span>
            <p className="font-['Manrope'] text-sm text-[#e4beb3]/80 leading-relaxed">
              Request updates on lab formulation milestones, future public availability, and Android / Wear OS releases.
            </p>

            <form onSubmit={handleSubscribe} className="flex flex-col gap-2 w-full">
              {/* Hidden honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="footer-website">Website</label>
                <input
                  id="footer-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-2 w-full">
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isSending}
                  maxLength={254}
                  className="w-full bg-[#121318] text-[#e5e1e4] px-4 py-2.5 rounded-lg font-['JetBrains_Mono'] text-xs border border-[#282a36] focus:outline-none focus:border-[#ff5a1f] placeholder:text-[#8d90a5]/50 disabled:opacity-60"
                  placeholder="you@example.com"
                  required
                  type="email"
                />
                <button
                  type="submit"
                  disabled={isSending}
                  className="px-5 py-2.5 rounded-lg bg-[#ff5a1f] hover:bg-[#ff8a00] text-[#0e0e10] font-['Space_Grotesk'] text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSending ? 'Sending...' : 'Notify Me'}
                </button>
              </div>

              {subscribed && (
                <div role="status" className="font-['JetBrains_Mono'] text-[11px] text-emerald-300">
                  Your message has been sent.
                </div>
              )}
              {submitError && (
                <div role="alert" className="font-['JetBrains_Mono'] text-[11px] text-rose-300">
                  {submitError}
                </div>
              )}
            </form>

            <div className="flex items-center gap-4 text-xs font-['JetBrains_Mono'] text-[#8d90a5] pt-1">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[15px] text-[#ffb59e]">lock</span>
                <span>Zero spam</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[15px] text-[#ffb59e]">public</span>
                <span>Worldwide virtual team</span>
              </div>
            </div>
          </div>
        </div>

        {/* Non-Medical Personal Wellness Disclaimer */}
        <div className="mb-8 p-4 rounded-xl bg-[#121318] border border-[#282a36] text-xs font-['Manrope'] text-[#8d90a5] leading-relaxed">
          <strong className="text-[#e5e1e4]">Non-Medical Wellness &amp; Pre-Release Disclaimer:</strong> GoSwift / Hummingbird Fuel (Android package{' '}
          <code className="font-['JetBrains_Mono'] text-[#ffb59e]">com.zoewave.probase.goswift</code>) is an offline-first personal wellness estimator—not a medical device. All estimated caffeine remaining calculations, bedtime cutoff estimates, and advisory outputs are for personal wellness and informational purposes only and are not medical advice, diagnosis, or treatment. Physical spray formulations and accessories shown in the Store are currently in closed alpha/beta lab development and are not yet available for purchase by the general public.
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-[#282a36]/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-['JetBrains_Mono'] text-[#8d90a5]">
          <div>
            © 2026 Hummingbird Fuel / GoSwift. Worldwide Virtual Organization. All rights reserved.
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
