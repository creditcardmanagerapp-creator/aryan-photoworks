'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { reviews } from '@/data/content';
import Split from './Split';

const DUR = 8000;

export default function Reviews() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setI((v) => (v + 1) % reviews.length), DUR);
    return () => clearTimeout(t);
  }, [paused, i]);
  const r = reviews[i];
  const step = (d: number) => setI((v) => (v + d + reviews.length) % reviews.length);

  return (
    <section id="reviews" className="section" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="relative overflow-hidden max-w-6xl mx-auto bg-paper px-5 py-16 sm:px-20 sm:py-24 outline outline-1 outline-gold/40 outline-offset-[-14px]">
      {/* large faint numeral */}
      <div aria-hidden className="pointer-events-none select-none absolute -right-4 top-6 font-serif italic text-[14rem] sm:text-[22rem] leading-none text-ink/[0.04]">{String(i + 1).padStart(2, '0')}</div>

      <div className="relative text-center max-w-4xl mx-auto">
        <p className="label text-gold mb-6" data-reveal>Kind words</p>
        <Split as="h2" className="h2 mb-14 sm:mb-20" text="What our couples say" />

        <div className="text-gold text-xl tracking-[0.5em] mb-8" aria-label="5 out of 5 stars" data-reveal>★★★★★</div>

        <div className="min-h-[300px] sm:min-h-[260px] flex items-start justify-center">
          <AnimatePresence mode="wait">
            <motion.figure key={i} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }} transition={{ duration: 0.8, ease: [0.19, 1, 0.22, 1] }}>
              <blockquote className="font-serif italic text-[1.35rem] sm:text-[2rem] lg:text-[2.3rem] leading-[1.45] text-ink">
                <span className="text-gold not-italic">“</span>{r.text}<span className="text-gold not-italic">”</span>
              </blockquote>
              <figcaption className="mt-10 flex flex-col items-center gap-2">
                <span className="h-px w-10 bg-gold" />
                <span className="font-serif text-xl">{r.name}</span>
                <span className="label !text-[10px] text-ink/55">{r.place}</span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>

        {/* controls: arrows + progress segments */}
        <div className="mt-12 sm:mt-16 flex items-center justify-center gap-5 sm:gap-8">
          <button aria-label="Previous review" onClick={() => step(-1)} className="w-11 h-11 border border-ink/25 hover:bg-ink hover:text-cream hover:border-ink transition-colors duration-500">←</button>
          <div className="flex gap-2 sm:gap-3">
            {reviews.map((_, k) => (
              <button key={k} aria-label={`Review ${k + 1}`} onClick={() => setI(k)} className="py-4">
                <span className="relative block h-px w-8 sm:w-12 bg-ink/20 overflow-hidden">
                  {k < i && <span className="absolute inset-0 bg-gold" />}
                  {k === i && <motion.span key={`${i}-${paused}`} className="absolute inset-y-0 left-0 bg-gold" initial={{ width: paused ? '100%' : '0%' }} animate={{ width: '100%' }} transition={{ duration: paused ? 0 : DUR / 1000, ease: 'linear' }} />}
                </span>
              </button>
            ))}
          </div>
          <button aria-label="Next review" onClick={() => step(1)} className="w-11 h-11 border border-ink/25 hover:bg-ink hover:text-cream hover:border-ink transition-colors duration-500">→</button>
        </div>
      </div>
      </div>
    </section>
  );
}
