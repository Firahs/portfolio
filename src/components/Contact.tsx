'use client';

import { useState } from 'react';
import { Mail, Terminal, Send, CheckCircle2, AlertCircle, Copy, Check } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './SocialIcons';
import { profile } from '../data/profile';

export default function Contact({ profile: customProfile }: { profile?: any }) {
  const activeProfile = customProfile || profile;

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    website_hp: '',
  });

  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(activeProfile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2500);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim() || !formData.subject.trim() || !formData.message.trim()) {
      setFormStatus('error');
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setFormStatus('error');
      setErrorMessage('Please provide a valid email address.');
      return;
    }

    setFormStatus('submitting');
    setErrorMessage('');

    try {
      const res = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        setFormStatus('error');
        setErrorMessage(data.error || 'Failed to dispatch message');
        return;
      }

      setFormStatus('success');
      setFormData({ name: '', email: '', subject: '', message: '', website_hp: '' });
    } catch {
      setFormStatus('error');
      setErrorMessage(`Unable to dispatch. Please email directly at ${activeProfile.email}`);
    }
  };

  return (
    <section
      id="contact"
      className="min-h-[100dvh] lg:min-h-[calc(100vh-4rem)] pt-10 pb-10 lg:pt-10 lg:pb-8 bg-[#101111] relative border-t border-[#303030] flex flex-col justify-start scroll-mt-16 overflow-x-hidden"
    >
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 flex flex-col justify-start">
        
        {/* Section Header */}
        <div className="mb-2.5 lg:mb-4">
          <div className="flex items-center gap-2.5 mb-1">
            <span className="w-2 h-2 bg-[#D7FF00] inline-block shadow-[0_0_8px_rgba(215,255,0,0.8)]" />
            <span className="text-[#D7FF00] text-xs font-bold tracking-[0.2em] uppercase font-mono">
              DIRECT CHANNELS
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
            LET&apos;S CONNECT
          </h2>
          <p className="text-[#A5A5A5] text-xs sm:text-sm mt-0.5 font-medium max-w-2xl">
            Have a project, research idea, collaboration opportunity, or cybersecurity discussion? Let&apos;s connect.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 xl:gap-6 items-stretch">
          
          {/* ================= Contact Form (7 Cols) ================= */}
          <div className="lg:col-span-7 bg-[#111313] border border-[#303030] rounded-lg p-4 sm:p-5 flex flex-col justify-between">
            <h3 className="text-base sm:text-lg font-extrabold text-white mb-3 flex items-center gap-2">
              <span className="text-[#D7FF00] font-mono">&gt;</span>
              <span>Send an Encrypted Inquiry</span>
            </h3>

            <form onSubmit={handleSubmit} className="space-y-2.5">
              {/* Honeypot field for spam bots */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website_hp">Leave this field empty</label>
                <input
                  id="website_hp"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={formData.website_hp}
                  onChange={(e) => setFormData({ ...formData, website_hp: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="name" className="block text-[11px] font-mono text-[#A5A5A5] mb-1 uppercase tracking-wider">
                    Your Name <span className="text-[#D7FF00]">*</span>
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Alex Chen"
                    className="w-full bg-[#080909] border border-[#303030] rounded px-3 py-2 text-xs sm:text-sm text-white placeholder-[#555] focus:outline-none focus:border-[#D7FF00] transition-colors font-mono"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-[11px] font-mono text-[#A5A5A5] mb-1 uppercase tracking-wider">
                    Your Email <span className="text-[#D7FF00]">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@example.com"
                    className="w-full bg-[#080909] border border-[#303030] rounded px-3 py-2 text-xs sm:text-sm text-white placeholder-[#555] focus:outline-none focus:border-[#D7FF00] transition-colors font-mono"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="block text-[11px] font-mono text-[#A5A5A5] mb-1 uppercase tracking-wider">
                  Subject / Scope <span className="text-[#D7FF00]">*</span>
                </label>
                <input
                  id="subject"
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="e.g. VAPT Engagement / AI Security Collaboration"
                  className="w-full bg-[#080909] border border-[#303030] rounded px-3 py-2 text-xs sm:text-sm text-white placeholder-[#555] focus:outline-none focus:border-[#D7FF00] transition-colors font-mono"
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-[11px] font-mono text-[#A5A5A5] mb-1 uppercase tracking-wider">
                  Message Details <span className="text-[#D7FF00]">*</span>
                </label>
                <textarea
                  id="message"
                  required
                  rows={3}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Describe your inquiry, objectives, or timeline..."
                  className="w-full bg-[#080909] border border-[#303030] rounded px-3 py-2 text-xs sm:text-sm text-white placeholder-[#555] focus:outline-none focus:border-[#D7FF00] transition-colors font-mono resize-none"
                />
              </div>

              {/* Status feedback alerts */}
              {formStatus === 'success' && (
                <div className="p-2.5 bg-emerald-950/40 border border-emerald-800 rounded flex items-center gap-2 text-emerald-400 text-xs font-mono">
                  <CheckCircle2 size={15} className="flex-shrink-0" />
                  <span>Message queued successfully! Your default email client was also invoked for confirmation.</span>
                </div>
              )}

              {formStatus === 'error' && (
                <div className="p-2.5 bg-rose-950/40 border border-rose-800 rounded flex items-center gap-2 text-rose-400 text-xs font-mono">
                  <AlertCircle size={15} className="flex-shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={formStatus === 'submitting'}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#D7FF00] text-black font-extrabold text-xs sm:text-sm px-6 py-2.5 rounded hover:bg-[#cbf500] hover:shadow-[0_0_16px_rgba(215,255,0,0.4)] transition-all duration-200 disabled:opacity-50"
              >
                <Send size={15} strokeWidth={2.5} />
                <span>{formStatus === 'submitting' ? 'Transmitting...' : 'Dispatch Message'}</span>
              </button>
            </form>
          </div>

          {/* ================= Contact Channels Sidebar (5 Cols) ================= */}
          <div className="lg:col-span-5 flex flex-col gap-3 justify-between">
            
            {/* Direct Email Card */}
            <div className="bg-[#111313] border border-[#303030] rounded-lg p-3.5 sm:p-4">
              <span className="text-[11px] font-mono text-[#D7FF00] uppercase tracking-wider block mb-1.5">
                Primary Contact
              </span>
              <div className="flex items-center justify-between gap-2.5 bg-[#080909] border border-[#303030] p-2.5 rounded">
                <div className="flex items-center gap-2 min-w-0">
                  <Mail size={16} className="text-[#D7FF00] flex-shrink-0" />
                  <span className="text-xs sm:text-sm font-mono text-white truncate">
                    {profile.email}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="p-1 rounded hover:bg-[#1f2222] text-[#A5A5A5] hover:text-[#D7FF00] transition-colors flex-shrink-0"
                  aria-label="Copy email address"
                >
                  {copiedEmail ? <Check size={14} className="text-[#D7FF00]" /> : <Copy size={14} />}
                </button>
              </div>
              <p className="text-[11px] text-[#777777] mt-2 font-mono">
                Phone: {profile.phone} • Kushtia / Dhaka, Bangladesh
              </p>
            </div>

            {/* Social Network Directory */}
            <div className="bg-[#111313] border border-[#303030] rounded-lg p-3.5 sm:p-4 space-y-2">
              <span className="text-[11px] font-mono text-[#D7FF00] uppercase tracking-wider block mb-0.5">
                Verified Profiles
              </span>

              <a
                href={profile.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2 rounded bg-[#080909] border border-[#303030] hover:border-[#D7FF00] text-[#C5C5C5] hover:text-white transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <LinkedinIcon size={16} className="text-[#D7FF00]" />
                  <div className="text-xs font-mono">
                    <div className="font-bold text-white text-xs">LinkedIn</div>
                    <div className="text-[#777777] text-[11px]">linkedin.com/in/sharif-cse26</div>
                  </div>
                </div>
                <span className="text-xs font-mono text-[#D7FF00]">↗</span>
              </a>

              <a
                href={profile.social.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2 rounded bg-[#080909] border border-[#303030] hover:border-[#D7FF00] text-[#C5C5C5] hover:text-white transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <GithubIcon size={16} className="text-[#D7FF00]" />
                  <div className="text-xs font-mono">
                    <div className="font-bold text-white text-xs">GitHub</div>
                    <div className="text-[#777777] text-[11px]">github.com/Firahs</div>
                  </div>
                </div>
                <span className="text-xs font-mono text-[#D7FF00]">↗</span>
              </a>

              <a
                href={profile.social.tryhackme}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2 rounded bg-[#080909] border border-[#303030] hover:border-[#D7FF00] text-[#C5C5C5] hover:text-white transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Terminal size={16} className="text-[#D7FF00]" />
                  <div className="text-xs font-mono">
                    <div className="font-bold text-white text-xs">TryHackMe</div>
                    <div className="text-[#777777] text-[11px]">tryhackme.com/p/Mr.M33k</div>
                  </div>
                </div>
                <span className="text-xs font-mono text-[#D7FF00]">↗</span>
              </a>
            </div>

            {/* Operating Availability */}
            <div className="bg-[#0c0d0d] border border-[#303030] rounded-lg p-3 sm:p-3.5">
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-[#D7FF00] animate-pulse" />
                <span className="text-xs font-mono font-bold text-white">
                  Available for Security Engagements &amp; Research
                </span>
              </div>
              <p className="text-[11px] text-[#A5A5A5] leading-relaxed">
                Open to junior security analyst roles, VAPT consulting contracts, research fellowships, and CTF challenge construction.
              </p>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
