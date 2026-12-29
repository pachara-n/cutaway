import { getCatalog } from '@/lesson/catalog';
import type { CheatSheet } from './types';

const mods = import.meta.glob<{ default: CheatSheet }>('./p*.ts', { eager: true });

export async function getSheets() {
  const catalog = await getCatalog();
  return catalog.flatMap((pillar) => {
    const sheet = mods[`./${pillar.id}.ts`]?.default;
    if (!sheet) return [];
    const picture = (lesson: string, step: string) => {
      const l = pillar.lessons.find((x) => x.slug === lesson) ?? catalog.flatMap((p) => p.lessons).find((x) => x.slug === lesson);
      return l?.story.steps[step] ? { story: l.story, step } : null;
    };
    const c = sheet.cards.at(1) ?? sheet.cards[0]!;
    return [{ pillar, sheet, picture, cover: picture(c.link.lesson, c.link.step) }];
  });
}
