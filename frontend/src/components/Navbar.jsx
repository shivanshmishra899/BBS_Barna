'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menu whenever route changes
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Lock body scroll when menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const navItems = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/academics', label: 'Academics' },
    { href: '/facilities', label: 'Facilities' },
    { href: '/gallery', label: 'Gallery' },
    { href: '/contact', label: 'Contact' },
  ];

  const isActive = (href) => href === '/' ? pathname === '/' : pathname.startsWith(href);

  // Close menu immediately on click then navigate
  const handleNavClick = (e, href) => {
    e.preventDefault();
    setMenuOpen(false);
    // Small delay lets the menu animate closed before navigation
    setTimeout(() => router.push(href), 50);
  };

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`} id="main-navbar">
      <div className="container">
        <Link href="/" className="nav-brand" onClick={(e) => handleNavClick(e, '/')}>
          <Image
            src="/images/banner.png"
            alt="BBS Public Inter College Logo"
            width={46}
            height={46}
            style={{ objectFit: 'contain', borderRadius: '4px' }}
            priority
          />
          <div className="nav-brand-text">
            <span className="school-name">B.B.S. Public Inter College</span>
            <span className="school-tagline">Affiliated to CBSE, New Delhi</span>
          </div>
        </Link>

        {/* Overlay backdrop when menu is open */}
        {menuOpen && (
          <div
            className="nav-overlay"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
        )}

        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={isActive(item.href) ? 'active' : ''}
              onClick={(e) => handleNavClick(e, item.href)}
            >
              {item.label}
            </a>
          ))}
          <a
            href="/admissions"
            className="btn btn-gold btn-sm nav-cta"
            onClick={(e) => handleNavClick(e, '/admissions')}
          >
            Apply Now
          </a>
        </div>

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
