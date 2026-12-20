'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';

// Small gold dot that grows into a labelled disc over [data-cursor] elements (desktop only).
export default function Cursor() {
  const el = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const x = gsap.quickTo(el.current, 'x', { duration: 0.35, ease: 'power3' }), y = gsap.quickTo(el.current, 'y', { duration: 0.35, ease: 'power3' });
    gsap.set(el.current, { xPercent: -50, yPercent: -50, opacity: 0 });
    const move = (e: MouseEvent) => { x(e.clientX); y(e.clientY); gsap.to(el.current, { opacity: 1, duration: 0.3, overwrite: 'auto' }); };
    const over = (e: MouseEvent) => {
      const t = (e.target as HTMLElement).closest('a,button,[data-cursor],input,textarea,select') as HTMLElement | null;
      const txt = t?.dataset.cursor;
      gsap.to(el.current, { width: txt ? 88 : t ? 34 : 10, height: txt ? 88 : t ? 34 : 10, backgroundColor: txt ? '#9C7A52' : t ? 'rgba(156,122,82,.25)' : '#9C7A52', duration: 0.45, ease: 'expo.out' });
      if (label.current) { label.current.textContent = txt || ''; gsap.to(label.current, { opacity: txt ? 1 : 0, duration: 0.25 }); }
    };
    window.addEventListener('mousemove', move); window.addEventListener('mouseover', over);
    return () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseover', over); };
  }, []);
  return (
    <div ref={el} aria-hidden className="hidden [@media(hover:hover)_and_(pointer:fine)]:flex pointer-events-none fixed top-0 left-0 z-[100] w-[10px] h-[10px] rounded-full bg-gold items-center justify-center">
      <span ref={label} className="label !text-[10px] text-cream opacity-0 whitespace-nowrap" />
    </div>
  );
}
