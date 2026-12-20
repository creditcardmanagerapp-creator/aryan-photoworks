'use client';
import { useState } from 'react';
import { catLabel, type Img } from '@/data/images';
import Lightbox from './Lightbox';

type Row = { t: 'wide' | 'pair' | 'solo'; a: number; b?: number };

// Rows of one event segment: landscape = wide, two portraits = pair (second offset), lone portrait = solo.
function toRows(items: Img[], base: number): Row[] {
  const rows: Row[] = [];
  for (let i = 0; i < items.length; i++) {
    const im = items[i], nx = items[i + 1];
    if (im.w >= im.h) rows.push({ t: 'wide', a: base + i });
    else if (nx && nx.h > nx.w) { rows.push({ t: 'pair', a: base + i, b: base + i + 1 }); i++; }
    else rows.push({ t: 'solo', a: base + i });
  }
  return rows;
}

export default function StoryGallery({ items }: { items: Img[] }) {
  const [lb, setLb] = useState<number | null>(null);
  // split into consecutive event segments (pre-wedding / mehndi & haldi / wedding)
  const segs: { cat: Img['cat']; base: number; items: Img[] }[] = [];
  items.forEach((im, i) => { const l = segs[segs.length - 1]; if (l && l.cat === im.cat) l.items.push(im); else segs.push({ cat: im.cat, base: i, items: [im] }); });

  const Pic = ({ i, className = '' }: { i: number; className?: string }) => (
    <button onClick={() => setLb(i)} data-cursor="View" aria-label={`Open photo ${i + 1}`} className={`group block w-full overflow-hidden bg-paper ${className}`} data-img>
      <img src={items[i].src} width={items[i].w} height={items[i].h} alt={`Photograph ${i + 1}`} loading="lazy" className="w-full h-auto block transition-transform duration-[1600ms] ease-out group-hover:scale-[1.03]" />
    </button>
  );
  return (
    <>
      {segs.map((sg, si) => (
        <div key={si} className={si ? 'mt-20 sm:mt-32' : ''}>
          {segs.length > 1 && (
            <div className="flex items-center gap-6 mb-10 sm:mb-16" data-reveal>
              <span className="label text-gold">{catLabel[sg.cat]}</span><span className="flex-1 h-px bg-ink/15" /><span className="label !text-[10px] text-ink/50">{sg.items.length} photos</span>
            </div>
          )}
          <div className="space-y-4 sm:space-y-8 lg:space-y-14">
            {toRows(sg.items, sg.base).map((r, k) =>
              r.t === 'wide' ? <div key={k} className={k % 2 ? 'lg:w-[82%] lg:ml-auto' : 'lg:w-[82%]'}><Pic i={r.a} /></div>
              : r.t === 'pair' ? (
                <div key={k} className="grid grid-cols-2 gap-3 sm:gap-8 lg:gap-14 items-start">
                  <Pic i={r.a} /><Pic i={r.b!} className="mt-12 sm:mt-24" />
                </div>
              ) : <div key={k} className={`w-[70%] sm:w-[50%] ${k % 2 ? 'ml-auto' : ''}`}><Pic i={r.a} /></div>
            )}
          </div>
        </div>
      ))}
      <Lightbox items={items} index={lb} onClose={() => setLb(null)} onIndex={setLb} />
    </>
  );
}
