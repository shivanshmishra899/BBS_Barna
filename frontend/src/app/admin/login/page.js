'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function AdminLogin() {
  const router  = useRouter();
  const [form, setForm]     = useState({ email: 'admin@bbsbarna.com', password: '' });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Uses the built-in Next.js API route — no backend server needed
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Login failed. Please try again.');
      } else {
        localStorage.setItem('bbs_admin_token', data.token);
        localStorage.setItem('bbs_admin_name', data.name);
        router.push('/admin');
      }
    } catch {
      setError('Unable to connect. Please try again.');
    }

    setLoading(false);
  };

  return (
    <div className="login-page">
      <div className="login-card">
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <Image
            src="/images/banner.png"
            alt="BBS Logo"
            width={160}
            height={60}
            style={{ objectFit: 'contain', width: 'auto', height: '60px', margin: '0 auto' }}
          />
        </div>

        <h2>Admin Login</h2>
        <p className="login-subtitle">B.B.S. Public Inter College</p>

        {error && (
          <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#dc2626', padding: '12px 16px', borderRadius: '10px', fontSize: '0.87rem', marginBottom: '20px', textAlign: 'center', lineHeight: 1.5 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="admin-email">Email Address</label>
            <input
              id="admin-email"
              type="email"
              className="form-control"
              placeholder="admin@bbsbarna.com"
              value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              required
              autoComplete="username"
            />
          </div>

          <div className="form-group">
            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              className="form-control"
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
              required
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '8px', padding: '13px', fontSize: '1rem' }}
          >
            {loading ? 'Signing in…' : 'Login'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.78rem', color: '#94a3b8' }}>
          Authorized personnel only
        </p>
      </div>
    </div>
  );
}
