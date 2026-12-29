import type { APIRoute } from 'astro';
import { getCatalog } from '../lesson/catalog';
import { getPractice } from '../practice/catalog';
import { getSheets } from '../cheatsheets/catalog';
import { TYPE_LABEL } from '../practice/PracticeRunner';
import { getPillarFolderStyle } from '../data/pillarVisuals';

/** [title, where, href, colour, extra words]. Lessons first, then steps, practice and cheat sheets */
export const GET: APIRoute = async () => {
  const pillars = await getCatalog();
  const color = (no: number) => getPillarFolderStyle(no).fill;
  const lessons = pillars.flatMap((p) => p.lessons.map((l) => [l.data.titleTh, p.data.titleTh, `/learn/${l.slug}`, color(p.no), [l.data.titleEn, l.data.shortTitleTh, ...l.data.keywords].join(' '), 1]));
  const steps = pillars.flatMap((p) => p.lessons.flatMap((l) => l.data.steps.filter((s) => s.kind !== 'recap').map((s) => [s.headingTh, `ขั้นในบท ${l.data.shortTitleTh}`, `/learn/${l.slug}#${s.id}`, color(p.no), s.shortTh, 0])));
  const practice = (await getPractice()).map((e) => [e.set.titleTh, `Practice · ${TYPE_LABEL[e.set.type]}`, `/practice/${e.set.id}`, color(e.pillar.no), e.set.hookTh, 0]);
  const sheets = (await getSheets()).map((s) => [`สรุป: ${s.pillar.data.titleTh}`, 'Cheatsheet', `/cheatsheets/${s.pillar.id}`, color(s.pillar.no), s.pillar.data.titleEn, 0]);
  return new Response(JSON.stringify([...lessons, ...steps, ...practice, ...sheets]), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
