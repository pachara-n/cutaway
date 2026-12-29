/**
 * Contact sheet of every picture in a story, for checking by eye.
 * Usage: npx tsx scripts/shoot.tsx <lesson-slug | practice-set-id> <out.png> [light]
 */
import { readFileSync } from 'node:fs';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { chromium } from '@playwright/test';
import { Stage } from '../src/stage/Stage';
import { resolveFrame } from '../src/stage/geometry';
import type { Story } from '../src/stage/types';
import type { PracticeSet } from '../src/practice/types';

const [id, out, theme] = process.argv.slice(2);
if (!id || !out) throw new Error('usage: shoot.tsx <id> <out.png> [light]');
const load = async (p: string) => (await import(pathToFileURL(resolve(p)).href)).default;
let story: Story;
if (existsSync(`src/stories/${id}.ts`)) story = await load(`src/stories/${id}.ts`);
else {
  const set = ((await load(`src/practice/${id.slice(0, 3)}.ts`)) as PracticeSet[]).find((s) => s.id === id);
  if (!set || set.type === 'quiz') throw new Error(`no pictures for ${id}`);
  story = set.story;
}
const global = readFileSync('src/styles/global.css', 'utf8').replace(/@import[^;]+;/g, '').replace(/@(custom-variant|plugin|source)[^;]+;/g, '');
const css = global + readFileSync('src/styles/stage.css', 'utf8');
const keys = Object.keys(story.steps);
const cells = keys.map((k) => {
  const hud = resolveFrame(story, k).hud.map((h) => `${h.label}: <b>${h.value}</b>`).join(' &nbsp; ');
  return `<figure><figcaption>${k} <small>${hud}</small></figcaption><div class="f">${renderToStaticMarkup(<Stage story={story} step={k} still />)}</div></figure>`;
});
const html = `<!doctype html><html data-theme="${theme === 'light' ? 'light' : 'dark'}"><style>${css}
body{margin:0;padding:12px;width:1560px;background:var(--paper);color:var(--ink);font-family:Anuphan,'Leelawadee UI',sans-serif}
main{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}figure{margin:0}figcaption{font-size:14px;height:22px;overflow:hidden}
.f{position:relative;height:425px;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--diorama-bg)}.f>*{position:absolute;inset:0;width:100%;height:100%}</style><main>${cells.join('')}</main></html>`;
const b = await chromium.launch();
const page = await b.newPage({ viewport: { width: 1584, height: 900 } });
await page.setContent(html);
await page.waitForTimeout(300);
await page.screenshot({ path: out, fullPage: true });
await b.close();
console.log(`${keys.length} pictures -> ${out}`);
