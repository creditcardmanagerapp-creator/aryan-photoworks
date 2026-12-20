'use client';
import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { goTo } from './Header';
import { driveData, pos } from '@/data/images';

// the three title-page photos come from the Drive folder  1 Fixed Images (replace) / Hero
const panels = (driveData.hero as any[]).slice(0, 3).map((d) => ({ src: d.src, pos: pos(d) }));

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const first = document.documentElement.dataset.first === '1';
    const ctx = gsap.context(() => {
      gsap.set('.hp', { clipPath: 'inset(100% 0 0 0)' });
      gsap.set('.hp img', { scale: 1.35 });
      gsap.set('.h-word', { yPercent: 115 });
      gsap.set('.h-fade', { opacity: 0, y: 18 });
      const tl = gsap.timeline({ delay: first ? 3.1 : 0.2, defaults: { ease: 'expo.out' } });
      tl.to('.hp', { clipPath: 'inset(0% 0 0 0)', duration: 1.7, ease: 'expo.inOut', stagger: 0.18 })
        .to('.hp img', { scale: 1, duration: 2.6, stagger: 0.18 }, 0.1)
        .to('.h-word', { yPercent: 0, duration: 1.5, stagger: 0.1 }, 1.1)
        .to('.h-fade', { opacity: 1, y: 0, duration: 1.2, stagger: 0.12 }, 1.4);
      if (matchMedia('(min-width: 768px)').matches) {
        const st = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true };
        gsap.to('.hp-0', { yPercent: -7, ease: 'none', scrollTrigger: st });
        gsap.to('.hp-1', { yPercent: 5, ease: 'none', scrollTrigger: st });
        gsap.to('.hp-2', { yPercent: -4, ease: 'none', scrollTrigger: st });
        gsap.to('.h-copy', { yPercent: 25, opacity: 0.2, ease: 'none', scrollTrigger: st });
      }
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="relative pt-[76px] lg:pt-[88px] pb-10 sm:pb-14">
      <div className="relative px-[6px] sm:px-[10px]">
        <div className="group/row flex gap-[6px] sm:gap-[10px] h-[calc(100svh-190px)] min-h-[460px] max-h-[820px] overflow-hidden">
          {panels.map((p, i) => (
            <div key={i} className={`hp hp-${i} relative overflow-hidden bg-paper flex-1 transition-[flex-grow] duration-[1100ms] ease-[cubic-bezier(.19,1,.22,1)] md:hover:flex-[1.5]`}>
              <img src={p.src} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: p.pos }} fetchPriority="high" />
            </div>
          ))}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-cocoa/75 via-cocoa/10 to-transparent" />

          <div className="h-copy pointer-events-none absolute inset-0 flex flex-col items-center justify-end pb-8 sm:pb-12 text-center text-cream px-6">
            <p className="h-fade label !text-[10px] sm:!text-[11px] !tracking-[0.4em] mb-4 sm:mb-5 text-cream/90">Aryan Photoworks</p>
            <h1 className="h-fade whitespace-nowrap font-serif font-normal italic tracking-wide text-[1.05rem] sm:text-xl lg:text-2xl text-cream" aria-label="A Legacy, Framed in Love">A Legacy, Framed in Love</h1>
          </div>
        </div>
      </div>

      <div className="px-5 sm:px-8 lg:px-14 mt-6 sm:mt-8 flex items-center justify-between gap-6">
        <p className="h-fade label !text-[10px] text-ink/60 !tracking-[0.3em]">Wedding photographers &amp; filmmakers</p>
        <button onClick={() => goTo('about')} className="h-fade label !text-[10px] flex items-center gap-3 min-h-[44px]" aria-label="Scroll down">
          Scroll <span className="block h-px w-10 bg-ink/40" />
        </button>
      </div>
    </section>
  );
}
