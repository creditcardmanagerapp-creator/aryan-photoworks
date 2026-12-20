'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { find, pos, driveData } from '@/data/images';
import { chapters, stats } from '@/data/content';
import Split from './Split';

const pics = ['dsc-2016', 'ary-2225', 'ary-5974', 'ary-0221', 'ary-0673'].map((n, i) => (driveData.story as any[])[i] ?? find(n));

export default function Story() {
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState(-1);
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.chap').forEach((el, i) =>
        ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => { if (s.isActive) setActive((a) => { setPrev(a); return i; }); } }));
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="story" ref={root}>
      <div className="section !pb-16 lg:!pb-24">
        <div className="max-w-5xl">
          <p className="label text-gold mb-6" data-reveal>Our story</p>
          <Split as="h2" className="h2" text="How a borrowed camera became a lifelong love" />
        </div>
      </div>

      <div className="pad grid lg:grid-cols-12 gap-10 pb-24 lg:pb-40">
        <div className="hidden lg:block lg:col-span-5">
          <div className="sticky top-24 h-[78vh] overflow-hidden bg-paper">
            {pics.map((p, i) => (
              <img key={i} src={p.src} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover"
                style={{ zIndex: i === active ? 2 : 1, clipPath: i === active || i === prev ? 'inset(0 0 0% 0)' : 'inset(100% 0 0 0)',
                  transition: 'clip-path 1.2s cubic-bezier(.77,0,.18,1)', objectPosition: pos(p) }} />
            ))}
            <div className="absolute z-10 left-6 bottom-6 label text-cream drop-shadow">0{active + 1} / 0{chapters.length}</div>
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          {chapters.map((c, i) => (
            <article key={c.n} className="chap lg:min-h-[85vh] flex flex-col justify-center py-14 lg:py-20 border-t hair first:border-t-0">
              <div className="lg:hidden mb-8 aspect-[4/3] overflow-hidden" data-img><img src={pics[i].src} alt="" loading="lazy" style={{ objectPosition: pos(pics[i]) }} className="w-full h-full object-cover" /></div>
              <p className="label text-gold mb-5" data-reveal>Chapter {c.n}</p>
              <h3 className="font-serif text-4xl sm:text-5xl leading-[1.05] mb-7" data-reveal>{c.title}</h3>
              <p className="text-[17px] leading-[1.9] text-ink/75 max-w-lg" data-reveal>{c.text}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="bg-cocoa text-cream section !py-20 lg:!py-32">
        <p className="label text-[#C9A97B] mb-14 text-center" data-reveal>Our journey so far</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-14 gap-x-6">
          {stats.map((s, i) => (
            <div key={s.label} className={`text-center lg:px-6 ${i ? 'lg:border-l border-cream/15' : ''}`} data-reveal>
              <div className="font-serif text-[3.6rem] sm:text-7xl lg:text-[6.5rem] leading-none">
                <span data-count={s.n}>0</span><span className="text-[#C9A97B]">{s.suffix}</span>
              </div>
              <div className="label mt-5 text-cream/70 !tracking-[0.22em]">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
