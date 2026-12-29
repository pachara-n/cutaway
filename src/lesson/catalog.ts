import { getCollection } from 'astro:content';
import type { Story } from '@/stage/types';
import type { LessonData, PillarData } from './schema';

const storyModules = import.meta.glob<{ default: Story }>('../stories/*.ts', { eager: true });
const STORIES = new Map(
  Object.entries(storyModules).map(([path, m]) => [path.split('/').pop()!.replace(/\.ts$/, ''), m.default])
);

export interface CatalogLesson { slug: string; no: number; data: LessonData; story: Story }
export interface CatalogPillar { id: string; no: number; data: PillarData; lessons: CatalogLesson[] }

let cache: Promise<CatalogPillar[]> | undefined;

/** Every pillar with its lessons, in reading order */
export function getCatalog(): Promise<CatalogPillar[]> {
  if (import.meta.env.DEV) return load();
  return (cache ??= load());
}

async function load(): Promise<CatalogPillar[]> {
  const pillars = (await getCollection('pillars')).sort((a, b) => a.data.order - b.data.order);
  const lessons = await getCollection('lessons');
  let no = 0;
  return pillars.map((p) => ({
    id: p.id,
    no: p.data.order,
    data: p.data as PillarData,
    lessons: lessons
      .filter((l) => l.data.pillarId === p.id && STORIES.has(l.id))
      .sort((a, b) => a.data.orderInPillar - b.data.orderInPillar)
      .map((l) => ({ slug: l.id, no: ++no, data: l.data as LessonData, story: STORIES.get(l.id)! })),
  }));
}

export async function getLessons(): Promise<Array<CatalogLesson & { pillar: CatalogPillar }>> {
  return (await getCatalog()).flatMap((p) => p.lessons.map((l) => ({ ...l, pillar: p })));
}
