'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { byCat, spread, pos } from '@/data/images';
import Split from './Split';
import CollectionOverlay from './CollectionOverlay';

export const cats = [
  { id: 'prewed', title: 'Pre-wedding', blurb: 'Quiet walks, stolen glances and the lightness of almost-married.' },
  { id: 'mehndi-haldi', title: 'Mehndi & Haldi', blurb: 'Henna, marigolds, music and laughter. Colour and chaos in the best way.' },
  { id: 'wedding', title: 'Wedding', blurb: 'The vows, the tears, the dancing. Every moment of the big day, felt.' },
] as const;
export type CatId = (typeof cats)[number]['id'];

export default function Collections() {
  const [hover, setHover] = useState<number | null>(null);
  const [frame, setFrame] = useState(0);
  const [open, setOpen] = useState<CatId | null>(null);
  const pv = useRef<HTMLDivElement>(null);
  const timer = useRef<any>(null);
  const sets = cats.map((c) => spread(byCat(c.id), 4));

  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches || !pv.current) return;
    const x = gsap.quickTo(pv.current, 'x', { duration: 0.7, ease: 'power3' }), y = gsap.quickTo(pv.current, 'y', { duration: 0.7, ease: 'power3' });
    const mv = (e: MouseEvent) => { x(e.clientX + 120); y(e.clientY - 180); };
    window.addEventListener('mousemove', mv);
    return () => window.removeEventListener('mousemove', mv);
  }, []);
  useEffect(() => {
    if (!pv.current) return;
    gsap.to(pv.current, { clipPath: hover === null ? 'inset(0 0 100% 0)' : 'inset(0 0 0% 0)', duration: 0.7, ease: 'expo.out', overwrite: 'auto' });
    clearInterval(timer.current); setFrame(0);
    if (hover !== null) timer.current = setInterval(() => setFrame((f) => (f + 1) % 4), 650);
    return () => clearInterval(timer.current);
  }, [hover]);

  return (
    <section id="work" className="section">
      <div className="grid lg:grid-cols-12 gap-8 mb-14 lg:mb-24 items-end">
        <div className="lg:col-span-8">
          <p className="label text-gold mb-6" data-reveal>Our work</p>
          <Split as="h2" className="h2" text="Three chapters of every love story" />
        </div>
        <p className="lg:col-span-4 text-ink/70 leading-relaxed max-w-sm" data-reveal>Choose a chapter and step inside. Every gallery is a full collection from real celebrations.</p>
      </div>

      <div className="border-t hair" onMouseLeave={() => setHover(null)}>
        {cats.map((c, i) => (
          <button key={c.id} onClick={() => setOpen(c.id)} onMouseEnter={() => setHover(i)} data-cursor="Open" data-reveal
            className="group w-full text-left border-b hair py-6 sm:py-8 grid grid-cols-[2rem_1fr_auto] sm:grid-cols-[3.5rem_1fr_auto] items-center gap-x-3 sm:gap-x-6">
            <span className="label text-gold !text-[10px]">0{i + 1}</span>
            <span className={`block transition-all duration-700 ease-out group-hover:translate-x-2 ${hover !== null && hover !== i ? 'opacity-30' : ''}`}>
              <span className="block font-serif text-[1.55rem] sm:text-3xl lg:text-[2.35rem] leading-tight tracking-wide">{c.title}</span>
              <span className="hidden sm:block mt-2 text-[13px] text-ink/55 tracking-wide max-w-md">{c.blurb}</span>
            </span>
            <span className="flex items-center gap-4 sm:gap-6">
              <span className="hidden md:flex items-center gap-2">
                {sets[i].slice(0, 3).map((im) => (
                  <img key={im.src} src={im.thumb} alt="" loading="lazy" style={{ objectPosition: pos(im) }} className="w-11 h-14 lg:w-14 lg:h-[4.5rem] object-cover opacity-90 transition-all duration-700 group-hover:opacity-100 group-hover:-translate-y-1" />
                ))}
              </span>
              <span className="label !text-[10px] text-ink/50 whitespace-nowrap">{byCat(c.id).length} photos</span>
              <span className="text-xl text-gold transition-transform duration-500 group-hover:translate-x-1" aria-hidden>→</span>
            </span>
          </button>
        ))}
      </div>

      {/* cursor-following preview (desktop) */}
      <div ref={pv} className="hidden lg:block fixed top-0 left-0 z-[60] pointer-events-none w-[250px] h-[330px] overflow-hidden bg-paper" style={{ clipPath: 'inset(0 0 100% 0)' }} aria-hidden>
        {cats.map((c, ci) => sets[ci].map((im, k) => (
          <img key={im.src} src={im.thumb} alt="" style={{ objectPosition: pos(im) }} className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${hover === ci && frame === k ? 'opacity-100' : 'opacity-0'}`} />
        )))}
      </div>

      <CollectionOverlay open={open} onClose={() => setOpen(null)} onSwitch={setOpen} />
    </section>
  );
}
