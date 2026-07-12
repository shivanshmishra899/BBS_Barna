'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function TopBar() {
  const [announcements, setAnnouncements] = useState([
    'Admissions Open for Session 2026-27 — Apply Now!',
    'Annual Sports Day Celebrations Coming Soon',
    'CBSE Board Exam Results — Congratulations to all students!',
  ]);
  const [label, setLabel] = useState('LATEST UPDATES');

  useEffect(() => {
    supabase
      .from('announcements')
      .select('title')
      .eq('is_active', true)
      .order('sort_order')
      .then(({ data }) => {
        if (data?.length) setAnnouncements(data.map(a => a.title));
      });

    supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'topbar_label')
      .single()
      .then(({ data }) => { if (data?.value) setLabel(data.value); });
  }, []);

  return (
    <div className="topbar" role="marquee" aria-label="School announcements">
      <div className="topbar-inner">
        <span className="topbar-label">{label}</span>
        <div className="topbar-ticker">
          <div className="ticker-track">
            {[...announcements, ...announcements].map((text, i) => (
              <span key={i} className="ticker-item">{text}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
