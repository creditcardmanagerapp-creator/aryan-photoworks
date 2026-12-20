'use client';
import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Img } from '@/data/images';

export default function Lightbox({ items, index, onClose, onIndex }: { items: Img[]; index: number | null; onClose: () => void; onIndex: (i: number) => void }) {
  const touch = useRef(0);
  const open = index !== null;
  const go = (d: number) => index !== null && onIndex((index + d + items.length) % items.length);
  useEffect(() => {
    if (!open) return;
    const l = (window as any).__lenis; l?.stop(); document.documentElement.style.overflow = 'hidden';
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
    window.addEventListener('keydown', k);
    return () => { window.removeEventListener('keydown', k); l?.start(); document.documentElement.style.overflow = ''; };
  }); // eslint-disable-line
  return (
    <AnimatePresence>
      {open && index !== null && (
        <motion.div className="fixed inset-0 z-[95] flex items-center justify-center" style={{ backgroundColor: 'rgba(248,244,238,.97)' }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}
          onClick={onClose} onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
          onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 50) go(d < 0 ? 1 : -1); }}>
          <AnimatePresence mode="wait">
            <motion.img key={items[index].src} src={items[index].src} alt="" onClick={(e) => e.stopPropagation()}
              className="max-h-[86vh] max-w-[92vw] object-contain shadow-2xl"
              initial={{ opacity: 0, scale: 0.94, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 1.03 }} transition={{ duration: 0.45, ease: [0.19, 1, 0.22, 1] }} />
          </AnimatePresence>
          <button aria-label="Close" onClick={onClose} className="absolute top-4 right-4 sm:top-6 sm:right-8 w-12 h-12 text-3xl font-light">×</button>
          <button aria-label="Previous" onClick={(e) => { e.stopPropagation(); go(-1); }} className="absolute left-2 sm:left-8 top-1/2 -translate-y-1/2 w-12 h-12 text-3xl">‹</button>
          <button aria-label="Next" onClick={(e) => { e.stopPropagation(); go(1); }} className="absolute right-2 sm:right-8 top-1/2 -translate-y-1/2 w-12 h-12 text-3xl">›</button>
          <div className="absolute bottom-5 inset-x-0 text-center label">{index + 1} / {items.length}</div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
