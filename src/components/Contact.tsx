'use client';

import { useState } from 'react';
import { Send, CheckCircle2, AlertCircle, Copy, Check } from 'lucide-react';
import type { Profile } from './profile';
import { SocialLinks } from './SocialLinks';

export default function Contact({ profile: activeProfile }: { profile: Profile }) {
  const [showForm, setShowForm] = useState(false);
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

  const [copyFailed, setCopyFailed] = useState(false);
  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(activeProfile.email);
      setCopyFailed(false);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      setCopyFailed(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.subject.trim() ||
      !formData.message.trim()
    ) {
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
    <section id="contact">
      <div className="frame contactGrid">
        <div>
          <h2>Let’s talk</h2>
          <p>Have a project or research question in mind?</p>
          {activeProfile.email && (
            <div className="links">
              <a className="external" href={'mailto:' + activeProfile.email}>
                {activeProfile.email}
              </a>
              <button className="iconButton" aria-label="Copy email" onClick={handleCopyEmail}>
                {copiedEmail ? <Check size={18} /> : <Copy size={18} />}
              </button>
              <span role="status">
                {copiedEmail ? 'Copied' : copyFailed ? 'Select the address to copy it.' : ''}
              </span>
            </div>
          )}
          {activeProfile.phone && (
            <a className="phone" href={'tel:' + activeProfile.phone.replace(/[^+0-9]/g, '')}>
              {activeProfile.phone}
            </a>
          )}
          <SocialLinks profile={activeProfile} />
        </div>
        <button
          type="button"
          className="action showForm"
          onClick={() => setShowForm(!showForm)}
          aria-controls="contact-form"
          aria-expanded={showForm}
        >
          {showForm ? 'Hide form' : 'Write a message'}
        </button>
        <form id="contact-form" onSubmit={handleSubmit}>
          {/* Honeypot field for spam bots */}
          <div hidden aria-hidden="true">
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
          <div className="pair">
            <div>
              <label htmlFor="name">
                Your Name <span>*</span>
              </label>
              <input
                id="name"
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                autoComplete="name"
                maxLength={80}
                placeholder="e.g. Alex Chen"
              />
            </div>

            <div>
              <label htmlFor="email">
                Your Email <span>*</span>
              </label>
              <input
                id="email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                autoComplete="email"
                maxLength={100}
                placeholder="name@example.com"
              />
            </div>
          </div>

          <div>
            <label htmlFor="subject">
              Subject <span>*</span>
            </label>
            <input
              id="subject"
              maxLength={150}
              type="text"
              required
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              placeholder="What would you like to discuss?"
            />
          </div>

          <div>
            <label htmlFor="message">
              Message <span>*</span>
            </label>
            <textarea
              id="message"
              maxLength={3000}
              required
              rows={3}
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              placeholder="Write your message…"
            />
          </div>

          {/* Status feedback alerts */}
          {formStatus === 'success' && (
            <div role="status">
              <CheckCircle2 size={15} />
              <span>Message sent. Thank you for getting in touch.</span>
            </div>
          )}

          {formStatus === 'error' && (
            <div role="alert">
              <AlertCircle size={15} />
              <span>{errorMessage}</span>
            </div>
          )}

          <button type="submit" disabled={formStatus === 'submitting'}>
            <Send size={15} strokeWidth={2.5} />
            <span>{formStatus === 'submitting' ? 'Sending…' : 'Send message'}</span>
          </button>
        </form>
      </div>
    </section>
  );
}
