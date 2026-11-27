'use client';

import { useState, useEffect } from 'react';
import { Menu, X, Image as ImageIcon, ArrowUpRight } from 'lucide-react';

const navItems = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Education', href: '#education' },
  { label: 'Projects', href: '#projects' },
  { label: 'Research', href: '#research' },
  { label: 'Certifications', href: '#certifications' },
  { label: 'Skillset', href: '#skillset' },
  { label: 'Achievements', href: '#achievements' },
  { label: 'Activities', href: '#activities' },
  { label: 'Gallery', href: '#gallery', hasIcon: true },
  { label: 'Blog', href: '#blog' },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      const sectionIds = navItems.map((item) => item.href.substring(1));
      const scrollPosition = window.scrollY + 100;

      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(sectionIds[i]);
            break;
          } else if (i === 0 && window.scrollY < 200) {
            setActiveSection('home');
            break;
          }
        }
      }
    };

    const handleLocationChange = () => {
      const hash = window.location.hash || '#home';
      const sectionId = hash.replace('#', '');
      if (sectionId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setActiveSection('home');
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
        setActiveSection(sectionId);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  const handleNavClick = (href: string) => {
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== '/' && href.startsWith('#')) {
        window.location.href = `/${href}`;
        return;
      }
      window.history.pushState(null, '', href);
    }
    const sectionId = href.replace('#', '');
    if (sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setActiveSection('home');
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      const navbarHeight = 64;
      const elementPosition = target.getBoundingClientRect().top + window.scrollY;
      const offsetPosition = Math.max(0, elementPosition - navbarHeight);
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
      setActiveSection(sectionId);
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#080909]/92 backdrop-blur-md border-b border-[#303030]/80 py-3 shadow-lg'
          : 'bg-[#080909]/60 backdrop-blur-sm py-4 border-b border-transparent'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between">
        {/* Left Side — Logo: Tactical Cyber Badge */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('#home');
          }}
          className="relative group inline-flex items-center justify-center p-0.5 select-none focus:outline-none"
          aria-label="Home"
        >
          {/* Corner Brackets that expand outward on hover with neon glow */}
          {/* Top-Left */}
          <span className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-[#D7FF00] pointer-events-none transition-all duration-300 ease-out group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:drop-shadow-[0_0_5px_rgba(215,255,0,0.9)]" />
          {/* Top-Right */}
          <span className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-[#D7FF00] pointer-events-none transition-all duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:drop-shadow-[0_0_5px_rgba(215,255,0,0.9)]" />
          {/* Bottom-Left */}
          <span className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-[#D7FF00] pointer-events-none transition-all duration-300 ease-out group-hover:-translate-x-0.5 group-hover:translate-y-0.5 group-hover:drop-shadow-[0_0_5px_rgba(215,255,0,0.9)]" />
          {/* Bottom-Right */}
          <span className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-[#D7FF00] pointer-events-none transition-all duration-300 ease-out group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:drop-shadow-[0_0_5px_rgba(215,255,0,0.9)]" />

          {/* Inner Badge Body with Chamfered Corners */}
          <span
            className="relative flex items-center gap-1.5 px-2.5 py-1 bg-[#0A0C0D] group-hover:bg-[#121617] border border-[#D7FF00]/25 group-hover:border-[#D7FF00]/60 transition-all duration-300 overflow-hidden shadow-[inset_0_0_8px_rgba(0,0,0,0.8)] group-hover:shadow-[0_0_14px_rgba(215,255,0,0.25)]"
            style={{
              clipPath:
                'polygon(5px 0, calc(100% - 5px) 0, 100% 5px, 100% calc(100% - 5px), calc(100% - 5px) 100%, 5px 100%, 0 calc(100% - 5px), 0 5px)',
            }}
          >
            {/* Diagonal Light Sheen Sweep Effect on Hover */}
            <span
              className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out pointer-events-none bg-gradient-to-r from-transparent via-[#D7FF00]/20 to-transparent skew-x-12"
              aria-hidden="true"
            />

            {/* Prompt Icon: >_ with blinking underscore in neon-lime */}
            <span className="text-[#D7FF00] font-mono font-extrabold text-sm tracking-tighter inline-flex items-center">
              <span>&gt;</span>
              <span className="animate-pulse font-bold">_</span>
            </span>

            {/* Brand Title: /shorif */}
            <span className="font-mono font-extrabold text-sm tracking-tight text-white group-hover:text-white transition-colors">
              <span className="text-[#D7FF00]">/</span>shorif
            </span>
          </span>
        </a>

        {/* Center — Navigation Menu */}
        <nav className="hidden xl:flex items-center gap-3.5 2xl:gap-6">
          {navItems.map((item) => {
            const isActive = activeSection === item.href.substring(1);
            return (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.href);
                }}
                className={`text-xs 2xl:text-sm font-medium transition-all duration-200 flex items-center gap-1.5 relative py-1 ${
                  isActive
                    ? 'text-[#D7FF00] font-semibold'
                    : 'text-[#A5A5A5] hover:text-white'
                }`}
              >
                <span>{item.label}</span>
                {item.hasIcon && (
                  <ImageIcon size={13} className={isActive ? 'text-[#D7FF00]' : 'text-[#777777]'} />
                )}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#D7FF00] rounded-full" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right Side — CTA */}
        <div className="flex items-center gap-3">
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#contact');
            }}
            className="hidden sm:inline-flex items-center gap-1.5 bg-[#D7FF00] text-black font-extrabold text-sm px-5 py-2.5 rounded hover:bg-[#cbf500] hover:shadow-[0_0_16px_rgba(215,255,0,0.4)] transition-all duration-200"
          >
            <span>Let&apos;s Talk</span>
            <ArrowUpRight size={16} strokeWidth={2.5} />
          </a>

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden text-white p-2 border border-[#303030] rounded bg-[#111313] hover:border-[#D7FF00] transition-colors"
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X size={20} className="text-[#D7FF00]" /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-[#080909]/98 border-b border-[#303030] backdrop-blur-xl px-4 sm:px-6 py-4 max-h-[calc(100dvh-4rem)] overflow-y-auto transition-all duration-300 animate-fadeIn">
          <nav className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const isActive = activeSection === item.href.substring(1);
              return (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.href);
                  }}
                  className={`flex items-center justify-between text-base min-h-[44px] py-2.5 px-3 rounded transition-colors ${
                    isActive
                      ? 'text-[#D7FF00] bg-[#111313] border-l-2 border-[#D7FF00] font-semibold'
                      : 'text-[#A5A5A5] hover:text-white hover:bg-[#111313]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {item.label}
                    {item.hasIcon && <ImageIcon size={14} className="text-[#D7FF00]" />}
                  </span>
                  <span className="text-xs text-[#777777]">→</span>
                </a>
              );
            })}
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#contact');
              }}
              className="mt-3 min-h-[44px] flex items-center justify-center gap-2 bg-[#D7FF00] text-black font-extrabold text-sm py-3 rounded text-center hover:bg-[#cbf500] transition-colors"
            >
              <span>Let&apos;s Talk</span>
              <ArrowUpRight size={16} strokeWidth={2.5} />
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
