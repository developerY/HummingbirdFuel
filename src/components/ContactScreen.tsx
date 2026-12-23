import React, { useState } from 'react';

export const ContactScreen: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [selectedCoa, setSelectedCoa] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('Personalized Microdose Protocol Advice');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSending) return;

    setSubmitError(null);
    setSentSuccess(false);
    setIsSending(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, category, message, website }),
      });

      const data = await response.json().catch(() => ({ ok: false }));
      if (!response.ok || !data.ok) {
        setSubmitError(
          typeof data.error === 'string'
            ? data.error
            : 'Unable to send your message right now. Please try again shortly.'
        );
        return;
      }

      setSentSuccess(true);
      setName('');
      setEmail('');
      setMessage('');
      setWebsite('');
    } catch {
      setSubmitError('Network error while sending your message. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const faqs = [
    {
      q: 'How does the metered microdose spray compare to coffee or caffeinated gum?',
      a: 'Oral caffeine already has high oral availability (~99%). Per McCarthy et al. (Feb 2025, n = 14), oral sprays match swallowed beverages in blood Tmax (~90 min, kₐ = 2.06 /h; serum/blood PK integration: experimental work in progress) because liquid mist is swallowed rapidly. The spray’s real advantage is exact 10 mg metered dose determinism—eliminating retail coffee’s 8–9× variance, liquid bloat, and sugar. When ~10–15 minute rapid onset is desired, caffeinated chewing gum chewed ≥5 minutes (kₐ = 3.21 /h) provides faster buccal release.'
    },
    {
      q: 'Will the AM Day Fuel formula cause jitters or impair nighttime sleep?',
      a: 'Paired with our offline-first Android & Wear OS wellness estimator, front-loaded 10–40 mg microdoses help keep estimated caffeine remaining below 180 mg (~3.8 mg/L plasma estimate: experimental work in progress) during the day and below ≤50 mg (≤35 mg for slower clearance profiles / slow CYP1A2 metabolizers: experimental work in progress) by your target bedtime cutoff, helping avoid the late-day carryover common with 200+ mg drinks.'
    },
    {
      q: 'Does Hummingbird Fuel break intermittent fasting?',
      a: 'No. Both the AM Day Fuel and PM Night Reset formulas contain zero grams of sugar, zero glycemic impact (Glycemic Index: 0.0), and negligible calories (<0.5 kcal per microdose).'
    },
    {
      q: 'Does the PM Night Reset spray contain synthetic melatonin?',
      a: 'No synthetic melatonin is included. Instead, the PM formula combines L-Theanine, Chelated Magnesium Bisglycinate, and chamomile apigenin alongside your configurable afternoon caffeine cutoff to support evening relaxation and natural sleep wellness.'
    },
    {
      q: 'How many sprays are in each safety-capped pocket flask?',
      a: 'Aligned with FDA’s 2018 Highly Concentrated Caffeine Guidance and DSHEA 21 CFR § 101.36, the sealed, non-refillable child-resistant flask carries a hard maximum payload of 500 mg (50 metered 10 mg actuations)—keeping total bottle caffeine conservatively below the 1 g clinical toxicity threshold (clinical toxicology modeling: experimental work in progress).'
    }
  ];

  return (
    <div className="w-full bg-[#0e0e10] py-12 md:py-20 text-[#e5e1e4]">
      <div className="w-full max-w-[1280px] mx-auto px-5 md:px-12">
        {/* Header */}
        <div className="max-w-3xl mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#121318] border border-[#282a36] text-[#ffb59e] font-['JetBrains_Mono'] text-xs uppercase tracking-widest mb-3 font-semibold">
            <span className="w-2 h-2 rounded-full bg-[#ff5a1f] animate-pulse"></span>
            Hummingbird Laboratory Telemetry
          </div>
          <h1 className="font-['Space_Grotesk'] text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#e5e1e4] mb-4">
            Connect with Bio-Optimization <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff5a1f] via-[#ffb77f] to-[#ffb95a]">
              Engineers &amp; Lab Specialists
            </span>
          </h1>
          <p className="font-['Manrope'] text-base md:text-lg text-[#e4beb3]/80 leading-relaxed">
            Reach out for bespoke dosing regimens, clinical data documentation, enterprise athletic team supplies, or scientific collaborations.
          </p>
        </div>

        {/* Form and Lab Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-[#121318] border border-[#282a36] p-8 md:p-12 rounded-3xl shadow-xl mb-16">
          {/* Left: Virtual Operations & Contact Info */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <h2 className="font-['Space_Grotesk'] text-2xl font-bold text-[#e5e1e4] mb-4">
                Worldwide Virtual Operations
              </h2>
              <div className="space-y-4 font-['JetBrains_Mono'] text-xs text-[#e4beb3]/90 mb-8">
                <div className="p-4 rounded-xl bg-[#1c1b1d] border border-[#282a36]">
                  <div className="font-bold text-[#ffb59e] uppercase mb-1 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px]">public</span>
                    <span>Global Virtual Organization</span>
                  </div>
                  <div>Distributed Engineering &amp; Formulation R&amp;D</div>
                  <div className="text-[#8d90a5]">100% Remote • Operating Worldwide</div>
                  <div className="text-[#ffb77f] mt-1">Status: Closed Alpha / Beta Development</div>
                </div>

                <div className="p-4 rounded-xl bg-[#1c1b1d] border border-[#282a36]">
                  <div className="font-bold text-[#00f0ff] uppercase mb-1 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px]">hub</span>
                    <span>Digital-First Support</span>
                  </div>
                  <div>Online-Only Inquiries &amp; Collaboration</div>
                  <div className="text-[#8d90a5]">No physical storefronts or public walk-in offices</div>
                  <div className="text-[#00f0ff] mt-1">Response Window: Worldwide Async Support</div>
                </div>

                <div className="flex items-center gap-2 pt-2 text-[#8d90a5]">
                  <span className="material-symbols-outlined text-[#ff5a1f] text-[18px]">mail</span>
                  <a href="mailto:contact@hummingbirdfuel.com" className="text-[#e5e1e4] hover:text-[#ff5a1f]">
                    contact@hummingbirdfuel.com
                  </a>
                </div>
              </div>
            </div>

            {/* Planned QA Target Benchmarks Card */}
            <div className="p-4 rounded-xl bg-[#1c1b1d] border border-[#282a36]">
              <div className="flex items-center justify-between mb-2">
                <span className="font-['JetBrains_Mono'] text-xs text-[#e5e1e4] font-bold">
                  Planned 3rd-Party Lab QA Targets
                </span>
                <span className="text-[10px] font-['JetBrains_Mono'] text-[#ffb77f] uppercase">
                  Pre-Release
                </span>
              </div>
              <p className="font-['Manrope'] text-xs text-[#8d90a5] mb-3">
                Products are currently formulating in closed alpha/beta. Independent third-party HPLC, heavy-metal, and microbial Certificates of Analysis are planned for every commercial batch prior to public release.
              </p>
              <button
                type="button"
                onClick={() => setSelectedCoa('PRE-RELEASE-TARGETS')}
                className="w-full py-2 rounded-lg bg-[#2a2a2c] hover:bg-[#353437] text-xs font-['JetBrains_Mono'] uppercase tracking-wider text-[#ffb77f] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">science</span>
                <span>View Target Lab QA Benchmarks</span>
              </button>
            </div>
          </div>

          {/* Right: Submission Form */}
          <div className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {sentSuccess && (
                <div
                  role="status"
                  className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-400/40 text-xs font-['JetBrains_Mono'] text-emerald-300 flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-[18px]">check_circle</span>
                  <span>Your message has been sent.</span>
                </div>
              )}

              {submitError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg bg-rose-950/40 border border-rose-500/50 text-xs font-['JetBrains_Mono'] text-rose-200 flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-[18px]">error</span>
                  <span>{submitError}</span>
                </div>
              )}

              {/* Hidden honeypot field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-screen-website">Website</label>
                <input
                  id="contact-screen-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-['JetBrains_Mono'] text-[#8d90a5] block mb-1">Your Full Name</label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={isSending}
                    placeholder="Your name"
                    className="w-full bg-[#1c1b1d] border border-[#282a36] rounded-lg px-4 py-2.5 text-sm text-[#e5e1e4] focus:border-[#ff5a1f] focus:outline-none disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="text-xs font-['JetBrains_Mono'] text-[#8d90a5] block mb-1">Email Endpoint</label>
                  <input
                    type="email"
                    required
                    maxLength={254}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isSending}
                    placeholder="you@example.com"
                    className="w-full bg-[#1c1b1d] border border-[#282a36] rounded-lg px-4 py-2.5 text-sm text-[#e5e1e4] focus:border-[#ff5a1f] focus:outline-none disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-['JetBrains_Mono'] text-[#8d90a5] block mb-1">Inquiry Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  disabled={isSending}
                  className="w-full bg-[#1c1b1d] border border-[#282a36] rounded-lg px-4 py-2.5 text-sm text-[#e5e1e4] focus:border-[#ff5a1f] focus:outline-none cursor-pointer disabled:opacity-60"
                >
                  <option value="Personalized Microdose Protocol Advice">Personalized Microdose Protocol Advice</option>
                  <option value="Closed Alpha / Beta Testing & Waitlist Inquiries">
                    Closed Alpha / Beta Testing &amp; Waitlist Inquiries
                  </option>
                  <option value="Clinical Research & Pharmacokinetic Press">
                    Research &amp; Pharmacokinetic Collaboration
                  </option>
                  <option value="Android & Wear OS App Support">
                    Android &amp; Wear OS App Support
                  </option>
                </select>
              </div>

              <div>
                <label className="text-xs font-['JetBrains_Mono'] text-[#8d90a5] block mb-1">Message Details</label>
                <textarea
                  rows={5}
                  required
                  minLength={5}
                  maxLength={4000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  disabled={isSending}
                  placeholder="Specify your circadian schedule, caffeine sensitivity, or research scope..."
                  className="w-full bg-[#1c1b1d] border border-[#282a36] rounded-lg px-4 py-2.5 text-sm text-[#e5e1e4] focus:border-[#ff5a1f] focus:outline-none placeholder:text-[#8d90a5]/50 disabled:opacity-60"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={isSending}
                className="w-full py-3.5 rounded-lg bg-gradient-to-r from-[#ff5a1f] to-[#ff8a00] text-[#0e0e10] font-['Space_Grotesk'] font-bold text-xs uppercase tracking-wider hover:brightness-110 shadow-lg cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <span className={`material-symbols-outlined text-[18px] ${isSending ? 'animate-spin' : ''}`}>
                  {isSending ? 'progress_activity' : 'send'}
                </span>
                <span>{isSending ? 'Sending Message...' : 'Transmit Secure Inquiry'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Biohacker FAQs Accordion */}
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <span className="font-['JetBrains_Mono'] text-xs text-[#ffb77f] uppercase tracking-widest font-semibold block mb-2">
              Frequently Clarified Inquiries
            </span>
            <h2 className="font-['Space_Grotesk'] text-3xl font-bold text-[#e5e1e4]">
              Bio-Optimization Knowledge Base
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="rounded-xl bg-[#121318] border border-[#282a36] overflow-hidden transition-all"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-4 md:p-5 flex items-center justify-between text-left cursor-pointer hover:bg-[#1a1c24] transition-colors"
                  >
                    <span className="font-['Space_Grotesk'] text-sm md:text-base font-semibold text-[#e5e1e4] pr-4">
                      {faq.q}
                    </span>
                    <span className="material-symbols-outlined text-[#ff5a1f] text-[20px] shrink-0">
                      {isOpen ? 'expand_less' : 'expand_more'}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 text-xs md:text-sm font-['Manrope'] text-[#e4beb3]/80 leading-relaxed border-t border-[#282a36]/40">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Target Lab Quality Benchmarks Modal (Pre-Release) */}
        {selectedCoa && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div onClick={() => setSelectedCoa(null)} className="absolute inset-0 bg-black/80 backdrop-blur-md" />
            <div className="relative w-full max-w-lg bg-[#121318] border border-[#282a36] rounded-2xl shadow-2xl p-6 z-10">
              <div className="flex justify-between items-center pb-3 border-b border-[#282a36] mb-4">
                <div className="font-['Space_Grotesk'] text-lg font-bold text-[#e5e1e4]">
                  Target 3rd-Party Lab QA Benchmarks
                </div>
                <button
                  onClick={() => setSelectedCoa(null)}
                  className="text-[#8d90a5] hover:text-white cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>

              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-400/30 text-xs font-['Manrope'] text-[#e4beb3]/90 mb-4 leading-relaxed">
                <strong className="text-[#ffb77f]">Pre-Release Notice:</strong> Products are currently formulating in closed alpha/beta. These specifications are our target release benchmarks—not certified results from a commercial batch.
              </div>

              <div className="space-y-3 text-xs font-['JetBrains_Mono'] mb-6">
                <div className="p-3 rounded-lg bg-[#1c1b1d] border border-[#282a36] flex justify-between gap-3">
                  <span className="text-[#8d90a5]">Heavy Metals Target (Pb, Cd, As, Hg):</span>
                  <span className="text-[#ffb59e] font-bold text-right">Target: Below USP Limits</span>
                </div>
                <div className="p-3 rounded-lg bg-[#1c1b1d] border border-[#282a36] flex justify-between gap-3">
                  <span className="text-[#8d90a5]">HPLC Active Dose Uniformity:</span>
                  <span className="text-[#ffb77f] font-bold text-right">Target: 10 mg ±2% / spray</span>
                </div>
                <div className="p-3 rounded-lg bg-[#1c1b1d] border border-[#282a36] flex justify-between gap-3">
                  <span className="text-[#8d90a5]">Microbial Purity Standard:</span>
                  <span className="text-[#00f0ff] font-bold text-right">Target: USP &lt;61&gt;/&lt;62&gt; Pass</span>
                </div>
                <div className="p-3 rounded-lg bg-[#1c1b1d] border border-[#282a36] flex justify-between gap-3">
                  <span className="text-[#8d90a5]">Sealed AM Flask Safety Cap:</span>
                  <span className="text-[#e5e1e4] font-bold text-right">Target: ≤500 mg Max</span>
                </div>
              </div>

              <button
                onClick={() => setSelectedCoa(null)}
                className="w-full py-2.5 rounded-lg bg-[#ff5a1f] text-[#0e0e10] font-['Space_Grotesk'] font-bold text-xs uppercase tracking-wider hover:bg-[#ff8a00] cursor-pointer"
              >
                Close Target Benchmarks
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
