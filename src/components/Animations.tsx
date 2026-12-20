'use client';
import { useLayoutEffect } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Global scroll-driven reveals:
// [data-split] word masks · [data-reveal] fade-up · [data-img] clip wipe · [data-pimg] inner parallax · [data-count] count-up
export default function Animations() {
  const path = usePathname();
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      const q = (s: string) => gsap.utils.toArray<HTMLElement>(s);
      if (reduce) { q('[data-count]').forEach((el) => (el.textContent = el.dataset.count!)); return; }

      q('[data-split]').forEach((el) => {
        if (el.dataset.split === 'eager') return; // animated by its own component
        const w = el.querySelectorAll('.wi'); gsap.set(w, { yPercent: 115, opacity: 1 });
        ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => gsap.to(w, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.04 }) });
      });
      q('[data-reveal]').forEach((el) => {
        gsap.set(el, { y: 40, opacity: 0 });
        ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => gsap.to(el, { y: 0, opacity: 1, duration: 1.3, ease: 'expo.out', delay: Number(el.dataset.delay || 0) }) });
      });
      q('[data-img]').forEach((el) => {
        const img = el.querySelector('img'); if (img) gsap.set(img, { scale: 1.25 });
        ScrollTrigger.create({ trigger: el, start: 'top 94%', once: true, onEnter: () => {
          gsap.to(el, { clipPath: 'inset(0 0 0% 0)', duration: 1.4, ease: 'expo.inOut' });
          if (img) gsap.to(img, { scale: 1, duration: 1.9, ease: 'expo.out' });
        } });
      });
      if (matchMedia('(min-width: 768px)').matches) {
        q('[data-pimg]').forEach((el) => gsap.fromTo(el, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
      }
      q('[data-count]').forEach((el) => {
        const end = Number(el.dataset.count); const o = { v: 0 };
        ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () =>
          gsap.to(o, { v: end, duration: 2.4, ease: 'power3.out', onUpdate: () => { el.textContent = String(Math.round(o.v)); } }) });
      });
    });
    const t = setTimeout(() => ScrollTrigger.refresh(), 800);
    return () => { clearTimeout(t); ctx.revert(); };
  }, [path]);
  return null;
}
