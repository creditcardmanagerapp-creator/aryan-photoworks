import { byStory, Img, driveData, fromDrive, slugify } from './images';

// One story = one couple / one celebration. Photo assignment lives in scripts/photo-map.json.
export type Story = { slug: string; title: string; kind: string; place?: string; year?: string; line: string; items: Img[] };

const meta: [string, string, string, string | undefined, string | undefined, string][] = [
  ['a', 'Petals & Marigolds', 'Mehndi · Wedding', undefined, '2023', 'Mehndi nights and a wedding day wrapped in flowers.'],
  ['b', 'Golden Hour in Jaipur', 'Pre-wedding', 'Jaipur', '2023', 'Palaces, lakes and a couple in no hurry.'],
  ['c', 'Silk & Sunshine', 'Haldi · Getting ready', undefined, '2024', 'A haldi in golden light and a bride getting ready.'],
  ['d', 'Splash of Gold', 'Haldi', undefined, '2025', 'Buckets of haldi and a whole lot of laughter.'],
  ['e', 'Crimson & Gold', 'Bridal portraits', undefined, '2025', 'A bride in red, photographed at golden hour.'],
  ['f', 'Jasmine & Silk', 'Wedding', undefined, '2025', 'Traditions, blessings and a day full of joy.'],
  ['g', 'The Wedding House', 'Wedding', undefined, '2025', 'A bride in red and a home full of family.'],
  ['h', 'Yellow Rain', 'Haldi', undefined, '2026', 'Petals in the air and haldi on every smile.'],
  ['i', 'Red Velvet Evening', 'Engagement', undefined, '2026', 'An engagement shoot in deep red and soft gold.'],
  ['j', 'Into the Pines', 'Pre-wedding', undefined, undefined, 'A pre-wedding walk through a mountain forest.'],
];

export const stories: Story[] = meta
  .map(([k, title, kind, place, year, line]) => ({ slug: slugify(title), title, kind, place, year, line, items: byStory(fromDrive ? slugify(title) : k) }))
  .filter((s) => s.items.length > 0);

// folders added in Drive that are not in the list above become new stories
if (fromDrive) {
  for (const d of driveData.stories as { title: string }[]) {
    if (!stories.some((x) => x.slug === slugify(d.title)))
      stories.push({ slug: slugify(d.title), title: d.title, kind: 'Wedding', line: 'A new celebration, beautifully told.', items: byStory(slugify(d.title)) });
  }
}

const pick = (s: Story) =>
  s.items.find((x) => x.cat === 'wedding' && x.h > x.w) ?? s.items.find((x) => x.cat === 'mehndi-haldi' && x.h > x.w) ?? s.items.find((x) => x.h > x.w) ?? s.items[0];
export const coverOf = (s: Story) => pick(s);
export const wideOf = (s: Story) => s.items.find((x) => x.w > x.h) ?? s.items[0];
export const subLine = (s: Story) => [s.kind, s.place, s.year].filter(Boolean).join(' · ');
