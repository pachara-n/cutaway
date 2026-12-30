/** Draws the share image. Usage: npx tsx scripts/og.tsx */
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { chromium } from '@playwright/test';
import heroStory from '../src/stories/p00-client-server-api-db';
import { Stage } from '../src/stage/Stage';

const css = readFileSync('src/styles/global.css', 'utf8').replace(/@import[^;]+;/g, '').replace(/@(custom-variant|plugin|source)[^;]+;/g, '') + readFileSync('src/styles/stage.css', 'utf8');
const face = (set: string, w: number, range: string) => `@font-face{font-family:Anuphan;font-weight:${w};unicode-range:${range};src:url(data:font/woff2;base64,${readFileSync(`node_modules/@fontsource/anuphan/files/anuphan-${set}-${w}-normal.woff2`).toString('base64')})}`;
const fonts = [400, 700].flatMap((w) => [face('thai', w, 'U+0E00-0E7F,U+200C-200D'), face('latin', w, 'U+0000-00FF,U+2010-2027')]).join('');
const html = `<!doctype html><html data-theme="dark"><style>${css}${fonts}
body{margin:0;width:1200px;height:630px;background:var(--diorama-bg);color:var(--ink);font-family:Anuphan;display:grid;grid-template-columns:500px 700px;align-items:center;overflow:hidden}
section{padding-left:64px}img{width:52px;display:block}h1{margin:26px 0 0;font-size:62px;line-height:1.25;font-weight:700}p{margin:20px 0 0;font-size:25px;line-height:1.6;color:var(--ink-2)}
.f{height:630px}.f>*{width:100%;height:100%}</style>
<section><img src="data:image/svg+xml;base64,${readFileSync('public/favicon.svg').toString('base64')}"><h1>กดปุ่มทีเดียว<br>หลังบ้าน<br>ทำอะไรบ้าง</h1><p>Cutaway · พื้นฐานคนเขียนโค้ด<br>เรียนจากภาพ</p></section>
<div class="f">${renderToStaticMarkup(<Stage story={heroStory} step="three-parts" still />)}</div></html>`;
const b = await chromium.launch();
const page = await b.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
await page.screenshot({ path: 'public/og-card.png' });
await b.close();
