import Link from 'next/link';
import { contact } from '@/data/content';
export default function Footer() {
  return (
    <footer className="bg-cocoa text-cream pad pt-6 pb-8 border-t border-cream/15">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 py-8">
        <Link href="/" className="label !tracking-[0.34em] !text-[13px]">Aryan Photoworks</Link>
        <div className="flex flex-wrap gap-x-8 gap-y-3 label text-cream/70">
          <Link className="link-u" href="/#work">Work</Link>
          <Link className="link-u" href="/#portfolio">Portfolio</Link>
          <a className="link-u" href={`tel:${contact.phone}`}>{contact.phoneLabel}</a>
          <a className="link-u" href={`mailto:${contact.email}`}>Email</a>
          <a className="link-u" href={contact.insta} target="_blank" rel="noopener noreferrer">Instagram</a>
        </div>
      </div>
      <div className="flex flex-col sm:flex-row justify-between gap-2 pt-6 border-t border-cream/10 label !text-[10px] text-cream/50">
        <span>© {new Date().getFullYear()} Aryan Photoworks. All rights reserved.</span>
        <span className="font-serif italic normal-case !tracking-normal text-base text-[#C9A97B]">Avec amour</span>
      </div>
    </footer>
  );
}
