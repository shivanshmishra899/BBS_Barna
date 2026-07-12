'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';

function AnimatedCounter({ target, suffix = '' }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const increment = target / (2000 / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target]);
  return <>{count}{suffix && <span className="stat-suffix">{suffix}</span>}</>;
}

const DEFAULT = {
  hero: {
    badge: 'CBSE Affiliated — Affiliation No. 2133412',
    title1: 'Welcome to', highlight: 'B.B.S. Public', title2: 'Inter College',
    description: 'Nurturing excellence in education at Barna, Pratapgarh. We empower students with knowledge, values, and skills to succeed in a rapidly changing world — from Nursery to Class 12.',
    btn1: 'Apply for Admission', btn1url: '/admissions', btn2: 'Explore Our School', btn2url: '/about',
  },
  highlightsTitle: 'Why Choose BBS?',
  highlightsSub: 'Discover what makes B.B.S. Public Inter College the preferred choice for quality education in Pratapgarh.',
  campusTitle: 'Our Campus',
  campusSub: 'A glimpse of our beautiful campus, modern facilities, and vibrant learning environment.',
  campusBtn: 'View Full Gallery',
  ctaTitle: 'Ready to Join B.B.S. Public Inter College?',
  ctaSub: 'Admissions are open for the upcoming session. Take the first step towards a bright future for your child.',
};

const DEFAULT_HIGHLIGHTS = [
  { abbr: 'CB', title: 'CBSE Curriculum',     description: 'Following the latest CBSE curriculum with focus on holistic education and 21st-century skills.' },
  { abbr: 'ML', title: 'Modern Laboratories',  description: 'Well-equipped Science, Chemistry, and Computer labs for hands-on practical learning.' },
  { abbr: 'SC', title: 'Spacious Campus',      description: 'Large playground and well-maintained infrastructure for sports and extracurricular activities.' },
  { abbr: 'EF', title: 'Expert Faculty',       description: 'Dedicated and experienced teachers committed to academic excellence and student growth.' },
  { abbr: 'LB', title: 'Rich Library',         description: 'Extensive collection of books, journals, and reference materials for academic enrichment.' },
  { abbr: 'DL', title: 'Digital Learning',     description: 'Computer lab with internet access enabling modern digital education and skill development.' },
];

const DEFAULT_HERO_STATS = [
  { number_value: 1000, suffix: '+', label: 'Students' },
  { number_value: 50,   suffix: '+', label: 'Faculty' },
  { number_value: 3,    suffix: '',  label: 'Streams' },
  { number_value: 25,   suffix: '+', label: 'Years Legacy' },
];

const DEFAULT_STATS = [
  { number_value: 1000, suffix: '+', label: 'Happy Students' },
  { number_value: 50,   suffix: '+', label: 'Experienced Faculty' },
  { number_value: 95,   suffix: '%', label: 'Pass Rate' },
  { number_value: 25,   suffix: '+', label: 'Years of Excellence' },
];

const DEFAULT_GALLERY = [
  { image_url: '/images/entrance-gate.jpg', caption: 'School Entrance', span_class: 'span-2' },
  { image_url: '/images/corridor.jpg',      caption: 'Main Building',   span_class: '' },
  { image_url: '/images/ground.jpg',        caption: 'Playground',      span_class: '' },
  { image_url: '/images/lab-chem.jpg',      caption: 'Science Lab',     span_class: '' },
  { image_url: '/images/lab-materials.jpg', caption: 'Chemistry Lab',   span_class: '' },
];

export default function HomePage() {
  const [s, setS]               = useState(DEFAULT);
  const [highlights, setHL]     = useState(DEFAULT_HIGHLIGHTS);
  const [heroStats, setHeroSt]  = useState(DEFAULT_HERO_STATS);
  const [mainStats, setMainSt]  = useState(DEFAULT_STATS);
  const [gallery, setGallery]   = useState(DEFAULT_GALLERY);

  useEffect(() => {
    // Settings
    supabase.from('site_settings').select('key,value').in('page', ['home', 'global']).then(({ data }) => {
      if (!data) return;
      const m = Object.fromEntries(data.map(r => [r.key, r.value]));
      setS({
        hero: {
          badge: m.home_hero_badge || DEFAULT.hero.badge,
          title1: m.home_hero_title_1 || DEFAULT.hero.title1,
          highlight: m.home_hero_title_highlight || DEFAULT.hero.highlight,
          title2: m.home_hero_title_2 || DEFAULT.hero.title2,
          description: m.home_hero_description || DEFAULT.hero.description,
          btn1: m.home_hero_btn1_text || DEFAULT.hero.btn1, btn1url: m.home_hero_btn1_url || DEFAULT.hero.btn1url,
          btn2: m.home_hero_btn2_text || DEFAULT.hero.btn2, btn2url: m.home_hero_btn2_url || DEFAULT.hero.btn2url,
        },
        highlightsTitle: m.home_highlights_title || DEFAULT.highlightsTitle,
        highlightsSub:   m.home_highlights_subtitle || DEFAULT.highlightsSub,
        campusTitle: m.home_campus_title || DEFAULT.campusTitle,
        campusSub:   m.home_campus_subtitle || DEFAULT.campusSub,
        campusBtn:   m.home_campus_btn_text || DEFAULT.campusBtn,
        ctaTitle: m.home_cta_title || DEFAULT.ctaTitle,
        ctaSub:   m.home_cta_subtitle || DEFAULT.ctaSub,
      });
    });
    // Highlights
    supabase.from('highlights').select('*').eq('page', 'home').eq('section', 'highlights').eq('is_active', true).order('sort_order')
      .then(({ data }) => { if (data?.length) setHL(data); });
    // Hero stats
    supabase.from('stats').select('*').eq('page', 'home').eq('section', 'hero').eq('is_active', true).order('sort_order')
      .then(({ data }) => { if (data?.length) setHeroSt(data); });
    // Main stats
    supabase.from('stats').select('*').eq('page', 'home').eq('section', 'stats').eq('is_active', true).order('sort_order')
      .then(({ data }) => { if (data?.length) setMainSt(data); });
    // Gallery
    supabase.from('gallery_images').select('*').eq('page', 'home').eq('is_active', true).order('sort_order')
      .then(({ data }) => { if (data?.length) setGallery(data); });

    const observer = new IntersectionObserver(
      entries => entries.forEach(e => e.isIntersecting && e.target.classList.add('visible')),
      { threshold: 0.1 }
    );
    document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* HERO */}
      <section className="hero" id="hero">
        <div className="container">
          <div className="hero-grid">
            <div className="hero-content">
              <div className="hero-badge">{s.hero.badge}</div>
              <h1>{s.hero.title1} <span className="highlight">{s.hero.highlight}</span> {s.hero.title2}</h1>
              <p className="hero-description">{s.hero.description}</p>
              <div className="hero-buttons">
                <Link href={s.hero.btn1url} className="btn btn-gold btn-lg">{s.hero.btn1}</Link>
                <Link href={s.hero.btn2url} className="btn btn-outline btn-lg">{s.hero.btn2}</Link>
              </div>
              <div className="hero-stats">
                {heroStats.map((st, i) => (
                  <div key={i} className="hero-stat">
                    <div className="hero-stat-number"><AnimatedCounter target={st.number_value} suffix={st.suffix} /></div>
                    <div className="hero-stat-label">{st.label}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="hero-image">
              <Image src="/images/entrance-gate.jpg" alt="BBS Public Inter College Entrance" width={720} height={520} priority style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          </div>
        </div>
      </section>

      {/* HIGHLIGHTS */}
      <section className="section" id="highlights">
        <div className="container">
          <div className="section-title">
            <h2>{s.highlightsTitle}</h2>
            <p>{s.highlightsSub}</p>
          </div>
          <div className="cards-grid">
            {highlights.map((item, i) => (
              <div key={i} className={`card animate-on-scroll delay-${(i % 4) + 1}`}>
                <div className="card-icon">{item.abbr}</div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="stats-section" id="stats">
        <div className="container">
          <div className="stats-grid">
            {mainStats.map((stat, i) => (
              <div key={i} className="stat-card animate-on-scroll">
                <div className="stat-number"><AnimatedCounter target={stat.number_value} suffix={stat.suffix} /></div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CAMPUS GALLERY */}
      <section className="section" id="campus-preview">
        <div className="container">
          <div className="section-title">
            <h2>{s.campusTitle}</h2>
            <p>{s.campusSub}</p>
          </div>
          <div className="gallery-grid animate-on-scroll">
            {gallery.map((img, i) => (
              <div key={i} className={`gallery-item ${img.span_class || ''}`}>
                <Image src={img.image_url} alt={img.caption || img.title || ''} width={600} height={400} style={{ objectFit: 'cover', width: '100%', height: '100%' }} />
                <div className="overlay"><span>{img.caption}</span></div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '32px' }}>
            <Link href="/gallery" className="btn btn-primary">{s.campusBtn}</Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section" id="cta">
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
