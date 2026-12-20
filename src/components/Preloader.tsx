'use client';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';

export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const path = usePathname();
  useLayoutEffect(() => {
    const first = path === '/' && !sessionStorage.getItem('apw-seen');
    document.documentElement.dataset.first = first ? '1' : '0';
    if (!first && root.current) root.current.style.display = 'none';
  }, []); // eslint-disable-line
  useEffect(() => {
    if (document.documentElement.dataset.first !== '1' || !root.current) return;
    sessionStorage.setItem('apw-seen', '1');
    const html = document.documentElement; html.style.overflow = 'hidden';
    const o = { v: 0 };
    const tl = gsap.timeline({ onComplete: () => { html.style.overflow = ''; root.current && (root.current.style.display = 'none'); } });
    tl.from('.pl-w', { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.12 })
      .to(o, { v: 100, duration: 1.6, ease: 'power2.inOut', onUpdate: () => { if (num.current) num.current.textContent = String(Math.round(o.v)).padStart(3, '0'); } }, 0.2)
      .to('.pl-c', { opacity: 0, duration: 0.5 }, '+=0.2')
      .to('.pl-top', { yPercent: -100, duration: 1.2, ease: 'expo.inOut' }, '>-0.1')
      .to('.pl-bot', { yPercent: 100, duration: 1.2, ease: 'expo.inOut' }, '<');
    return () => { tl.kill(); html.style.overflow = ''; };
  }, []);
  return (
    <div ref={root} className="fixed inset-0 z-[90]" aria-hidden>
      <div className="pl-top absolute inset-x-0 top-0 h-1/2 bg-cocoa" />
      <div className="pl-bot absolute inset-x-0 bottom-0 h-1/2 bg-cocoa" />
      <div className="pl-c absolute inset-0 flex flex-col items-center justify-center text-cream px-4 text-center">
        <div className="font-serif text-[2.1rem] sm:text-5xl leading-none">
          <span className="inline-block overflow-hidden pb-2"><span className="pl-w inline-block">Aryan</span></span>{' '}
          <span className="inline-block overflow-hidden pb-2"><span className="pl-w inline-block italic text-[#C9A97B]">Photoworks</span></span>
        </div>
        <span ref={num} className="label mt-10 text-cream/70 tabular-nums">000</span>
      </div>
    </div>
  );
}
