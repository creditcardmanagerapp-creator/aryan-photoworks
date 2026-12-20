'use client';
import { useState } from 'react';
import { contact } from '@/data/content';
import Split from './Split';

export default function Contact() {
  const [sent, setSent] = useState(false);
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const body = `Name: ${d.name}\nEmail: ${d.email}\nPhone: ${d.phone || '-'}\nEvent: ${d.event}\nDate / location: ${d.date || '-'}\n\n${d.message || ''}`;
    window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent('Enquiry: ' + d.event)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };
  const field = 'w-full bg-transparent border-b border-cream/30 py-3 min-h-[52px] outline-none focus:border-[#C9A97B] transition-colors placeholder:text-cream/40 text-cream';
  return (
    <section id="contact" className="section bg-cocoa text-cream">
      <p className="label text-[#C9A97B] mb-6" data-reveal>Contact</p>
      <Split as="h2" className="h2 mb-16 lg:mb-24 max-w-4xl" text="Let's tell your story" />
      <div className="grid lg:grid-cols-12 gap-16">
        <div className="lg:col-span-5 space-y-9">
          <p className="font-serif italic text-2xl sm:text-3xl leading-snug text-cream/85" data-reveal>Ready to immortalize your love story? Reach out and let's start planning together.</p>
          {[
            ['Phone', contact.phoneLabel, `tel:${contact.phone}`],
            ['Email', contact.email, `mailto:${contact.email}`],
            ['Instagram', contact.instaHandle, contact.insta],
            ['WhatsApp', 'Message us', contact.whatsapp],
          ].map(([l, v, h]) => (
            <div key={l} data-reveal>
              <div className="label text-cream/50 mb-2">{l}</div>
              <a href={h} target={h.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="link-u font-serif text-2xl sm:text-3xl break-all">{v}</a>
            </div>
          ))}
        </div>
        <form onSubmit={submit} className="lg:col-span-6 lg:col-start-7 grid sm:grid-cols-2 gap-x-8 gap-y-5" data-reveal>
          <input name="name" required placeholder="Your name" aria-label="Your name" className={field} />
          <input name="email" type="email" required placeholder="Email" aria-label="Email" className={field} />
          <input name="phone" type="tel" placeholder="Phone (optional)" aria-label="Phone" className={field} />
          <select name="event" aria-label="Event" className={field + ' [&>option]:text-ink'} defaultValue="Wedding">
            <option>Pre-wedding</option><option>Mehndi &amp; Haldi</option><option>Wedding</option><option>Wedding film</option>
          </select>
          <input name="date" placeholder="Date & location" aria-label="Date and location" className={field + ' sm:col-span-2'} />
          <textarea name="message" rows={4} placeholder="Tell us about your love story…" aria-label="Message" className={field + ' sm:col-span-2 resize-none'} />
          <div className="sm:col-span-2 pt-4 flex items-center gap-6">
            <button type="submit" className="btn btn-light text-cream">Send enquiry <span aria-hidden>→</span></button>
            {sent && <span className="font-serif italic text-xl text-[#C9A97B]">Merci! Your email app should open.</span>}
          </div>
        </form>
      </div>
    </section>
  );
}
