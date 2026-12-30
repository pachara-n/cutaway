/**
 * Checks lessons, stories, practice and cheat sheets.
 * Usage: tsx scripts/verify-content.ts [filter]   e.g. p02, or a lesson slug
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import yaml from 'js-yaml';
import { z } from 'zod';
import { lessonSchema, type LessonData } from '../src/lesson/schema';
import { CANVAS, bodyRect, fullRect, overlap, pillRect, resolveFrame, wireGeometry, type Rect } from '../src/stage/geometry';
import type { Story } from '../src/stage/types';
import type { PracticeSet, StepLink } from '../src/practice/types';
import type { CheatSheet } from '../src/cheatsheets/types';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const BANNED = /สัมภาษณ์|จุดตาย|กฎเหล็ก|ยกแผง|เป๊ะ|100%\s*แน่|พังพินาศ|AI ชอบ|โคตร|—|interview/i;
const seg = new Intl.Segmenter('th', { granularity: 'word' });
export const words = (t: string) => [...seg.segment(t)].filter((s) => s.isWordLike).length;

const area = (r: Rect) => Math.max(0, r.x2 - r.x1) * Math.max(0, r.y2 - r.y1);

export function checkStory(name: string, story: Story, keys = Object.keys(story.steps)): string[] {
  const out: string[] = [];
  for (const key of keys) {
    const at = `${name} [${key}]`;
    let f;
    try { f = resolveFrame(story, key); } catch (e) { out.push(`${at}: ${(e as Error).message}`); continue; }
    for (const id of [...f.show, ...f.focus]) if (!f.actors[id]) out.push(`${at}: unknown object "${id}"`);
    for (const id of f.focus) if (!f.show.includes(id)) out.push(`${at}: focus "${id}" is not shown`);
    const shown = f.show.filter((id) => f.actors[id]);
    if (!shown.length) { out.push(`${at}: nothing is shown`); continue; }
    const rects = shown.map((id) => ({ id, r: fullRect(f.actors[id]!) }));
    for (const { id, r } of rects) {
      if (r.x1 < 8 || r.x2 > CANVAS.w - 8 || r.y1 < 8 || r.y2 > CANVAS.h - 8) out.push(`${at}: "${id}" leaves the canvas (x ${r.x1.toFixed(0)}..${r.x2.toFixed(0)}, y ${r.y1.toFixed(0)}..${r.y2.toFixed(0)})`);
      if (f.hud.length && r.y1 < 66 && r.x1 < f.hud.length * 150) out.push(`${at}: "${id}" sits under the number chips (top y ${r.y1.toFixed(0)}, needs 66+)`);
    }
    for (let i = 0; i < rects.length; i++)
      for (let j = i + 1; j < rects.length; j++)
        if (overlap(rects[i]!.r, rects[j]!.r) > 60) out.push(`${at}: "${rects[i]!.id}" overlaps "${rects[j]!.id}"`);
    const u = rects.reduce((m, { r }) => ({ x1: Math.min(m.x1, r.x1), y1: Math.min(m.y1, r.y1), x2: Math.max(m.x2, r.x2), y2: Math.max(m.y2, r.y2) }), { x1: 999, y1: 999, x2: 0, y2: 0 });
    if (u.x2 - u.x1 < CANVAS.w * 0.55 && u.y2 - u.y1 < CANVAS.h * 0.6) out.push(`${at}: picture is too small (${(u.x2 - u.x1).toFixed(0)}x${(u.y2 - u.y1).toFixed(0)}), use more of the canvas`);
    const pills: Array<{ id: string; r: Rect }> = [];
    const lines: Array<{ id: string; pts: Array<{ x: number; y: number }> }> = [];
    for (const [id, w] of Object.entries(f.wires)) {
      const ids = [w.from, w.to].map((x) => x.split('.')[0]!);
      for (const a of ids) if (!f.show.includes(a)) out.push(`${at}: wire "${id}" touches hidden object "${a}"`);
      const g = wireGeometry(f.actors, w);
      if (!g) { out.push(`${at}: wire "${id}" cannot be drawn (bad part, or objects touch)`); continue; }
      if (g.len < 24) out.push(`${at}: wire "${id}" is too short (${g.len.toFixed(0)})`);
      for (const { id: oid } of rects) {
        if (ids.includes(oid)) continue;
        const b = bodyRect(f.actors[oid]!);
        if (g.pts.some((p) => p.x > b.x1 && p.x < b.x2 && p.y > b.y1 && p.y < b.y2)) out.push(`${at}: wire "${id}" runs through "${oid}"`);
      }
      lines.push({ id, pts: g.pts });
      if (w.label) {
        const pr = pillRect(g.label, w.label);
        for (const { id: oid, r } of rects) if (overlap(pr, r) > 90) out.push(`${at}: label of wire "${id}" covers "${oid}"`);
        for (const p of pills) if (overlap(pr, p.r) > 20) out.push(`${at}: labels of wires "${id}" and "${p.id}" overlap`);
        pills.push({ id, r: pr });
      }
    }
    for (const p of pills) for (const l of lines) {
      if (l.id !== p.id && l.pts.filter((q) => q.x > p.r.x1 && q.x < p.r.x2 && q.y > p.r.y1 && q.y < p.r.y2).length > 1) out.push(`${at}: label of wire "${p.id}" covers wire "${l.id}"`);
    }
    if (area(u) <= 0) out.push(`${at}: empty picture`);
  }
  return out;
}

const badText = (at: string, t: string) => (BANNED.test(t) ? [`${at}: banned wording "${t.match(BANNED)![0]}"`] : []);

export function checkLesson(slug: string, d: LessonData, story: Story): string[] {
  const out: string[] = [];
  const ids = d.steps.map((s) => s.id);
  if (new Set(ids).size !== ids.length) out.push(`${slug}: duplicate step id`);
  for (const id of ids) if (!story.steps[id]) out.push(`${slug}: step "${id}" has no picture`);
  for (const k of Object.keys(story.steps)) if (!ids.includes(k)) out.push(`${slug}: picture "${k}" has no text`);
  for (const o of d.objectives) if (!ids.includes(o.step)) out.push(`${slug}: objective points to missing step "${o.step}"`);
  if (!ids.includes(d.cover)) out.push(`${slug}: cover step missing`);
  if (d.steps.at(-1)!.kind !== 'recap' || !d.steps.at(-1)!.bullets) out.push(`${slug}: last step must be a recap with bullets`);
  // A picture that cannot be resolved is already reported by checkStory
  try { for (const id of ids) if (story.steps[id]) resolveFrame(story, id); } catch { return out; }
  for (const [i, s] of d.steps.entries()) {
    const at = `${slug} [${s.id}]`;
    const n = words(s.bodyTh);
    if (n > 75) out.push(`${at}: body is ${n} words, keep it under 75`);
    if (s.tip && words(s.tip.textTh) > 34) out.push(`${at}: tip is too long`);
    out.push(...badText(at, [s.shortTh, s.headingTh, s.bodyTh, s.tip?.textTh, s.deep?.bodyTh, ...(s.bullets ?? [])].join(' ')));
    const f = story.steps[s.id] && resolveFrame(story, s.id);
    if (f && f.show.length > 2 && !f.focus.length) out.push(`${at}: set focus so phones can zoom in`);
    if (i > 0 && f && story.steps[d.steps[i - 1]!.id]) {
      const prev = resolveFrame(story, d.steps[i - 1]!.id);
      const jumped = f.show.filter((id) => prev.show.includes(id) && Math.hypot(f.actors[id]!.at[0] - prev.actors[id]!.at[0], f.actors[id]!.at[1] - prev.actors[id]!.at[1]) > 260);
      if (jumped.length > 1) out.push(`${at}: too many objects jump at once (${jumped.join(', ')})`);
    }
  }
  const kept = d.steps.slice(1).filter((s, i) => {
    if (!story.steps[s.id] || !story.steps[d.steps[i]!.id]) return true;
    const prev = resolveFrame(story, d.steps[i]!.id).show;
    return resolveFrame(story, s.id).show.some((id) => prev.includes(id));
  }).length;
  if (kept / Math.max(1, d.steps.length - 1) < 0.6) out.push(`${slug}: only ${kept} of ${d.steps.length - 1} transitions keep an object on stage, aim for 60%`);
  if (Object.values(story.cast).filter((a) => a.what).length < 3) out.push(`${slug}: give at least 3 objects a "what" sentence`);
  out.push(...badText(slug, [d.titleTh, d.summaryTh, ...d.objectives.map((o) => o.textTh)].join(' ')));
  out.push(...badText(`${slug} (picture)`, JSON.stringify(story)));
  return out;
}

export async function loadAll() {
  const lessons = new Map<string, LessonData>();
  const errors: string[] = [];
  const dir = join(ROOT, 'src/content/lessons');
  for (const p of readdirSync(dir)) for (const f of readdirSync(join(dir, p))) {
    if (!f.endsWith('.yaml')) continue;
    const slug = basename(f, '.yaml');
    try {
      const r = lessonSchema(z).safeParse(yaml.load(readFileSync(join(dir, p, f), 'utf8')));
      if (r.success) lessons.set(slug, r.data);
      else errors.push(...r.error.issues.map((i) => `${slug}: ${i.path.join('.')}: ${i.message}`));
    } catch (e) { errors.push(`${slug}: YAML ${(e as Error).message.split('\n')[0]}`); }
  }
  const load = async <T,>(folder: string, id: string) => {
    const file = join(ROOT, 'src', folder, `${id}.ts`);
    return existsSync(file) ? ((await import(pathToFileURL(file).href)) as { default: T }).default : undefined;
  };
  return { lessons, errors, load };
}

export async function run(filter = ''): Promise<{ errors: string[]; stats: string }> {
  const { lessons, errors, load } = await loadAll();
  const hit = (id: string) => id.startsWith(filter);
  const out = errors.filter(hit);
  let steps = 0;
  const link = (at: string, l: StepLink) => {
    const target = lessons.get(l.lesson);
    if (!target) return existsSync(join(ROOT, 'src/content/lessons', l.lesson.slice(0, 3), `${l.lesson}.mdx`)) ? [] : [`${at}: link to missing lesson "${l.lesson}"`];
    return target.steps.some((s) => s.id === l.step) ? [] : [`${at}: link to missing step "${l.lesson}#${l.step}"`];
  };
  for (const [slug, d] of lessons) {
    if (!hit(slug)) continue;
    const story = await load<Story>('stories', slug);
    if (!story) { out.push(`${slug}: src/stories/${slug}.ts is missing`); continue; }
    steps += d.steps.length;
    out.push(...checkStory(slug, story), ...checkLesson(slug, d, story));
  }
  let sets = 0;
  let sheets = 0;
  for (let i = 0; i <= 12; i++) {
    const p = `p${String(i).padStart(2, '0')}`;
    if (filter && !filter.startsWith(p)) continue;
    const practice = await load<PracticeSet[]>('practice', p);
    for (const s of practice ?? []) {
      sets++;
      const at = `practice ${s.id}`;
      if (!s.id.startsWith(p)) out.push(`${at}: id must start with ${p}`);
      out.push(...badText(at, JSON.stringify(s)));
      if (s.type === 'quiz') {
        if (s.questions.length !== 5) out.push(`${at}: needs 5 questions`);
        for (const [qi, q] of s.questions.entries()) {
          if (q.choices.length < 3 || !q.choices[q.answer]) out.push(`${at} q${qi + 1}: 3-4 choices and a valid answer`);
          const lens = q.choices.map((c) => c.length);
          const others = lens.filter((_, k) => k !== q.answer);
          if (lens[q.answer]! > Math.max(...others) * 1.25) out.push(`${at} q${qi + 1}: the right answer is clearly the longest`);
          out.push(...link(at, q.link));
        }
        if (new Set(s.questions.map((q) => q.answer)).size < 3) out.push(`${at}: spread the right answers over more positions`);
        continue;
      }
      out.push(...checkStory(at, s.story));
      const need = (k: string) => (s.story.steps[k] ? [] : [`${at}: picture "${k}" missing`]);
      if (s.type === 'fix') {
        out.push(...need(s.start));
        if (s.options.length < 3) out.push(`${at}: needs 3-4 options`);
        if (!s.options.some((o) => o.result === 'solved')) out.push(`${at}: no option solves it`);
        for (const o of s.options) out.push(...need(o.step), ...link(at, o.link));
      } else if (s.type === 'spot') {
        out.push(...need(s.start));
        const f = s.story.steps[s.start] && resolveFrame(s.story, s.start);
        for (const t of s.targets) {
          if (f && !f.show.includes(t.pick.split('.')[0]!)) out.push(`${at}: target "${t.pick}" is not on stage`);
          if (t.step) out.push(...need(t.step));
          out.push(...link(at, t.link));
        }
      } else {
        if (s.rounds.length < 3) out.push(`${at}: needs 3+ rounds`);
        for (const r of s.rounds) {
          out.push(...need(r.step), ...need(r.after));
          if (!r.choices[r.answer]) out.push(`${at}: bad answer index`);
        }
        out.push(...link(at, s.link));
      }
    }
    if (practice && practice.length < 3) out.push(`practice ${p}: needs at least 3 sets, has ${practice.length}`);
    const sheet = await load<CheatSheet>('cheatsheets', p);
    if (sheet) {
      sheets++;
      for (const l of [...sheet.picks, ...sheet.cards]) out.push(...link(`cheatsheet ${p}`, l.link));
      for (const t of sheet.tables) for (const r of t.rows) if (r.length !== t.cols.length) out.push(`cheatsheet ${p}: table "${t.titleTh}" has uneven rows`);
      out.push(...badText(`cheatsheet ${p}`, JSON.stringify(sheet)));
    }
  }
  return { errors: out, stats: `${[...lessons.keys()].filter(hit).length} lessons, ${steps} steps, ${sets} practice sets, ${sheets} cheat sheets` };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { errors, stats } = await run(process.argv[2]);
  console.log(stats);
  if (errors.length) { console.log(`${errors.length} problem(s)\n- ${errors.join('\n- ')}`); process.exit(1); }
  console.log('OK');
}
