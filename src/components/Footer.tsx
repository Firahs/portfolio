'use client';

import { ArrowUp, Mail, Terminal } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './SocialIcons';
import { profile } from '../data/profile';

const quickLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Education', href: '#education' },
  { label: 'Projects', href: '#projects' },
  { label: 'Research', href: '#research' },
  { label: 'Certifications', href: '#certifications' },
  { label: 'Skillset', href: '#skillset' },
  { label: 'Achievements', href: '#achievements' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Blog', href: '#blog' },
  { label: 'Contact', href: '#contact' },
];

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLinkClick = (href: string) => {
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', href);
    }
    const sectionId = href.replace('#', '');
    if (sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      const navbarHeight = 64;
      const elementPosition = target.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({
        top: Math.max(0, elementPosition - navbarHeight),
        behavior: 'smooth',
      });
    }
  };

  return (
    <footer className="bg-[#080909] border-t border-[#303030] py-10 sm:py-12 relative">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#303030]">
          
          {/* Brand Info (5 Cols) */}
          <div className="md:col-span-5 space-y-4">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollToTop();
              }}
              className="inline-flex items-center border border-[#D7FF00] rounded-sm px-2.5 py-1 tracking-tight hover:shadow-[0_0_12px_rgba(215,255,0,0.3)] transition-all duration-200 group"
            >
              <span className="text-[#D7FF00] font-extrabold text-lg mr-0.5">/</span>
              <span className="text-white font-extrabold text-lg tracking-tight">shorif</span>
            </a>

            <div>
              <h3 className="text-xl font-extrabold text-white">MD. Shorif Mia</h3>
              <p className="text-xs font-mono text-[#D7FF00] mt-0.5">
                Cybersecurity Researcher | VAPT Enthusiast
              </p>
              <p className="text-xs text-[#A5A5A5] mt-2 max-w-sm leading-relaxed">
                Exploring security, breaking things ethically, and engineering resilient digital systems.
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <a
                href={profile.social.github}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded bg-[#111313] border border-[#303030] hover:border-[#D7FF00] hover:text-[#D7FF00] text-[#A5A5A5] flex items-center justify-center transition-colors"
                aria-label="GitHub"
              >
                <GithubIcon size={16} />
              </a>

              <a
                href={profile.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded bg-[#111313] border border-[#303030] hover:border-[#D7FF00] hover:text-[#D7FF00] text-[#A5A5A5] flex items-center justify-center transition-colors"
                aria-label="LinkedIn"
              >
                <LinkedinIcon size={16} />
              </a>

              <a
                href={profile.social.tryhackme}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded bg-[#111313] border border-[#303030] hover:border-[#D7FF00] hover:text-[#D7FF00] text-[#A5A5A5] flex items-center justify-center transition-colors"
                aria-label="TryHackMe"
              >
                <Terminal size={16} />
              </a>

              <a
                href={`mailto:${profile.email}`}
                className="w-9 h-9 rounded bg-[#111313] border border-[#303030] hover:border-[#D7FF00] hover:text-[#D7FF00] text-[#A5A5A5] flex items-center justify-center transition-colors"
                aria-label="Email"
              >
                <Mail size={16} />
              </a>
            </div>
          </div>

          {/* Quick Links Directory (7 Cols) */}
          <div className="md:col-span-7">
            <span className="text-xs font-mono text-[#D7FF00] uppercase tracking-widest block mb-4">
              Direct Site Navigation
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-xs">
              {quickLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(link.href);
                  }}
                  className="text-[#A5A5A5] hover:text-white py-1.5 transition-colors flex items-center gap-1.5"
                >
                  <span className="text-[#303030] font-bold group-hover:text-[#D7FF00]">/</span>
                  <span>{link.label}</span>
                </a>
              ))}
            </div>
          </div>

        </div>

        {/* Bottom Bar: Copyright & Back to Top */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 text-xs font-mono text-[#777777]">
          <div>
            &copy; 2026 MD. Shorif Mia. All Rights Reserved.
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="flex items-center gap-2 text-[#A5A5A5] hover:text-[#D7FF00] transition-colors p-1"
            aria-label="Back to top of page"
          >
            <span>Back to Top</span>
            <ArrowUp size={14} className="text-[#D7FF00]" />
          </button>
        </div>

      </div>
    </footer>
  );
}
