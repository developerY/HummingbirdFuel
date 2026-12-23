import React, { useState } from 'react';

const INQUIRY_LABELS: Record<string, string> = {
  protocol: 'Dosage & Protocol Questions',
  store: 'Closed Alpha / Beta Access & Waitlist',
  wholesale: 'Research & Team Partnerships',
  press: 'App Support & General Inquiries',
};

export const ContactSection: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [inquiryType, setInquiryType] = useState('protocol');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message || isSending) return;

    setSubmitError(null);
    setIsSending(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          category: INQUIRY_LABELS[inquiryType] || 'General Inquiry',
          message,
          website,
        }),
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

      setSubmitted(true);
    } catch {
      setSubmitError('Network error while sending your message. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setMessage('');
    setWebsite('');
    setSubmitError(null);
    setSubmitted(false);
  };

  return (
    <section className="w-full bg-[#0e0e10] py-16 md:py-24" id="contact">
      <div className="w-full max-w-[1280px] mx-auto px-5 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 md:gap-14 bg-[#121318] border border-[#282a36] p-8 md:p-14 rounded-3xl shadow-2xl relative overflow-hidden">
          <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-[#ff5a1f]/10 rounded-full blur-[100px] pointer-events-none"></div>

          {/* Left Column: Info & Lab Details */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <span className="font-['JetBrains_Mono'] text-xs text-[#ffb59e] uppercase tracking-widest font-semibold block mb-2">
                Connect with Hummingbird Lab
              </span>
              <h2 className="font-['Space_Grotesk'] text-3xl md:text-4xl lg:text-5xl font-bold text-[#e5e1e4] tracking-tight mb-4">
                We Love Hearing From You!
              </h2>
              <p className="font-['Manrope'] text-sm md:text-base text-[#e4beb3]/80 mb-8 leading-relaxed">
                Have questions regarding custom microdose protocols, enterprise athletic wholesale, or scientific research partnerships? Our bio-optimization engineers respond within 24 hours.
              </p>

              <div className="flex flex-col gap-4 font-['JetBrains_Mono'] text-sm text-[#e5e1e4] mb-10">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#ffb59e] text-[20px] shrink-0">mail</span>
                  <a href="mailto:contact@hummingbirdfuel.com" className="hover:text-[#ff5a1f] transition-colors">
                    contact@hummingbirdfuel.com
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#ffb77f] text-[20px] shrink-0">public</span>
                  <span>Worldwide Virtual Company • Remote Global Operations</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#ffb95a] text-[20px] shrink-0">science</span>
                  <span>Closed Alpha / Beta Testing • Products Formulating in Our Labs</span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#201f21] border border-[#282a36] flex items-center gap-4">
              <span className="material-symbols-outlined text-[#ffb77f] text-[28px] shrink-0">shield</span>
              <span className="font-['Manrope'] text-xs text-[#e4beb3]/80 leading-relaxed">
                Quality Target: Every future commercial release batch is planned for independent 3rd-party laboratory testing for heavy metals, dose consistency, and microbial purity prior to public launch.
              </span>
            </div>
          </div>

          {/* Right Column: Interactive Form */}
          <div className="lg:col-span-6">
            {submitted ? (
              <div
                role="status"
                className="h-full flex flex-col items-center justify-center text-center p-8 rounded-2xl bg-[#1c1b1d] border border-emerald-400/35 animate-fadeIn"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-400 flex items-center justify-center text-emerald-300 mb-4">
                  <span className="material-symbols-outlined text-[32px]">check</span>
                </div>
                <h3 className="font-['Space_Grotesk'] text-2xl font-bold text-[#e5e1e4] mb-2">
                  Message Sent
                </h3>
                <p className="font-['Manrope'] text-sm text-[#e4beb3]/80 max-w-sm mb-6">
                  Your message has been sent. We will follow up with you shortly.
                </p>
                <button
                  onClick={handleReset}
                  className="px-6 py-2.5 rounded-lg bg-[#2a2a2c] text-[#e5e1e4] hover:bg-[#353437] font-['JetBrains_Mono'] text-xs uppercase tracking-wider font-semibold cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
                  <label htmlFor="contact-section-website">Website</label>
                  <input
                    id="contact-section-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                <div>
                  <label className="font-['JetBrains_Mono'] text-xs text-[#e4beb3]/80 uppercase tracking-wider block mb-1.5 font-medium">
                    Your Name
                  </label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={isSending}
                    maxLength={120}
                    className="w-full bg-[#201f21] border border-[#282a36] px-4 py-3 rounded-lg font-['Manrope'] text-sm text-[#e5e1e4] focus:outline-none focus:border-[#ff5a1f] focus:ring-1 focus:ring-[#ff5a1f] placeholder:text-[#8d90a5]/60 transition-all disabled:opacity-60"
                    placeholder="Your name"
                    required
                    type="text"
                  />
                </div>

                <div>
                  <label className="font-['JetBrains_Mono'] text-xs text-[#e4beb3]/80 uppercase tracking-wider block mb-1.5 font-medium">
                    Email Endpoint
                  </label>
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isSending}
                    maxLength={254}
                    className="w-full bg-[#201f21] border border-[#282a36] px-4 py-3 rounded-lg font-['Manrope'] text-sm text-[#e5e1e4] focus:outline-none focus:border-[#ff5a1f] focus:ring-1 focus:ring-[#ff5a1f] placeholder:text-[#8d90a5]/60 transition-all disabled:opacity-60"
                    placeholder="you@example.com"
                    required
                    type="email"
                  />
                </div>

                <div>
                  <label className="font-['JetBrains_Mono'] text-xs text-[#e4beb3]/80 uppercase tracking-wider block mb-1.5 font-medium">
                    Subject / Inquiry Type
                  </label>
                  <select
                    value={inquiryType}
                    onChange={(e) => setInquiryType(e.target.value)}
                    disabled={isSending}
                    className="w-full bg-[#201f21] border border-[#282a36] px-4 py-3 rounded-lg font-['Manrope'] text-sm text-[#e5e1e4] focus:outline-none focus:border-[#ff5a1f] focus:ring-1 focus:ring-[#ff5a1f] cursor-pointer disabled:opacity-60"
                  >
                    <option value="protocol">Dosage &amp; Protocol Questions</option>
                    <option value="store">Closed Alpha / Beta Access &amp; Waitlist</option>
                    <option value="wholesale">Research &amp; Team Partnerships</option>
                    <option value="press">App Support &amp; General Inquiries</option>
                  </select>
                </div>

                <div>
                  <label className="font-['JetBrains_Mono'] text-xs text-[#e4beb3]/80 uppercase tracking-wider block mb-1.5 font-medium">
                    Message
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    disabled={isSending}
                    minLength={5}
                    maxLength={4000}
                    className="w-full bg-[#201f21] border border-[#282a36] px-4 py-3 rounded-lg font-['Manrope'] text-sm text-[#e5e1e4] focus:outline-none focus:border-[#ff5a1f] focus:ring-1 focus:ring-[#ff5a1f] placeholder:text-[#8d90a5]/60 transition-all disabled:opacity-60"
                    placeholder="Describe your circadian schedule or partnership proposal..."
                    required
                    rows={4}
                  ></textarea>
                </div>

                <button
                  disabled={isSending}
                  className="w-full py-4 rounded-lg bg-gradient-to-r from-[#ff5a1f] to-[#ff8a00] text-[#0e0e10] font-['Space_Grotesk'] font-bold text-sm uppercase tracking-wide hover:brightness-110 shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
                  type="submit"
                >
                  <span className={`material-symbols-outlined text-[20px] ${isSending ? 'animate-spin' : ''}`}>
                    {isSending ? 'progress_activity' : 'send'}
                  </span>
                  <span>{isSending ? 'Sending Message...' : 'Transmit Message'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
