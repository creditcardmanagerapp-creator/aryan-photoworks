import raw from './images.json';
import drive from './drive.json';
export type Cat = 'prewed' | 'mehndi-haldi' | 'wedding' | 'engagement';
export type Img = { src: string; thumb: string; w: number; h: number; cat: Cat; story: string; orig: string; fx?: number; fy?: number };
export const pos = (i: { fx?: number; fy?: number }) => `${Math.round((i.fx ?? 0.5) * 100)}% ${Math.round((i.fy ?? 0.4) * 100)}%`;
export const slugify = (t: string) => t.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const D = drive as any;
// When the Drive "3 Portfolio" folders hold photos, the whole site is built from Drive and the bundled photos are ignored.
export const fromDrive: boolean = (D.stories as any[]).length > 0;
const driveStoryImgs: Img[] = (D.stories as any[]).flatMap((s) => s.items.map((i: any) => ({ ...i, story: slugify(s.title) })));
const added: Img[] = Object.entries((drive as any).cats as Record<string, any[]>).flatMap(([cat, list]) => list.map((i) => ({ ...i, cat: cat as Cat, story: 'drive' })));
export const images = fromDrive ? [...driveStoryImgs, ...added] : [...(raw as Img[]), ...added];
export const driveData = drive as any;
export const byCat = (c: Cat) => images.filter((i) => i.cat === c);
export const byStory = (s: string) => images.filter((i) => i.story === s);
// find by original camera file name, e.g. find('ary-0221')
export const find = (name: string) => images.find((i) => i.orig === name) ?? images[0];
export const spread = <T,>(list: T[], n: number): T[] => {
  if (list.length <= n) return list;
  return Array.from({ length: n }, (_, i) => list[Math.floor((i * list.length) / n)]);
};
export const catLabel: Record<Cat, string> = { prewed: 'Pre-wedding', engagement: 'Engagement', 'mehndi-haldi': 'Mehndi & Haldi', wedding: 'Wedding' };
