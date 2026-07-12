'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';

const DEFAULT_IMAGES = [
  { src: '/images/entrance-gate.jpg', caption: 'School Entrance Gate', span_class: 'span-2' },
  { src: '/images/corridor.jpg',      caption: 'Main Building',          span_class: '' },
  { src: '/images/ground.jpg',        caption: 'School Playground',      span_class: '' },
  { src: '/images/lab-chem.jpg',      caption: 'Science Laboratory',     span_class: '' },
  { src: '/images/lab-materials.jpg', caption: 'Chemistry Lab Equipment',span_class: '' },
  { src: '/images/banner.png',        caption: 'School Banner',          span_class: '' },
];

export default function GalleryPage() {
  const [s, setS]               = useState({ headerTitle: 'Photo Gallery', headerSub: 'A visual tour of our campus, facilities, and school life', sectionTitle: 'Campus Gallery', ctaTitle: 'Want to See More?', ctaSub: 'Visit our campus in person and experience the vibrant learning environment at BBS Public Inter College.' });
  const [images, setImages]     = useState(DEFAULT_IMAGES);
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    supabase.from('site_settings').select('key,value').eq('page', 'gallery').then(({ data }) => {
      if (!data) return;
      const m = Object.fromEntries(data.map(r => [r.key, r.value]));
      setS(prev => ({ headerTitle: m.gallery_header_title || prev.headerTitle, headerSub: m.gallery_header_subtitle || prev.headerSub, sectionTitle: m.gallery_section_title || prev.sectionTitle, ctaTitle: m.gallery_cta_title || prev.ctaTitle, ctaSub: m.gallery_cta_subtitle || prev.ctaSub }));
    });
    supabase.from('gallery_images').select('*').eq('page', 'gallery').eq('is_active', true).order('sort_order')
      .then(({ data }) => {
        if (data?.length) setImages(data.map(d => ({ ...d, src: d.image_url })));
      });

    const obs = new IntersectionObserver(entries => entries.forEach(e => e.isIntersecting && e.target.classList.add('visible')), { threshold: 0.1 });
    document.querySelectorAll('.animate-on-scroll').forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const prev = useCallback(() => setLightbox(i => (i - 1 + images.length) % images.length), [images.length]);
  const next = useCallback(() => setLightbox(i => (i + 1) % images.length), [images.length]);
  const close = useCallback(() => setLightbox(null), []);

  useEffect(() => {
    if (lightbox === null) return;
    const handler = e => { if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') prev(); if (e.key === 'ArrowRight') next(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [lightbox, close, prev, next]);

  return (
    <>
      <section className="page-header">
        <div className="container">
          <div className="breadcrumb"><Link href="/">Home</Link><span className="separator">/</span><span>Gallery</span></div>
          <h1>{s.headerTitle}</h1>
          <p>{s.headerSub}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-title animate-on-scroll">
            <h2>{s.sectionTitle}</h2>
          </div>
          <div className="gallery-grid animate-on-scroll">
            {images.map((img, i) => (
              <div key={i} className={`gallery-item ${img.span_class || ''}`} onClick={() => setLightbox(i)} id={`gallery-img-${i}`}>
                <Image src={img.src || img.image_url} alt={img.caption || img.alt_text || ''} width={600} height={400} style={{ objectFit: 'cover', width: '100%', height: '100%' }} />
                <div className="overlay"><span>{img.caption}</span></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox */}
      <div className={`lightbox ${lightbox !== null ? 'active' : ''}`} onClick={close} id="gallery-lightbox">
        {lightbox !== null && (
          <>
            <button className="lightbox-close" onClick={close} aria-label="Close">x</button>
            <button className="lightbox-prev" onClick={e => { e.stopPropagation(); prev(); }} aria-label="Previous">&lt;</button>
            <img src={images[lightbox]?.src || images[lightbox]?.image_url} alt={images[lightbox]?.caption || ''} onClick={e => e.stopPropagation()} />
            <button className="lightbox-next" onClick={e => { e.stopPropagation(); next(); }} aria-label="Next">&gt;</button>
          </>
        )}
      </div>

      <section className="cta-section">
        <div className="container">
          <h2>{s.ctaTitle}</h2>
          <p>{s.ctaSub}</p>
          <div className="cta-buttons">
            <Link href="/contact" className="btn btn-gold btn-lg">Schedule a Visit</Link>
            <Link href="/facilities" className="btn btn-outline btn-lg">View Facilities</Link>
          </div>
        </div>
      </section>
    </>
  );
}
