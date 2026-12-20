'use client';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { faqs } from '@/data/content';
import Split from './Split';

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="section bg-paper">
      <div className="grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5">
          <p className="label text-gold mb-6" data-reveal>FAQ</p>
          <Split as="h2" className="h2" text="Good to know" />
          <p className="font-serif italic text-2xl text-ink/60 mt-8 max-w-xs" data-reveal>Anything else? We are always one call away.</p>
        </div>
        <div className="lg:col-span-7">
          {faqs.map((f, i) => (
            <div key={i} className="border-t hair last:border-b" data-reveal>
              <button aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} className="w-full flex items-center justify-between gap-6 py-6 sm:py-7 text-left min-h-[64px]">
                <span className="font-serif text-xl sm:text-[1.7rem] leading-snug">{f.q}</span>
                <span className={`shrink-0 text-3xl font-light text-gold transition-transform duration-500 ${open === i ? 'rotate-45' : ''}`}>+</span>
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.7, ease: [0.19, 1, 0.22, 1] }} className="overflow-hidden">
                    <p className="pb-8 pr-10 text-[17px] leading-[1.85] text-ink/70 max-w-2xl">{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
