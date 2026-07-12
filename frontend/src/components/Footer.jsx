import Link from 'next/link';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="school-name">B.B.S. Public Inter College</div>
            <div className="school-tagline">Affiliated to CBSE, New Delhi</div>
            <p>
              Empowering young minds with quality education since establishment.
              We are committed to nurturing students who excel in academics,
              character, and life skills.
            </p>
          </div>

          <div>
            <h4>Quick Links</h4>
            <div className="footer-links">
              <Link href="/">Home</Link>
              <Link href="/about">About Us</Link>
              <Link href="/academics">Academics</Link>
              <Link href="/facilities">Facilities</Link>
              <Link href="/gallery">Gallery</Link>
              <Link href="/admissions">Admissions</Link>
              <Link href="/contact">Contact</Link>
            </div>
          </div>

          <div>
            <h4>Academics</h4>
            <div className="footer-links">
              <Link href="/academics">Science Stream</Link>
              <Link href="/academics">Commerce Stream</Link>
              <Link href="/academics">Arts Stream</Link>
              <Link href="/facilities">Science Lab</Link>
              <Link href="/facilities">Computer Lab</Link>
              <Link href="/gallery">Photo Gallery</Link>
            </div>
          </div>

          <div>
            <h4>Contact Us</h4>
            <div className="footer-contact-item">
              <span className="icon">Addr</span>
              <span>Barna, Post-Bihariya, Kunda,<br/>Pratapgarh, Uttar Pradesh - 230201</span>
            </div>
            <div className="footer-contact-item">
              <span className="icon">Ph</span>
              <span>+91 9876543210</span>
            </div>
            <div className="footer-contact-item">
              <span className="icon">Mail</span>
              <span>info@bbsbarna.com</span>
            </div>
            <div className="footer-contact-item">
              <span className="icon">Hrs</span>
              <span>Mon - Sat: 8:00 AM - 3:00 PM</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {currentYear} B.B.S. Public Inter College, Barna. All Rights Reserved.</p>
          <p>Affiliation No.: 2133412 | College Code: 71594</p>
        </div>
      </div>
    </footer>
  );
}
