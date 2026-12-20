import type { Metadata, Viewport } from 'next';
import { Jost, Playfair_Display } from 'next/font/google';
import './globals.css';
import SmoothScroll from '@/components/SmoothScroll';
import Animations from '@/components/Animations';
import Preloader from '@/components/Preloader';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Cursor from '@/components/Cursor';

const serif = Playfair_Display({ subsets: ['latin'], weight: ['400', '500', '600'], style: ['normal', 'italic'], variable: '--font-serif' });
const sans = Jost({ subsets: ['latin'], weight: ['300', '400', '500'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'Aryan Photoworks — Wedding Photographers & Filmmakers',
  description: 'Aryan Photoworks — honest, heartfelt pre-wedding, mehndi & haldi and wedding photography and films. Photographers for weddings worldwide.',
};
export const viewport: Viewport = { themeColor: '#F3EEE8', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <noscript><style>{`[data-split] .wi,[data-reveal],.pre-hide{opacity:1!important}[data-img]{clip-path:none!important}`}</style></noscript>
        <SmoothScroll />
        <Preloader />
        <Header />
        <main>{children}</main>
        <Footer />
        <Cursor />
        <Animations />
        <div className="grain" aria-hidden />
      </body>
    </html>
  );
}
