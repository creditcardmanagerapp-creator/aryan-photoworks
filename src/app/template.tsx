'use client';
import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';

let first = true;

// Cocoa curtain that wipes up whenever a new route mounts (not on the very first load).
export default function Template({ children }: { children: React.ReactNode }) {
  const cur = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (first) { first = false; return; }
    const l = (window as any).__lenis; l ? l.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0);
    const el = cur.current; if (!el) return;
    gsap.set(el, { visibility: 'visible', yPercent: 0 });
    gsap.to(el, { yPercent: -100, duration: 1.1, ease: 'expo.inOut', delay: 0.1, onComplete: () => { gsap.set(el, { visibility: 'hidden' }); } });
  }, []);
  return (
    <>
      <div ref={cur} className="fixed inset-0 z-[88] bg-cocoa pointer-events-none" style={{ visibility: 'hidden' }} aria-hidden />
      {children}
    </>
  );
}
