import Split from './Split';
import { driveData } from '@/data/images';

export default function About() {
  return (
    <section id="about" className="section bg-paper overflow-hidden">
      <div className="grid lg:grid-cols-[260px_minmax(0,1fr)] gap-12 lg:gap-24 items-center max-w-5xl mx-auto">
        <div>
          <div className="relative max-w-[230px] sm:max-w-[260px] mx-auto lg:mx-0">
            <div className="relative aspect-[4/5] overflow-hidden bg-cream" data-img>
              {/* Sample portrait: replace public/images/about-me.jpg with your own photo (same file name). */}
              <img data-pimg src={driveData.about?.src ?? '/images/about-me.jpg'} alt="Portrait of the photographer (sample photo)" loading="lazy" className="absolute left-0 -top-[8%] w-full h-[116%] object-cover" style={{ objectPosition: '50% 30%' }} />
            </div>
            <div aria-hidden className="pointer-events-none absolute inset-3 sm:inset-5 border border-cream/60" />
          </div>
          <p className="label !text-[10px] text-ink/55 mt-5 flex items-center gap-3"><span className="h-px w-6 bg-gold/60" />The photographer</p>
        </div>

        <div>
          <p className="label text-gold mb-7" data-reveal>About us</p>
          <Split as="h2" className="font-serif text-[1.45rem] sm:text-[1.8rem] lg:text-[2.05rem] leading-[1.2] mb-9 max-w-lg" text="Aryan Photoworks offers more than just photography" />

          <p data-reveal className="font-serif italic text-xl sm:text-[1.55rem] leading-[1.5] text-ink mb-10 max-w-lg">
            We believe that every love story deserves to be felt, understood, and beautifully captured.
          </p>

          <div className="space-y-5 text-[15px] sm:text-base leading-[1.95] text-ink/70 max-w-lg border-l border-gold/40 pl-6 sm:pl-8">
            <p data-reveal>For us it’s about building a bond with our couples so we can tell their story in the most honest and heartfelt way. We take time to truly connect with you, understand your relationship, and make you feel completely at ease in front of the camera.</p>
            <p data-reveal>No awkwardness, no hesitation just your real emotions, real chemistry and real moments.</p>
            <p data-reveal>From the smallest details to the biggest celebrations, we craft timeless memories that feel as beautiful as your story.</p>
          </div>

          <p data-reveal className="label !text-[10px] text-gold mt-10 !tracking-[0.35em]">Aryan Photoworks</p>
        </div>
      </div>
    </section>
  );
}
