'use client';
import { useState } from 'react';
import Link from 'next/link';
import { stories, coverOf, subLine } from '@/data/stories';
import Split from './Split';
import { pos } from '@/data/images';

function Card({ s, i }: { s: (typeof stories)[number]; i: number }) {
  const [alt, setAlt] = useState(false);
  const cover = coverOf(s);
  const second = s.items.find((x) => x !== cover && x.h >= x.w && x.cat !== cover.cat) ?? s.items[1];
  const odd = i % 2 === 1;
  return (
    <div data-reveal className={odd ? 'md:mt-28 md:-mb-28' : ''}>
      <Link href={`/portfolio/${s.slug}/`} data-cursor="View" onMouseEnter={() => setAlt(true)} onMouseLeave={() => setAlt(false)} className="group block">
        <div className={`relative overflow-hidden bg-paper ${i % 4 < 2 ? 'aspect-[4/5]' : 'aspect-square'}`}>
          <img data-pimg src={cover.thumb} alt={s.title} loading="lazy" width={cover.w} height={cover.h} style={{ objectPosition: pos(cover) }}
            className="absolute left-0 -top-[8%] w-full h-[116%] object-cover transition-transform duration-[1600ms] ease-out group-hover:scale-105" />
          <img src={second.thumb} alt="" loading="lazy" style={{ objectPosition: pos(second) }} className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-[900ms] ${alt ? 'opacity-100' : 'opacity-0'}`} />
        </div>
        <div className="flex items-start justify-between gap-6 pt-5">
          <div>
            <span className="label text-gold">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="font-serif text-2xl sm:text-3xl leading-tight mt-2 link-u">{s.title}</h3>
          </div>
          <div className="label !text-[10px] text-right shrink-0 pt-6 text-ink/55 max-w-[9rem] leading-relaxed">{s.kind}<br />{[s.place, s.year].filter(Boolean).join(' · ')}</div>
        </div>
      </Link>
    </div>
  );
}

export default function Portfolio() {
  return (
    <section id="portfolio" className="section bg-paper">
      <div className="grid lg:grid-cols-12 gap-8 mb-16 lg:mb-28 items-end">
        <div className="lg:col-span-8">
          <p className="label text-gold mb-6" data-reveal>Portfolio</p>
          <Split as="h2" className="h2" text="Ten celebrations, ten stories" />
        </div>
        <p className="lg:col-span-4 text-ink/70 leading-relaxed max-w-sm" data-reveal>Open any story to walk through the whole day, from the first ritual to the last dance.</p>
      </div>
      <div className="grid md:grid-cols-2 gap-x-8 lg:gap-x-16 gap-y-16 md:gap-y-24 md:pb-28">
        {stories.map((s, i) => <Card key={s.slug} s={s} i={i} />)}
      </div>
    </section>
  );
}
