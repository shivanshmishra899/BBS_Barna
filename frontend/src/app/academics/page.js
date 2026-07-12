'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function AcademicsPage() {
  const [s, setS]           = useState({ headerTitle: 'Academics', headerSub: 'Comprehensive CBSE curriculum designed to nurture excellence across Science, Commerce, and Arts', streamsTitle: 'Our Academic Streams', streamsSub: 'Choose from three diverse streams tailored to your aspirations and career goals', featuresTitle: 'Why Choose BBS for Academics?', calendarTitle: 'Academic Calendar', ctaTitle: 'Start Your Academic Journey', ctaSub: 'Admissions are open for all streams. Join BBS Public Inter College and unlock your potential.' });
  const [streams, setStreams] = useState([
    { abbr: 'SCI', name: 'Science',          description: 'For aspiring engineers, doctors, and scientists',      color_class: 'science',  stream_subjects: ['Physics','Chemistry','Biology / Mathematics','English','Computer Science / IP'] },
    { abbr: 'COM', name: 'Commerce',         description: 'For future business leaders and finance professionals', color_class: 'commerce', stream_subjects: ['Accountancy','Business Studies','Economics','English','Mathematics / IP'] },
    { abbr: 'ART', name: 'Arts / Humanities',description: 'For thinkers, writers, and social changemakers',        color_class: 'arts',     stream_subjects: ['History','Political Science','Geography','English','Hindi Literature'] },
  ]);
  const [features, setFeatures] = useState([
    { abbr: 'CC', title: 'CBSE Curriculum',     description: 'Latest NCERT syllabus with continuous and comprehensive evaluation.' },
    { abbr: 'EF', title: 'Experienced Faculty', description: 'Highly qualified teachers with years of CBSE curriculum experience.' },
    { abbr: 'ML', title: 'Modern Laboratories', description: 'Well-equipped science, chemistry, and computer labs.' },
    { abbr: 'HD', title: 'Holistic Development',description: 'Focus on sports, arts, cultural activities, and personality development.' },
  ]);
  const [calendar, setCalendar] = useState([
    { month: 'April', event: 'New Academic Session Begins' },
    { month: 'July', event: 'First Unit Tests' },
    { month: 'September', event: 'Mid-Term Examinations' },
    { month: 'October', event: 'Sports Day and Cultural Fest' },
    { month: 'February', event: 'Annual Examinations / Board Exams' },
    { month: 'March', event: 'Result Declaration and Promotion' },
  ]);

  useEffect(() => {
    supabase.from('site_settings').select('key,value').eq('page', 'academics').then(({ data }) => {
      if (!data) return;
      const m = Object.fromEntries(data.map(r => [r.key, r.value]));
      setS(prev => ({ headerTitle: m.academics_header_title || prev.headerTitle, headerSub: m.academics_header_subtitle || prev.headerSub, streamsTitle: m.academics_streams_title || prev.streamsTitle, streamsSub: m.academics_streams_subtitle || prev.streamsSub, featuresTitle: m.academics_features_title || prev.featuresTitle, calendarTitle: m.academics_calendar_title || prev.calendarTitle, ctaTitle: m.academics_cta_title || prev.ctaTitle, ctaSub: m.academics_cta_subtitle || prev.ctaSub }));
    });

    // Streams with subjects
    supabase.from('academic_streams').select('*, stream_subjects(*)').eq('is_active', true).order('sort_order')
      .then(({ data }) => {
        if (data?.length) setStreams(data.map(s => ({ ...s, stream_subjects: (s.stream_subjects || []).sort((a, b) => a.sort_order - b.sort_order).map(sub => sub.subject) })));
      });

    supabase.from('highlights').select('*').eq('page', 'academics').eq('section', 'features').eq('is_active', true).order('sort_order')
      .then(({ data }) => { if (data?.length) setFeatures(data); });

    supabase.from('academic_calendar').select('*').eq('is_active', true).order('sort_order')
      .then(({ data }) => { if (data?.length) setCalendar(data); });

    const obs = new IntersectionObserver(entries => entries.forEach(e => e.isIntersecting && e.target.classList.add('visible')), { threshold: 0.1 });
    document.querySelectorAll('.animate-on-scroll').forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const streamColors = { science: '#1565c0', commerce: '#16a34a', arts: '#7c3aed' };

  return (
    <>
      <section className="page-header">
        <div className="container">
          <div className="breadcrumb"><Link href="/">Home</Link><span className="separator">/</span><span>Academics</span></div>
          <h1>{s.headerTitle}</h1>
          <p>{s.headerSub}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-title animate-on-scroll"><h2>{s.streamsTitle}</h2><p>{s.streamsSub}</p></div>
          <div className="streams-grid">
            {streams.map((stream, i) => {
              const subjects = Array.isArray(stream.stream_subjects) ? stream.stream_subjects : [];
              const color = streamColors[stream.color_class] || '#0d1b4a';
              return (
                <div key={i} className={`stream-card animate-on-scroll delay-${i + 1}`} style={{ borderTop: `4px solid ${color}` }}>
                  <div className="stream-icon" style={{ background: color + '18', color }}>{stream.abbr}</div>
                  <h3 style={{ color }}>{stream.name}</h3>
                  <p style={{ color: '#64748b', marginBottom: '16px' }}>{stream.description}</p>
                  <ul className="subject-list">
                    {subjects.map((sub, j) => <li key={j}>{sub}</li>)}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section" style={{ background: 'var(--white)' }}>
        <div className="container">
          <div className="section-title animate-on-scroll"><h2>{s.featuresTitle}</h2></div>
          <div className="cards-grid">
            {features.map((f, i) => (
              <div key={i} className={`card animate-on-scroll delay-${(i % 4) + 1}`}>
                <div className="card-icon">{f.abbr}</div>
                <h3>{f.title}</h3>
                <p>{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-title animate-on-scroll"><h2>{s.calendarTitle}</h2></div>
          <div className="calendar-grid animate-on-scroll">
            {calendar.map((item, i) => (
              <div key={i} className="calendar-item">
                <div className="cal-month">{item.month}</div>
                <div className="cal-event">{item.event}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container">
          <h2>{s.ctaTitle}</h2>
          <p>{s.ctaSub}</p>
          <div className="cta-buttons">
            <Link href="/admissions" className="btn btn-gold btn-lg">Apply Now</Link>
            <Link href="/contact" className="btn btn-outline btn-lg">Contact Us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
