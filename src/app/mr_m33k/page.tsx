'use client';

import { useState, useEffect } from 'react';
import AdminLogin from '@/components/admin/AdminLogin';
import AdminDashboard from '@/components/admin/AdminDashboard';
import { Loader2 } from 'lucide-react';

export default function AdminPage() {
  const [adminUser, setAdminUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.authenticated && data.user) {
          setAdminUser(data.user);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080909] text-white flex flex-col items-center justify-center p-4">
        <Loader2 size={24} className="animate-spin text-[#D7FF00] mb-3" />
        <span className="font-mono text-xs text-[#777777] tracking-widest uppercase">
          SECURE_SESSION_CHECK//SYS.INIT
        </span>
      </div>
    );
  }

  if (!adminUser) {
    return <AdminLogin onLoginSuccess={(u) => setAdminUser(u)} />;
  }

  return <AdminDashboard user={adminUser} onLogout={() => setAdminUser(null)} />;
}
