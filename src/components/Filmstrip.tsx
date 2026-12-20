'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { byCat, spread, pos, driveData } from '@/data/images';

const own = (c: Parameters<typeof byCat>[0]) => byCat(c).filter((i) => i.story !== 'drive' && i.h > i.w);
const auto = [...spread(own('wedding'), 6), ...spread(own('mehndi-haldi'), 5), ...spread(own('prewed'), 3)]
  .sort((a, b) => a.orig.localeCompare(b.orig)).sort((a, b) => ((a.orig.length * 7 + a.orig.charCodeAt(a.orig.length - 1)) % 5) - ((b.orig.length * 7 + b.orig.charCodeAt(b.orig.length - 1)) % 5));
const extra = (driveData.frames as any[]).map((d) => ({ ...d, cat: 'wedding' as const, story: 'drive' }));
// photos in the Drive "4 Selected Frames" folder ARE the strip (A-Z); with an empty folder the site picks its own
const frames = extra.length ? extra : auto;

// Desktop: the section pins and your scroll glides the photos sideways. Each photo eases to the centre, grows,
// and its neighbours soften; scrolling gently snaps so one photo always rests in view. Mobile: native swipe carousel.
export default function Filmstrip() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const st = useRef<ScrollTrigger | null>(null);
  const centers = useRef<number[]>([]);
  const [idx, setIdx] = useState(0);
  const mobile = useRef<boolean>(false);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const t = track.current!;
      const items = gsap.utils.toArray<HTMLElement>('.fs-item', t);
      const imgs = items.map((el) => el.querySelector('img') as HTMLElement);
      gsap.set(t, { overflowX: 'visible', width: 'max-content', minWidth: '100%', scrollSnapType: 'none' });
      const setX = gsap.quickSetter(t, 'x', 'px');
      let maxX = 1;

      const measure = () => {
        const vw = innerWidth, first = items[0].offsetWidth, last = items[items.length - 1].offsetWidth;
        t.style.paddingLeft = `${(vw - first) / 2}px`; t.style.paddingRight = `${(vw - last) / 2}px`;
        maxX = Math.max(1, t.scrollWidth - vw);
        centers.current = items.map((el) => (el.offsetLeft + el.offsetWidth / 2 - vw / 2) / maxX);
      };
      measure();

      // soft reveal of the strip as it arrives
      gsap.set(items, { clipPath: 'inset(0 0 100% 0)' });
      gsap.to(items, { clipPath: 'inset(0 0 0% 0)', duration: 1.6, ease: 'expo.inOut', stagger: 0.07,
        scrollTrigger: { trigger: root.current, start: 'top 70%', once: true } });

      let cur = -1;
      const apply = (p: number) => {
        const x = -p * maxX; setX(x);
        const mid = innerWidth / 2;
        items.forEach((el, i) => {
          const c = el.offsetLeft + x + el.offsetWidth / 2;               // item centre in viewport
          const d = Math.min(1, Math.abs(c - mid) / (innerWidth * 0.5));  // 0 centre → 1 far
          const s = 1 - d * 0.16;
          gsap.set(el, { scale: s, opacity: 1 - d * 0.62, transformOrigin: '50% 50%' });
          gsap.set(imgs[i], { xPercent: ((c - mid) / innerWidth) * -9 });
        });
        let best = 0, bd = 9; centers.current.forEach((cp, i) => { const m = Math.abs(cp - p); if (m < bd) { bd = m; best = i; } });
        if (best !== cur) { cur = best; setIdx(best); }
        const bar = root.current?.querySelector<HTMLElement>('.fs-bar'); if (bar) bar.style.transform = `scaleX(${p})`;
      };

      const trigger = ScrollTrigger.create({
        trigger: root.current, start: 'top top', end: () => `+=${items.length * innerHeight * 0.55}`, pin: true, scrub: 1.1, anticipatePin: 1, invalidateOnRefresh: true,
        onRefreshInit: measure, onUpdate: (self) => apply(self.progress),
        snap: { snapTo: (v: number) => gsap.utils.snap(centers.current.map((c) => gsap.utils.clamp(0, 1, c)), v), duration: { min: 0.45, max: 1 }, delay: 0.12, ease: 'power3.inOut' },
      });
      st.current = trigger; apply(0);
      const onResize = () => { measure(); apply(trigger.progress); };
      addEventListener('resize', onResize);
      return () => { removeEventListener('resize', onResize); t.style.paddingLeft = ''; t.style.paddingRight = ''; gsap.set(t, { clearProps: 'overflowX,width,minWidth,scrollSnapType,x' }); gsap.set(items, { clearProps: 'all' }); gsap.set(imgs, { clearProps: 'all' }); st.current = null; };
    });
    mm.add('(max-width: 767px), (prefers-reduced-motion: reduce)', () => {
      mobile.current = true;
      const t = track.current!; const items = Array.from(t.querySelectorAll<HTMLElement>('.fs-item'));
      const sync = () => {
        const c = t.scrollLeft + t.clientWidth / 2; let best = 0, d = 1e9;
        items.forEach((el, i) => { const m = Math.abs(el.offsetLeft + el.offsetWidth / 2 - c); if (m < d) { d = m; best = i; } });
        setIdx(best);
        const bar = root.current?.querySelector<HTMLElement>('.fs-bar'); if (bar) bar.style.transform = `scaleX(${t.scrollLeft / Math.max(1, t.scrollWidth - t.clientWidth)})`;
      };
      t.addEventListener('scroll', sync, { passive: true }); sync();
      return () => { mobile.current = false; t.removeEventListener('scroll', sync); };
    });
    return () => mm.revert();
  }, []);

  const go = (d: number) => {
    const n = Math.max(0, Math.min(frames.length - 1, idx + d));
    const s = st.current;
    if (s) { // pinned desktop: scroll the page to that photo's progress
      const y = s.start + gsap.utils.clamp(0, 1, centers.current[n]) * (s.end - s.start);
      const l = (window as any).__lenis; l ? l.scrollTo(y, { duration: 1.4 }) : window.scrollTo({ top: y, behavior: 'smooth' });
    } else {
      const t = track.current!; const el = t.querySelectorAll<HTMLElement>('.fs-item')[n];
      t.scrollTo({ left: el.offsetLeft - (t.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' });
    }
  };

  return (
    <section ref={root} className="relative md:h-[100svh] md:flex md:flex-col md:justify-center overflow-clip py-20 md:py-0">
      <div className="pad flex items-end justify-between gap-6 mb-8 md:mb-[4vh]">
        <div>
          <p className="label text-gold mb-4" data-reveal>Selected frames</p>
          <h2 className="font-serif text-[1.8rem] sm:text-4xl lg:text-5xl leading-tight" data-reveal>A few moments we love</h2>
        </div>
        <div className="hidden sm:flex items-center gap-5" data-reveal>
          <span className="label !text-[10px] tabular-nums text-ink/60">{String(idx + 1).padStart(2, '0')} / {String(frames.length).padStart(2, '0')}</span>
          <button aria-label="Previous photo" onClick={() => go(-1)} className="w-11 h-11 border border-ink/25 hover:bg-ink hover:text-cream hover:border-ink transition-colors duration-500">←</button>
          <button aria-label="Next photo" onClick={() => go(1)} className="w-11 h-11 border border-ink/25 hover:bg-ink hover:text-cream hover:border-ink transition-colors duration-500">→</button>
        </div>
      </div>

      <div ref={track} className="hide-scroll flex gap-4 sm:gap-8 overflow-x-auto snap-x snap-mandatory px-5 md:px-0 select-none will-change-transform items-center relative">
        <span aria-hidden className="fs-word hidden md:block pointer-events-none absolute left-[5vw] top-1/2 -translate-y-1/2 font-serif italic text-gold/80 leading-none text-[5.6vw] whitespace-nowrap">Bellissimo</span>
        {frames.map((im, i) => (
          <div key={im.src} className="fs-item snap-center shrink-0 bg-paper overflow-hidden h-[60svh] md:h-[56svh] max-h-[680px]" style={{ aspectRatio: `${im.w} / ${im.h}` }}>
            <img src={im.src} width={im.w} height={im.h} style={{ objectPosition: pos(im) }} alt={`Featured photograph ${i + 1}`} loading={i < 3 ? 'eager' : 'lazy'} draggable={false}
              className="block h-full w-full md:w-[118%] md:max-w-none md:-ml-[9%] object-cover" />
          </div>
        ))}
        <div className="shrink-0 w-2 md:hidden" />
      </div>

      <div className="pad mt-8 md:mt-[4vh] flex items-center gap-6">
        <div className="flex-1 h-px bg-ink/15"><div className="fs-bar h-px bg-gold origin-left" style={{ transform: 'scaleX(0)' }} /></div>
        <span className="label !text-[10px] text-ink/50 sm:hidden tabular-nums">{String(idx + 1).padStart(2, '0')} / {String(frames.length).padStart(2, '0')}</span>
        <span className="label !text-[10px] text-ink/50 hidden sm:block">Keep scrolling</span>
      </div>
    </section>
  );
}
