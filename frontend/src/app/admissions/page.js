'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function AdmissionsPage() {
  const [s, setS]         = useState({ headerTitle: 'Admissions', headerSub: 'Admissions are open for 2026-27 session. We welcome students from Nursery to Class 12.', processTitle: 'Admission Process', docsTitle: 'Documents Required', datesTitle: 'Important Dates' });
  const [steps, setSteps] = useState([{ step_number: 1, title: 'Fill Inquiry Form', description: 'Submit the online inquiry form with student details.' }, { step_number: 2, title: 'Document Verification', description: 'Submit required documents for verification.' }, { step_number: 3, title: 'Interaction', description: 'Brief interaction with the student and parents.' }, { step_number: 4, title: 'Admission Confirmed', description: 'Complete fee payment and enrollment.' }]);
  const [docs, setDocs]   = useState(['Birth Certificate', 'Transfer Certificate (TC)', 'Report Card of Previous Class', 'Aadhaar Card (Student and Parents)', '4 Passport Size Photographs', 'Caste Certificate (if applicable)']);
  const [dates, setDates] = useState([{ label: 'Form Available', date_text: 'January 2026' }, { label: 'Last Date to Apply', date_text: 'March 2026' }, { label: 'Session Starts', date_text: 'April 2026' }]);

  const [form, setForm]   = useState({ student_name: '', father_name: '', mother_name: '', email: '', phone: '', class_applying: '', dob: '', gender: '', previous_school: '', address: '', message: '' });
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.from('site_settings').select('key,value').eq('page', 'admissions').then(({ data }) => {
      if (!data) return;
      const m = Object.fromEntries(data.map(r => [r.key, r.value]));
      setS(prev => ({ headerTitle: m.admissions_header_title || prev.headerTitle, headerSub: m.admissions_header_subtitle || prev.headerSub, processTitle: m.admissions_process_title || prev.processTitle, docsTitle: m.admissions_docs_title || prev.docsTitle, datesTitle: m.admissions_dates_title || prev.datesTitle }));
    });
    supabase.from('admission_steps').select('*').eq('is_active', true).order('sort_order').then(({ data }) => { if (data?.length) setSteps(data); });
    supabase.from('admission_documents').select('*').eq('is_active', true).order('sort_order').then(({ data }) => { if (data?.length) setDocs(data.map(d => d.document_name)); });
    supabase.from('important_dates').select('*').eq('is_active', true).order('sort_order').then(({ data }) => { if (data?.length) setDates(data); });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API}/admissions`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      if (res.ok) { setStatus('success'); setForm({ student_name: '', father_name: '', mother_name: '', email: '', phone: '', class_applying: '', dob: '', gender: '', previous_school: '', address: '', message: '' }); }
      else setStatus('error');
    } catch { setStatus('error'); }
    setLoading(false);
  };

  const inp = (field, placeholder, type = 'text', required = false) => (
    <input type={type} placeholder={placeholder} required={required} value={form[field]} onChange={e => setForm(p => ({ ...p, [field]: e.target.value }))} className="form-input" />
  );

  return (
    <>
      <section className="page-header">
        <div className="container">
          <div className="breadcrumb"><Link href="/">Home</Link><span className="separator">/</span><span>Admissions</span></div>
          <h1>{s.headerTitle}</h1>
          <p>{s.headerSub}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="admissions-layout">
            {/* Left: Info */}
            <div className="admissions-info">
              <div className="info-card">
                <h3>{s.processTitle}</h3>
                {steps.map((step, i) => (
                  <div key={i} className="process-step">
                    <div className="step-number">{step.step_number || i + 1}</div>
                    <div><strong>{step.title}</strong><p>{step.description}</p></div>
                  </div>
                ))}
              </div>
              <div className="info-card">
                <h3>{s.docsTitle}</h3>
                <ul className="docs-list">
                  {docs.map((doc, i) => <li key={i}>{doc}</li>)}
                </ul>
              </div>
              <div className="info-card">
                <h3>{s.datesTitle}</h3>
                {dates.map((d, i) => (
                  <div key={i} className="date-row">
                    <span className="date-label">{d.label}</span>
                    <span className="date-value">{d.date_text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Form */}
            <div className="admissions-form-card">
              <h3>Submit Inquiry</h3>
              <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '20px' }}>Fill in the form and we will get back to you within 24 hours.</p>
              {status === 'success' && <div className="form-message success">Your inquiry has been submitted successfully! We will contact you soon.</div>}
              {status === 'error'   && <div className="form-message error">Something went wrong. Please try again or call us directly.</div>}
              <form onSubmit={handleSubmit}>
                <div className="form-row">{inp('student_name','Student Name','text',true)}{inp('father_name','Father\'s Name','text',true)}</div>
                {inp('mother_name','Mother\'s Name')}
                <div className="form-row">{inp('email','Email Address','email')}{inp('phone','Phone Number','tel',true)}</div>
                <div className="form-row">
                  <select value={form.class_applying} onChange={e => setForm(p => ({ ...p, class_applying: e.target.value }))} required className="form-input">
                    <option value="">Class Applying For</option>
                    {['Nursery','LKG','UKG','Class 1','Class 2','Class 3','Class 4','Class 5','Class 6','Class 7','Class 8','Class 9','Class 10','Class 11','Class 12'].map(c => <option key={c}>{c}</option>)}
                  </select>
                  <input type="date" value={form.dob} onChange={e => setForm(p => ({ ...p, dob: e.target.value }))} className="form-input" placeholder="Date of Birth" />
                </div>
                <select value={form.gender} onChange={e => setForm(p => ({ ...p, gender: e.target.value }))} className="form-input" style={{ marginBottom: '14px' }}>
                  <option value="">Select Gender</option>
                  <option>Male</option><option>Female</option><option>Other</option>
                </select>
                {inp('previous_school','Previous School (if any)')}
                <textarea placeholder="Address" value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))} rows={3} className="form-input" style={{ resize: 'vertical' }} />
                <textarea placeholder="Additional Message" value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} rows={3} className="form-input" style={{ resize: 'vertical' }} />
                <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', marginTop: '8px' }}>{loading ? 'Submitting...' : 'Submit Inquiry'}</button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
