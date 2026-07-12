'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';

export default function FacilitiesPage() {
  const [s, setS]             = useState({ headerTitle: 'Our Facilities', headerSub: 'World-class infrastructure designed to provide the best learning environment', mainTitle: 'Campus Infrastructure', mainSub: 'B.B.S. Public Inter College boasts modern facilities that support academic, physical, and creative development of every student.', amenitiesTitle: 'More Amenities', ctaTitle: 'Visit Our Campus', ctaSub: 'We invite parents and students to visit our campus and experience our facilities first-hand. Schedule a campus tour today!' });
  const [facilities, setFac]  = useState([]);
  const [amenities, setAmen]  = useState([]);

  const DEFAULT_FAC = [
    { abbr: 'SL', title: 'Science Laboratory',  description: 'Our state-of-the-art science laboratory is equipped with microscopes, specimen collections, and modern experimental apparatus.', image_url: '/images/lab-chem.jpg',      image_alt: 'Science Lab' },
    { abbr: 'CL', title: 'Chemistry Lab',        description: 'A fully stocked chemistry lab with an extensive range of chemicals, reagents, and laboratory apparatus.',                          image_url: '/images/lab-materials.jpg', image_alt: 'Chemistry Lab' },
    { abbr: 'SP', title: 'Spacious Playground',  description: 'Our expansive playground provides ample space for cricket, football, basketball, athletics, and yoga.',                             image_url: '/images/ground.jpg',        image_alt: 'Playground' },
    { abbr: 'SB', title: 'School Building',      description: 'A well-maintained, modern campus with spacious classrooms, ventilated corridors, and a clean environment.',                        image_url: '/images/corridor.jpg',      image_alt: 'School Building' },
    { abbr: 'CP', title: 'Computer Lab',         description: 'Our computer lab is equipped with modern desktops and internet connectivity for digital education.',                               image_url: null },
    { abbr: 'LB', title: 'Library',              description: 'An extensive library housing thousands of books, reference materials, magazines, and journals.',                                   image_url: null },
  ];
  const DEFAULT_AMEN = [
    { abbr: 'DW', title: 'Clean Drinking Water', description: 'RO purified drinking water stations available across the campus.' },
    { abbr: 'HW', title: 'Hygienic Washrooms',   description: 'Clean and well-maintained restroom facilities for students and staff.' },
    { abbr: 'PK', title: 'Parking Facility',     description: 'Dedicated parking area for staff and visitors within the campus.' },
    { abbr: 'CS', title: 'Campus Security',      description: 'CCTV surveillance and security personnel for a safe learning environment.' },
    { abbr: 'PB', title: 'Power Backup',         description: 'Uninterrupted power supply with generator backup for seamless operations.' },
    { abbr: 'GC', title: 'Green Campus',         description: 'Lush green lawns and trees creating a pleasant and eco-friendly atmosphere.' },
  ];

  useEffect(() => {
    supabase.from('site_settings').select('key,value').eq('page', 'facilities').then(({ data }) => {
      if (!data) return;
      const m = Object.fromEntries(data.map(r => [r.key, r.value]));
      setS(prev => ({ ...prev, headerTitle: m.facilities_header_title || prev.headerTitle, headerSub: m.facilities_header_subtitle || prev.headerSub, mainTitle: m.facilities_main_title || prev.mainTitle, mainSub: m.facilities_main_subtitle || prev.mainSub, amenitiesTitle: m.facilities_amenities_title || prev.amenitiesTitle, ctaTitle: m.facilities_cta_title || prev.ctaTitle, ctaSub: m.facilities_cta_subtitle || prev.ctaSub }));
    });
    supabase.from('facilities').select('*').eq('section', 'main').eq('is_active', true).order('sort_order')
      .then(({ data }) => { if (data?.length) setFac(data); else setFac(DEFAULT_FAC); });
    supabase.from('facilities').select('*').eq('section', 'amenities').eq('is_active', true).order('sort_order')
      .then(({ data }) => { if (data?.length) setAmen(data); else setAmen(DEFAULT_AMEN); });

    const obs = new IntersectionObserver(entries => entries.forEach(e => e.isIntersecting && e.target.classList.add('visible')), { threshold: 0.1 });
    document.querySelectorAll('.animate-on-scroll').forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return (
    <>
      <section className="page-header">
        <div className="container">
          <div className="breadcrumb"><Link href="/">Home</Link><span className="separator">/</span><span>Facilities</span></div>
          <h1>{s.headerTitle}</h1>
          <p>{s.headerSub}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-title animate-on-scroll">
            <h2>{s.mainTitle}</h2>
            <p>{s.mainSub}</p>
          </div>
          <div className="facilities-grid">
            {(facilities.length ? facilities : DEFAULT_FAC).map((f, i) => (
              <div key={i} className={`facility-card animate-on-scroll delay-${(i % 4) + 1}`}>
                {f.image_url ? (
                  <div className="facility-image">
                    <Image src={f.image_url} alt={f.image_alt || f.title} width={480} height={220} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                ) : (
                  <div className="facility-image facility-image-placeholder"><span>{f.abbr}</span></div>
                )}
                <div className="facility-content">
                  <h3>{f.title}</h3>
                  <p>{f.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ background: 'var(--white)' }}>
        <div className="container">
          <div className="section-title animate-on-scroll"><h2>{s.amenitiesTitle}</h2></div>
          <div className="cards-grid">
            {(amenities.length ? amenities : DEFAULT_AMEN).map((item, i) => (
              <div key={i} className={`card animate-on-scroll delay-${(i % 4) + 1}`}>
                <div className="card-icon">{item.abbr}</div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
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
            <Link href="/contact" className="btn btn-gold btn-lg">Schedule a Visit</Link>
            <Link href="/gallery" className="btn btn-outline btn-lg">View Gallery</Link>
          </div>
        </div>
      </section>
    </>
  );
}
