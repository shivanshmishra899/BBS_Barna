'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function ContactPage() {
  const [s, setS] = useState({ headerTitle: 'Contact Us', headerSub: 'We would love to hear from you. Reach out for any inquiries or to schedule a campus visit.', formTitle: 'Send us a Message', formSub: 'Fill in the form and our team will respond within 24 hours.', address: 'Barna, Post-Bihariya, Kunda, Pratapgarh, Uttar Pradesh - 230201', phone: '+91 9876543210', email: 'info@bbsbarna.com', hours: 'Monday - Saturday, 8:00 AM - 3:00 PM' });
  const [form, setForm]     = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.from('site_settings').select('key,value').or('page.eq.contact,page.eq.global').then(({ data }) => {
      if (!data) return;
      const m = Object.fromEntries(data.map(r => [r.key, r.value]));
      setS(prev => ({ headerTitle: m.contact_header_title || prev.headerTitle, headerSub: m.contact_header_subtitle || prev.headerSub, formTitle: m.contact_form_title || prev.formTitle, formSub: m.contact_form_subtitle || prev.formSub, address: m.school_address || prev.address, phone: m.school_phone || prev.phone, email: m.school_email || prev.email, hours: m.school_hours || prev.hours }));
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API}/contact`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      if (res.ok) { setStatus('success'); setForm({ name: '', email: '', phone: '', subject: '', message: '' }); }
      else setStatus('error');
    } catch { setStatus('error'); }
    setLoading(false);
  };

  return (
    <>
      <section className="page-header">
        <div className="container">
          <div className="breadcrumb"><Link href="/">Home</Link><span className="separator">/</span><span>Contact</span></div>
          <h1>{s.headerTitle}</h1>
          <p>{s.headerSub}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="contact-grid">
            {/* Left: Info */}
            <div>
              {[
                { abbr: 'AD', label: 'Address',      value: s.address },
                { abbr: 'PH', label: 'Phone',        value: s.phone },
                { abbr: 'EM', label: 'Email',        value: s.email },
                { abbr: 'HR', label: 'Office Hours', value: s.hours },
              ].map((item) => (
                <div key={item.abbr} className="contact-info-card">
                  <div className="contact-icon">{item.abbr}</div>
                  <div><div className="contact-label">{item.label}</div><div className="contact-value">{item.value}</div></div>
                </div>
              ))}
              <div className="map-container">
                <iframe title="BBS Barna Location" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d57629.77!2d81.95!3d25.95!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x399a07b01cf10e7d%3A0x21daa04f2c2a7be9!2sPratapgarh%2C+Uttar+Pradesh!5e0!3m2!1sen!2sin!4v1700000000000" width="100%" height="220" style={{ border: 0, borderRadius: '10px' }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              </div>
            </div>

            {/* Right: Form */}
            <div className="contact-form-card">
              <h3>{s.formTitle}</h3>
              <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '20px' }}>{s.formSub}</p>
              {status === 'success' && <div className="form-message success">Message sent successfully! We will get back to you soon.</div>}
              {status === 'error'   && <div className="form-message error">Something went wrong. Please try again or call us directly.</div>}
              <form onSubmit={handleSubmit}>
                <input placeholder="Your Name" required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="form-input" />
                <div className="form-row">
                  <input placeholder="Email Address" type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} className="form-input" />
                  <input placeholder="Phone Number" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} className="form-input" />
                </div>
                <input placeholder="Subject" required value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))} className="form-input" />
                <textarea placeholder="Your Message" required rows={5} value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} className="form-input" style={{ resize: 'vertical' }} />
                <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', marginTop: '8px' }}>{loading ? 'Sending...' : 'Send Message'}</button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
