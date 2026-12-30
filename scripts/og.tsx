/**
 * Draws the share images: public/og-card.png for the site and public/og/<slug>.png for each lesson, from its cover picture.
 * Usage: npx tsx scripts/og.tsx [slug ...]   Run it again after changing a lesson's title or cover.
 */
import { mkdirSync, readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import heroStory from '../src/stories/p00-client-server-api-db';
import { Stage } from '../src/stage/Stage';
import type { Story } from '../src/stage/types';
import { loadAll } from './verify-content';

const css = readFileSync('src/styles/global.css', 'utf8').replace(/@import[^;]+;/g, '').replace(/@(custom-variant|plugin|source)[^;]+;/g, '') + readFileSync('src/styles/stage.css', 'utf8');
const face = (set: string, w: number, range: string) => `@font-face{font-family:Anuphan;font-weight:${w};unicode-range:${range};src:url(data:font/woff2;base64,${readFileSync(`node_modules/@fontsource/anuphan/files/anuphan-${set}-${w}-normal.woff2`).toString('base64')})}`;
const fonts = [400, 700].flatMap((w) => [face('thai', w, 'U+0E00-0E7F,U+200C-200D'), face('latin', w, 'U+0000-00FF,U+2010-2027')]).join('');
const logo = readFileSync('public/favicon.svg').toString('base64');
const card = (title: string, story: Story, step: string, size: number) => `<!doctype html><html lang="th" data-theme="dark"><style>${css}${fonts}
html{scrollbar-gutter:auto!important;overflow:hidden!important}body{margin:0;width:1200px;height:630px;background:var(--diorama-bg);color:var(--ink);font-family:Anuphan;display:grid;grid-template-columns:500px 700px;align-items:center;overflow:hidden}
section{padding-left:64px}img{width:52px;display:block}h1{margin:26px 0 0;font-size:${size}px;line-height:1.3;font-weight:700;text-wrap:balance}p{margin:20px 0 0;font-size:25px;line-height:1.6;color:var(--ink-2)}
.f{height:630px;padding-right:44px;box-sizing:border-box}.f>*{width:100%;height:100%}</style>
<section><img src="data:image/svg+xml;base64,${logo}"><h1>${title}</h1><p>Cutaway Studio</p></section>
<div class="f">${renderToStaticMarkup(<Stage story={story} step={step} still />)}</div></html>`;

const only = process.argv.slice(2);
const b = await chromium.launch();
const page = await b.newPage({ viewport: { width: 1200, height: 630 } });
const draw = async (html: string, path: string) => {
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(120);
  await sharp(await page.screenshot()).png({ palette: true, colours: 128, effort: 9 }).toFile(path);
};
if (!only.length) await draw(card('กดปุ่มเดียว<br>ข้างในเกิด<br>อะไรขึ้นบ้าง', heroStory, 'three-parts', 62), 'public/og-card.png');
mkdirSync('public/og', { recursive: true });
const { lessons, load } = await loadAll();
for (const [slug, data] of lessons) {
  if (only.length && !only.includes(slug)) continue;
  await draw(card(data.titleTh, (await load<Story>('stories', slug))!, data.cover, data.titleTh.length > 38 ? 44 : 50), `public/og/${slug}.png`);
}
await b.close();
