import Link from 'next/link';
import { notFound } from 'next/navigation';
import { stories, wideOf, subLine } from '@/data/stories';
import StoryGallery from '@/components/StoryGallery';
import Split from '@/components/Split';
import { pos } from '@/data/images';

export const dynamicParams = false;
export function generateStaticParams() { return stories.map((s) => ({ slug: s.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const s = stories.find((x) => x.slug === slug);
  return { title: s ? `${s.title} — Aryan Photoworks` : 'Aryan Photoworks' };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const i = stories.findIndex((s) => s.slug === slug);
  if (i < 0) notFound();
  const s = stories[i], next = stories[(i + 1) % stories.length], hero = wideOf(s);
  return (
    <article>
      <div className="relative h-[78svh] min-h-[460px] overflow-hidden bg-cocoa">
        <img src={hero.src} alt={s.title} className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: pos(hero) }} />
        <div className="absolute inset-0 bg-gradient-to-t from-cocoa/80 via-cocoa/20 to-cocoa/30" />
        <div className="absolute inset-x-0 bottom-0 pad pb-10 sm:pb-14 text-cream">
          <p className="label mb-5 text-cream/80">{subLine(s)} &nbsp;·&nbsp; {s.items.length} photographs</p>
          <Split as="h1" eager={false} className="font-serif text-[2.4rem] sm:text-6xl lg:text-[6rem] leading-[1] tracking-tight" text={s.title} />
        </div>
      </div>
      <div className="pad py-16 sm:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-14 sm:mb-24">
          <p className="font-serif italic text-2xl sm:text-4xl max-w-2xl leading-snug" data-reveal>{s.line}</p>
          <Link href="/#portfolio" className="label link-u shrink-0">← All stories</Link>
        </div>
        <StoryGallery items={s.items} />
        <Link href={`/portfolio/${next.slug}/`} data-cursor="Next" className="group block mt-28 pt-12 border-t hair text-center">
          <div className="label text-gold mb-5">Next story</div>
          <div className="font-serif text-[2rem] sm:text-5xl lg:text-6xl leading-tight transition-transform duration-700 group-hover:translate-x-3 inline-block">{next.title} →</div>
        </Link>
      </div>
    </article>
  );
}
