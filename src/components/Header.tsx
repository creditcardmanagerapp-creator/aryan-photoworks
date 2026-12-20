'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { find, pos } from '@/data/images';
import { contact } from '@/data/content';

const links = [
  ['Work', 'work', 'ary-0620'], ['About', 'about', 'ary-0221'], ['Story', 'story', 'ary-5974'],
  ['Portfolio', 'portfolio', 'dsc-2016'], ['Reviews', 'reviews', 'ary-0673'], ['FAQ', 'faq', 'ary-6520'], ['Contact', 'contact', 'ary-0235'],
] as const;
const previews = links.map(([, , n]) => find(n));

export function goTo(id: string) {
  const el = document.getElementById(id); if (!el) return false;
  const l = (window as any).__lenis;
  l ? l.scrollTo(el, { duration: 1.8 }) : el.scrollIntoView({ behavior: 'smooth' });
  return true;
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [hover, setHover] = useState(0);
  const menu = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const path = usePathname();
  const last = useRef(0);
  const light = path.startsWith('/portfolio/') && !solid && !open;

  useEffect(() => {
    const on = () => {
      const y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
      setSolid(y > 80); setHidden(y > last.current && y > 300); last.current = y;
      if (bar.current) bar.current.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    };
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [path]);

  useEffect(() => { setOpen(false); }, [path]);

  useEffect(() => {
    const l = (window as any).__lenis; const m = menu.current; if (!m) return;
    if (open) {
      l?.stop(); document.documentElement.style.overflow = 'hidden';
      gsap.set(m, { visibility: 'visible' });
      gsap.fromTo(m, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.1, ease: 'expo.inOut' });
      gsap.fromTo('.m-link', { yPercent: 110 }, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.06, delay: 0.45 });
      gsap.fromTo('.m-fade', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1, delay: 0.9, stagger: 0.1 });
    } else {
      l?.start(); document.documentElement.style.overflow = '';
      gsap.to(m, { clipPath: 'inset(0 0 100% 0)', duration: 0.8, ease: 'expo.inOut', onComplete: () => { gsap.set(m, { visibility: 'hidden' }); } });
    }
  }, [open]);

  const click = (e: React.MouseEvent, id: string) => {
    setOpen(false);
    if (path === '/') { e.preventDefault(); setTimeout(() => goTo(id), open ? 700 : 0); }
  };

  return (
    <>
      <header className={`fixed top-0 inset-x-0 z-[86] transition-[transform,background-color,color] duration-700 ${hidden && !open ? '-translate-y-full' : ''} ${solid && !open ? 'bg-cream/90 backdrop-blur-md' : ''} ${light ? 'text-cream' : 'text-ink'}`}>
        <div className="flex items-center justify-between pad h-[76px] lg:h-[88px]">
          <Link href="/" className="label !text-[12px] sm:!text-[13px] !tracking-[0.34em] font-normal">Aryan Photoworks</Link>
          <div className="flex items-center gap-8">
            <Link href="/#contact" onClick={(e) => click(e, 'contact')} className="hidden md:inline-flex label link-u">Enquire</Link>
            <button aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)} className="relative w-12 h-12 -mr-3 flex flex-col items-end justify-center gap-[7px] pr-3 group">
              <span className={`block h-px bg-current transition-all duration-500 ${open ? 'w-7 translate-y-[4px] rotate-45' : 'w-8 group-hover:w-6'}`} />
              <span className={`block h-px bg-current transition-all duration-500 ${open ? 'w-7 -translate-y-[4px] -rotate-45' : 'w-6 group-hover:w-8'}`} />
            </button>
          </div>
        </div>
        <div ref={bar} className="absolute bottom-0 left-0 right-0 h-px bg-gold origin-left" style={{ transform: 'scaleX(0)' }} />
      </header>

      <div ref={menu} className="fixed inset-0 z-[85] bg-cream text-ink flex" style={{ visibility: 'hidden', clipPath: 'inset(0 0 100% 0)' }}>
        <div className="flex-1 flex flex-col justify-center pad pt-24 pb-10">
          <nav className="flex flex-col">
            {links.map(([t, id], i) => (
              <div key={id} className="overflow-hidden border-b hair first:border-t">
                <Link href={`/#${id}`} onClick={(e) => click(e, id)} onMouseEnter={() => setHover(i)}
                  className="m-link flex items-baseline gap-5 py-[0.55rem] sm:py-3 font-serif text-[2.4rem] sm:text-6xl lg:text-7xl leading-none hover:italic hover:text-gold transition-colors duration-500">
                  <span className="label !text-[10px] text-ink/40 w-6">0{i + 1}</span>{t}
                </Link>
              </div>
            ))}
          </nav>
          <div className="m-fade mt-8 flex flex-wrap gap-x-10 gap-y-2 label !tracking-[0.2em] text-ink/60">
            <a href={`tel:${contact.phone}`} className="link-u">{contact.phoneLabel}</a>
            <a href={contact.insta} target="_blank" rel="noopener noreferrer" className="link-u">{contact.instaHandle}</a>
          </div>
        </div>
        <div className="hidden lg:block w-[34vw] relative m-fade">
          {previews.map((p, i) => (
            <img key={i} src={p.thumb} alt="" style={{ objectPosition: pos(p) }} className={`absolute inset-0 w-full h-full object-cover transition-all duration-[900ms] ease-out ${hover === i ? 'opacity-100 scale-100' : 'opacity-0 scale-110'}`} />
          ))}
        </div>
      </div>
    </>
  );
}
