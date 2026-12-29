import { getCatalog, type CatalogPillar } from '@/lesson/catalog';
import type { Story } from '@/stage/types';
import type { PracticeSet } from './types';

const mods = import.meta.glob<{ default: PracticeSet[] }>('./p*.ts', { eager: true });
const byPillar = new Map(Object.entries(mods).map(([p, m]) => [p.slice(2, 5), m.default]));

export interface PracticeEntry { set: PracticeSet; pillar: CatalogPillar; cover: { story: Story; step: string } | null }

export async function getPractice(): Promise<PracticeEntry[]> {
  const catalog = await getCatalog();
  const stories = new Map(catalog.flatMap((p) => p.lessons.map((l) => [l.slug, l.story] as const)));
  return catalog.flatMap((pillar) =>
    (byPillar.get(pillar.id) ?? []).map((set) => {
      if (set.type === 'quiz') {
        const hit = set.questions.find((q) => stories.get(q.link.lesson)?.steps[q.link.step]);
        return { set, pillar, cover: hit ? { story: stories.get(hit.link.lesson)!, step: hit.link.step } : null };
      }
      return { set, pillar, cover: { story: set.story, step: set.type === 'trace' ? set.rounds[0]!.step : set.start } };
    })
  );
}
