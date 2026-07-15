'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const [scrolled,  setScrolled]  = useState(false);
  const [menuOpen,  setMenuOpen]  = useState(false);
  const pathname = usePathname();

  // Scroll detection
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll);
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Lock / unlock body scroll
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const navItems = [
    { href: '/',           label: 'Home'      },
    { href: '/about',      label: 'About'     },
    { href: '/academics',  label: 'Academics' },
    { href: '/facilities', label: 'Facilities'},
    { href: '/gallery',    label: 'Gallery'   },
    { href: '/contact',    label: 'Contact'   },
  ];

  const isActive = (href) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const close = () => setMenuOpen(false);

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`} id="main-navbar">
      <div className="container">

        {/* Brand */}
        <Link href="/" className="nav-brand" onClick={close}>
          <Image
            src="/images/bbs logo 2.png"
            alt="BBS Public Inter College Logo"
            width={71}
            height={71}
            style={{ objectFit: 'contain', borderRadius: '4px' }}
            priority
          />
          <div className="nav-brand-text">
            <span className="school-name">B.B.S. Public Inter College</span>
            <span className="school-tagline">Affiliated to CBSE, New Delhi</span>
          </div>
        </Link>

        {/* Overlay */}
        {menuOpen && (
          <div
            className="nav-overlay"
            onClick={close}
            aria-hidden="true"
          />
        )}

        {/* Links */}
        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={isActive(item.href) ? 'active' : ''}
              onClick={close}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/admissions"
            className="btn btn-gold btn-sm nav-cta"
            onClick={close}
          >
            Apply Now
          </Link>
        </div>

        {/* Hamburger */}
        <button
          className={`nav-toggle ${menuOpen ? 'active' : ''}`}
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          id="nav-toggle-btn"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

      </div>
    </nav>
  );
}
