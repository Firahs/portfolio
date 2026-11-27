'use client';

import { useState } from 'react';
import { Shield, Lock, User, KeyRound, AlertTriangle, ArrowRight, Loader2 } from 'lucide-react';

interface AdminLoginProps {
  onLoginSuccess: (user: any) => void;
}

export default function AdminLogin({ onLoginSuccess }: AdminLoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [requiresMfa, setRequiresMfa] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Username and password are required.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password,
          mfaCode: mfaCode.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.error === 'MFA_REQUIRED') {
          setRequiresMfa(true);
          setError('Two-Factor Authentication code required.');
        } else {
          setError(data.error || 'Authentication failed. Access denied.');
        }
        return;
      }

      onLoginSuccess(data.user);
    } catch {
      setError('Connection failure. Unable to contact authentication server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080909] text-white flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.035]">
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      {/* Ambient Radial Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#D7FF00]/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Terminal Header Card */}
        <div className="bg-[#111313] border border-[#303030] rounded-xl shadow-2xl overflow-hidden backdrop-blur-md">
          {/* Top Status Bar */}
          <div className="bg-[#0c0d0d] px-5 py-3 border-b border-[#303030] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D7FF00] inline-block shadow-[0_0_8px_rgba(215,255,0,0.8)]" />
              <span className="text-[11px] font-mono font-bold tracking-wider text-white uppercase">
                PORTFOLIO_CORE_ADMIN
              </span>
            </div>
            <span className="text-[10px] font-mono text-[#777777] bg-[#161818] px-2 py-0.5 rounded border border-[#303030]">
              SYS.AUTH//0x9F
            </span>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Title / Brand */}
            <div className="text-center space-y-1.5">
              <div className="w-12 h-12 bg-[#080909] border border-[#D7FF00]/40 rounded-lg mx-auto flex items-center justify-center text-[#D7FF00] shadow-[0_0_16px_rgba(215,255,0,0.2)]">
                <Shield size={24} strokeWidth={2.2} />
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                Restricted Terminal Access
              </h1>
              <p className="text-xs font-mono text-[#A5A5A5]">
                Cryptographic session &amp; identity verification required.
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-950/40 border border-red-500/50 rounded-lg p-3 text-red-200 text-xs flex items-center gap-2.5 font-mono">
                <AlertTriangle size={16} className="text-red-400 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-[#A5A5A5] mb-1.5 uppercase tracking-wider">
                  Admin Identifier
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#777777]">
                    <User size={16} />
                  </div>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Username or admin key"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#080909] border border-[#303030] rounded-lg text-white font-mono text-sm placeholder-[#555555] focus:outline-none focus:border-[#D7FF00] focus:shadow-[0_0_12px_rgba(215,255,0,0.2)] transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-[#A5A5A5] mb-1.5 uppercase tracking-wider">
                  Passphrase
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#777777]">
                    <Lock size={16} />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#080909] border border-[#303030] rounded-lg text-white font-mono text-sm placeholder-[#555555] focus:outline-none focus:border-[#D7FF00] focus:shadow-[0_0_12px_rgba(215,255,0,0.2)] transition-all"
                  />
                </div>
              </div>

              {/* MFA Code if enabled/prompted */}
              {requiresMfa && (
                <div>
                  <label className="block text-xs font-mono text-[#D7FF00] mb-1.5 uppercase tracking-wider flex items-center gap-1.5">
                    <KeyRound size={14} />
                    <span>TOTP MFA Code (6 Digits)</span>
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value)}
                    placeholder="123456"
                    className="w-full px-3.5 py-2.5 bg-[#080909] border border-[#D7FF00]/50 rounded-lg text-white font-mono text-center text-lg tracking-[0.3em] focus:outline-none focus:border-[#D7FF00] transition-all"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 bg-[#D7FF00] hover:bg-[#cbf500] text-black font-extrabold text-sm py-3 rounded-lg flex items-center justify-center gap-2 shadow-[0_0_16px_rgba(215,255,0,0.35)] transition-all disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin text-black" />
                    <span>Verifying Credentials...</span>
                  </>
                ) : (
                  <>
                    <span>Authenticate Session</span>
                    <ArrowRight size={16} strokeWidth={2.5} />
                  </>
                )}
              </button>
            </form>

            {/* Security Notice */}
            <div className="pt-4 border-t border-[#303030]/60 text-center">
              <span className="text-[11px] font-mono text-[#777777]">
                Protected with Argon2id/Bcrypt &bull; Rate Limiting &bull; CSRF Invalidation
              </span>
            </div>
          </div>
        </div>

        {/* Back to public link */}
        <div className="text-center mt-4">
          <a
            href="/"
            className="text-xs font-mono text-[#A5A5A5] hover:text-[#D7FF00] transition-colors"
          >
            &larr; Return to Public Portfolio
          </a>
        </div>
      </div>
    </div>
  );
}
