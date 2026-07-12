'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';

export default function AboutPage() {
  const [s, setS] = useState({
    headerTitle: 'About Our College',
    headerSub: 'Building futures through quality education and strong values since our inception',
    legacyTitle: 'Our Legacy of Excellence',
    legacyText1: 'B.B.S. Public Inter College, situated in the serene village of Barna, Post-Bihariya, Kunda, Pratapgarh (Uttar Pradesh), has been a beacon of quality education for over 25 years. Founded with a vision to bring world-class CBSE education to rural India, our institution has grown into one of the most respected educational establishments in the region.',
    legacyText2: 'We are proud to be affiliated with the Central Board of Secondary Education (CBSE), New Delhi, bearing Affiliation No. 2133412 and College Code 71594. This affiliation reflects our commitment to maintaining the highest standards of academic excellence.',
    legacyText3: 'Our campus features modern classrooms, well-equipped laboratories, a spacious playground, library, and computer lab — all designed to foster a comprehensive learning experience.',
    principalMsg1: 'Education is not merely the acquisition of facts but the training of the mind to think critically and creatively. At B.B.S. Public Inter College, we believe in providing an environment that encourages curiosity, fosters innovation, and builds character.',
    principalMsg2: 'Our dedicated faculty, modern infrastructure, and comprehensive curriculum ensure that every student receives personalized attention and guidance. We take pride in our students achievements and are committed to preparing them for a successful future.',
    principalName: 'The Principal',
    valuesTitle: 'Our Core Values',
    valuesSub: 'The pillars that guide our educational philosophy',
    affilNo: '2133412',
    collegeCode: '71594',
  });

  const [values, setValues] = useState([
    { abbr: 'AE', title: 'Academic Excellence', description: 'Striving for the highest standards in teaching and learning across all subjects and streams.' },
    { abbr: 'CB', title: 'Character Building',  description: 'Instilling strong moral values, discipline, and ethics that shape responsible citizens.' },
    { abbr: 'IN', title: 'Innovation',           description: 'Encouraging creative thinking, problem-solving, and embracing modern educational technologies.' },
    { abbr: 'IC', title: 'Inclusivity',          description: 'Creating a welcoming environment where every student, regardless of background, can thrive.' },
  ]);

  useEffect(() => {
    supabase.from('site_settings').select('key,value')
      .or('page.eq.about,page.eq.global')
      .then(({ data }) => {
        if (!data) return;
        const m = Object.fromEntries(data.map(r => [r.key, r.value]));
        setS(prev => ({
          ...prev,
          headerTitle:    m.about_header_title    || prev.headerTitle,
          headerSub:      m.about_header_subtitle  || prev.headerSub,
          legacyTitle:    m.about_legacy_title     || prev.legacyTitle,
          legacyText1:    m.about_legacy_text1     || prev.legacyText1,
          legacyText2:    m.about_legacy_text2     || prev.legacyText2,
          legacyText3:    m.about_legacy_text3     || prev.legacyText3,
          principalMsg1:  m.about_principal_msg1   || prev.principalMsg1,
          principalMsg2:  m.about_principal_msg2   || prev.principalMsg2,
          principalName:  m.about_principal_name   || prev.principalName,
          valuesTitle:    m.about_values_title     || prev.valuesTitle,
          valuesSub:      m.about_values_subtitle  || prev.valuesSub,
          affilNo:        m.affiliation_number     || prev.affilNo,
          collegeCode:    m.college_code           || prev.collegeCode,
        }));
      });

    supabase.from('highlights').select('*')
      .eq('page', 'about').eq('section', 'values').eq('is_active', true)
      .order('sort_order')
      .then(({ data }) => { if (data?.length) setValues(data); });

    const obs = new IntersectionObserver(
      entries => entries.forEach(e => e.isIntersecting && e.target.classList.add('visible')),
      { threshold: 0.1 }
    );
    document.querySelectorAll('.animate-on-scroll').forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return (
    <>
      {/* PAGE HEADER */}
      <section className="page-header">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span className="separator">/</span>
            <span>About Us</span>
          </div>
          <h1>{s.headerTitle}</h1>
          <p>{s.headerSub}</p>
        </div>
      </section>

      {/* OUR LEGACY — 2-col: image left, text right */}
      <section className="section">
        <div className="container">
          <div className="about-grid animate-on-scroll">

            {/* LEFT — Image */}
            <div className="about-image">
              <Image
                src="/images/corridor.jpg"
                alt="BBS College Corridor"
                width={600}
                height={450}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            {/* RIGHT — Text */}
            <div>
              <h2 style={{ marginBottom: '20px' }}>{s.legacyTitle}</h2>
              <p style={{ color: 'var(--gray-600)', marginBottom: '14px', fontSize: '0.94rem', lineHeight: 1.75 }}>{s.legacyText1}</p>
              <p style={{ color: 'var(--gray-600)', marginBottom: '14px', fontSize: '0.94rem', lineHeight: 1.75 }}>{s.legacyText2}</p>
              <p style={{ color: 'var(--gray-600)', marginBottom: '20px', fontSize: '0.94rem', lineHeight: 1.75 }}>{s.legacyText3}</p>

              <div className="about-badges">
                <div className="about-badge">
                  <div className="badge-abbr">CB</div>
                  <div>
                    <div className="badge-label">CBSE Affiliated</div>
                    <div className="badge-value">Affil. No. {s.affilNo}</div>
                  </div>
                </div>
                <div className="about-badge">
                  <div className="badge-abbr">CC</div>
                  <div>
                    <div className="badge-label">College Code</div>
                    <div className="badge-value">{s.collegeCode}</div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* PRINCIPAL'S MESSAGE */}
      <section className="section" style={{ background: 'var(--navy)' }}>
        <div className="container">
          <div className="section-title animate-on-scroll">
            <h2 style={{ color: '#fff' }}>Principal&#39;s Message</h2>
          </div>
          <div className="principal-card animate-on-scroll">
            <p style={{ fontSize: '1.05rem', lineHeight: 1.8, color: 'rgba(255,255,255,0.85)', fontStyle: 'italic', marginBottom: '16px' }}>
              &ldquo;{s.principalMsg1}&rdquo;
            </p>
            <p style={{ fontSize: '1.05rem', lineHeight: 1.8, color: 'rgba(255,255,255,0.85)', fontStyle: 'italic', marginBottom: '20px' }}>
              &ldquo;{s.principalMsg2}&rdquo;
            </p>
            <p style={{ fontWeight: 700, color: 'var(--gold)' }}>— {s.principalName}</p>
          </div>
        </div>
      </section>

      {/* AFFILIATION DETAILS */}
      <section className="section" style={{ background: 'var(--off-white)' }}>
        <div className="container">
          <div className="section-title animate-on-scroll">
            <h2>CBSE Affiliation</h2>
            <p>Recognised and affiliated by the Central Board of Secondary Education, New Delhi</p>
          </div>
          <div className="cards-grid animate-on-scroll">
            {[
              { abbr: 'CB', title: 'CBSE Affiliated',   description: 'Central Board of Secondary Education, New Delhi' },
              { abbr: 'AN', title: 'Affiliation No.',    description: s.affilNo },
              { abbr: 'CC', title: 'College Code',       description: s.collegeCode },
              { abbr: 'NR', title: 'Nursery to Class 12', description: 'Full school from Nursery through Class 12' },
            ].map((item, i) => (
              <div key={i} className={`card animate-on-scroll delay-${i + 1}`}>
                <div className="card-icon">{item.abbr}</div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CORE VALUES */}
      <section className="section">
        <div className="container">
          <div className="section-title animate-on-scroll">
            <h2>{s.valuesTitle}</h2>
            <p>{s.valuesSub}</p>
          </div>
          <div className="cards-grid">
            {values.map((v, i) => (
              <div key={i} className={`card animate-on-scroll delay-${(i % 4) + 1}`}>
                <div className="card-icon">{v.abbr}</div>
                <h3>{v.title}</h3>
                <p>{v.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
