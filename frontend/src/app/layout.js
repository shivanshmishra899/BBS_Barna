import { Inter, Outfit } from 'next/font/google';
import './globals.css';
import TopBar from '@/components/TopBar';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-heading',
  display: 'swap',
});

export const metadata = {
  title: {
    default: 'B.B.S. Public Inter College | CBSE School in Pratapgarh, U.P.',
    template: '%s | B.B.S. Public Inter College',
  },
  description: 'B.B.S. Public Inter College, Barna - A CBSE affiliated school in Pratapgarh, Uttar Pradesh offering quality education from Nursery to Class 12 in Science, Commerce, and Arts streams. Affiliation No. 2133412.',
  keywords: ['BBS Public Inter College', 'CBSE school Pratapgarh', 'school Barna', 'Bihariya school', 'Kunda school', 'best school Pratapgarh UP'],
  openGraph: {
    title: 'B.B.S. Public Inter College | CBSE School in Pratapgarh',
    description: 'CBSE affiliated school offering quality education in Science, Commerce, and Arts streams.',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <body suppressHydrationWarning>
        <TopBar />
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
