'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { byCat } from '@/data/images';
import Lightbox from './Lightbox';
import { cats, CatId } from './Collections';

export default function CollectionOverlay({ open, onClose, onSwitch }: { open: CatId | null; onClose: () => void; onSwitch: (c: CatId) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState<CatId>('prewed');
  const [lb, setLb] = useState<number | null>(null);
  const [vis, setVis] = useState(false);
  const wasOpen = useRef(false);
  const cat = cats.find((c) => c.id === shown)!;
  const items = byCat(shown);

  const animateIn = () => {
    const els = root.current!.querySelectorAll('.o-item');
    gsap.fromTo(els, { x: (i) => (i % 2 ? 1 : -1) * 220, y: (i) => (i % 2 ? 80 : -80), opacity: 0, clipPath: 'inset(0 0 100% 0)' },
      { x: 0, y: 0, opacity: 1, clipPath: 'inset(0 0 0% 0)', duration: 1.3, ease: 'expo.out', stagger: { each: 0.07, from: 'start' }, clearProps: 'transform,clipPath' });
    gsap.fromTo('.o-title .wi', { yPercent: 115 }, { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.08 });
    if (strip.current) strip.current.scrollLeft = 0;
  };

  // open / close
  useLayoutEffect(() => {
    const el = root.current; if (!el) return;
    const l = (window as any).__lenis;
    if (open && !wasOpen.current) {
      wasOpen.current = true; setShown(open); setVis(true);
      l?.stop(); document.documentElement.style.overflow = 'hidden';
      gsap.set(el, { visibility: 'visible' });
      gsap.fromTo(el, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.2, ease: 'expo.inOut', onComplete: () => {} });
      gsap.delayedCall(0.55, animateIn);
    } else if (!open && wasOpen.current) {
      wasOpen.current = false; l?.start(); document.documentElement.style.overflow = '';
      gsap.to(el, { clipPath: 'inset(100% 0 0 0)', duration: 0.9, ease: 'expo.inOut', onComplete: () => { gsap.set(el, { visibility: 'hidden' }); setVis(false); } });
    }
  }, [open]); // eslint-disable-line

  // switch category from inside
  const swap = (id: CatId) => {
    if (id === shown) return;
    const els = root.current!.querySelectorAll('.o-item');
    onSwitch(id);
    gsap.to(els, { opacity: 0, y: (i) => (i % 2 ? 60 : -60), duration: 0.5, ease: 'power3.in', stagger: { each: 0.012, from: 'start' }, onComplete: () => setShown(id) });
  };
  const first = useRef(true);
  useLayoutEffect(() => { if (first.current) { first.current = false; return; } if (wasOpen.current) animateIn(); }, [shown]); // eslint-disable-line

  // wheel -> horizontal, drag to scroll, progress bar
  useEffect(() => {
    const s = strip.current; if (!s || !vis) return;
    const wheel = (e: WheelEvent) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); s.scrollLeft += e.deltaY * 1.2; } };
    const prog = () => { const p = s.scrollLeft / Math.max(1, s.scrollWidth - s.clientWidth); gsap.set('.o-prog', { scaleX: p }); };
    let down = false, sx = 0, sl = 0, moved = false;
    const pd = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = s.scrollLeft; };
    const pm = (e: PointerEvent) => { if (!down) return; const d = e.clientX - sx; if (Math.abs(d) > 4) moved = true; s.scrollLeft = sl - d; };
    const pu = () => { down = false; };
    const clickCap = (e: MouseEvent) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } };
    s.addEventListener('wheel', wheel, { passive: false }); s.addEventListener('scroll', prog);
    s.addEventListener('pointerdown', pd); window.addEventListener('pointermove', pm); window.addEventListener('pointerup', pu); s.addEventListener('click', clickCap, true);
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && lb === null) onClose(); };
    window.addEventListener('keydown', key);
    return () => { s.removeEventListener('wheel', wheel); s.removeEventListener('scroll', prog); s.removeEventListener('pointerdown', pd); window.removeEventListener('pointermove', pm); window.removeEventListener('pointerup', pu); s.removeEventListener('click', clickCap, true); window.removeEventListener('keydown', key); };
  }, [vis, shown, lb]); // eslint-disable-line

  return (
    <>
      <div ref={root} className="fixed inset-0 z-[87] bg-cream text-ink flex flex-col" style={{ visibility: 'hidden', clipPath: 'inset(100% 0 0 0)' }} role="dialog" aria-modal="true" aria-label={`${cat.title} gallery`}>
        <div className="flex items-center justify-between pad h-[76px] lg:h-[88px] shrink-0">
          <span className="label !tracking-[0.34em] !text-[12px]">Aryan Photoworks</span>
          <button onClick={onClose} className="label link-u min-h-[44px]" data-cursor="Close">Close ✕</button>
        </div>

        <div className="pad pt-2 sm:pt-6 shrink-0">
          <div className="flex flex-wrap gap-x-8 gap-y-2 mb-4 sm:mb-6">
            {cats.map((c, i) => (
              <button key={c.id} onClick={() => swap(c.id)} className={`label min-h-[44px] transition-opacity ${c.id === shown ? 'text-gold' : 'opacity-50 hover:opacity-100'}`}>0{i + 1} {c.title}</button>
            ))}
          </div>
          <h3 className="o-title font-serif text-[2rem] sm:text-5xl lg:text-[3.8rem] leading-[1.05] overflow-hidden pb-2">
            {cat.title.split(' ').map((w, i) => <span key={i} className="inline-block overflow-hidden align-bottom"><span className="wi inline-block">{w}&nbsp;</span></span>)}
          </h3>
          <div className="mt-3 flex items-center justify-between gap-6">
            <p className="text-ink/65 max-w-md text-[15px]">{cat.blurb}</p>
            <span className="label shrink-0 hidden sm:block">{items.length} photographs &nbsp;·&nbsp; drag or scroll →</span>
          </div>
        </div>

        <div ref={strip} className="hide-scroll flex-1 min-h-0 overflow-x-auto overflow-y-hidden flex items-center gap-3 sm:gap-4 px-5 sm:px-8 lg:px-14 select-none touch-pan-x">
          {items.map((im, i) => (
            <button key={im.src} onClick={() => setLb(i)} aria-label={`Open photo ${i + 1}`} data-cursor="View" className="o-item shrink-0 h-[min(48vh,100%)] sm:h-[min(52vh,100%)] bg-paper overflow-hidden group">
              <img src={im.thumb} width={im.w} height={im.h} alt={`${cat.title} photograph ${i + 1}`} loading="lazy" draggable={false} className="h-full w-auto max-w-none object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-105" />
            </button>
          ))}
          <div className="shrink-0 w-10 sm:w-24" />
        </div>
        <div className="shrink-0 pad pb-6 pt-3"><div className="h-px bg-ink/15"><div className="o-prog h-px bg-gold origin-left" style={{ transform: 'scaleX(0)' }} /></div></div>
      </div>
      <Lightbox items={items} index={lb} onClose={() => setLb(null)} onIndex={setLb} />
    </>
  );
}
