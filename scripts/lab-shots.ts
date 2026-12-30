/**
 * Photographs the 3D scene of each lab, in both themes, for the cards on the home and Practice pages: public/labs/<id>-<theme>.webp, and a smaller -s.webp for small screens
 * Usage: start the dev server, then npx tsx scripts/lab-shots.ts [base url] [lab id ...]   Run it again after changing a lab's scene.
 */
import { mkdirSync } from 'node:fs';
import { chromium, type Page } from '@playwright/test';
import sharp from 'sharp';

const base = process.argv[2] ?? 'http://localhost:4390';
const press = async (p: Page, ...targets: string[]) => { for (const t of targets) await p.click(t); };

const LABS: { id: string; path: string; scene: string; pose: (p: Page) => Promise<void> }[] = [
  { id: 'system', path: '/lab', scene: '.cx-scene', pose: async (p) => { await press(p, '[data-srv="1"]', '[data-srv="1"]'); await p.waitForTimeout(900); } },
  { id: 'seats', path: '/lab/seats', scene: '.se-scene', pose: async (p) => { await press(p, "[data-go='a']", "[data-go='b']"); await p.waitForTimeout(1200); } },
  { id: 'indexes', path: '/lab/indexes', scene: '.ix-scene', pose: async (p) => { await press(p, "[data-index='customer']", "[data-index='date']", "[data-index='both']", "[data-query='mint']"); await p.waitForTimeout(2200); } },
  { id: 'frozen', path: '/lab/frozen', scene: '.fz-scene', pose: async (p) => { await p.evaluate(() => { for (let i = 0; i < 8; i++) document.querySelector<HTMLElement>('[data-tap]')!.click(); }); await p.waitForTimeout(950); } },
  { id: 'growth', path: '/lab/growth', scene: '.gw-scene', pose: async (p) => { await press(p, "[data-size='100000']"); await p.waitForTimeout(1700); } },
  { id: 'payment', path: '/lab/payment', scene: '.py-scene', pose: async (p) => { await press(p, '[data-pay]'); await p.waitForTimeout(1900); } },
  { id: 'retry', path: '/lab/retry', scene: '.rt-scene', pose: async (p) => { await press(p, "[data-value='longer']"); await p.waitForTimeout(3600); } },
  { id: 'page-load', path: '/lab/page-load', scene: '.pl-scene', pose: async (p) => { await p.waitForTimeout(1500); } },
];

mkdirSync('public/labs', { recursive: true });
const browser = await chromium.launch();
const only = process.argv.slice(3);
for (const lab of LABS.filter((l) => !only.length || only.includes(l.id))) for (const theme of ['dark', 'light']) {
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 2 });
  await page.goto(base + lab.path, { waitUntil: 'networkidle' });
  await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
  await lab.pose(page);
  // Visibility is inherited, so only the scene stays, on a clear background
  await page.addStyleTag({ content: `html, body { background: transparent !important; } body { visibility: hidden !important; } ${lab.scene} { visibility: visible; } .gw-tag { visibility: hidden; } * { overflow: visible !important; }` });
  const shot = await page.screenshot({ omitBackground: true });
  const cut = await sharp(shot).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 12 }).toBuffer();
  const info = await sharp(cut).resize(640, 380, { fit: 'inside' }).webp({ quality: 84 }).toFile(`public/labs/${lab.id}-${theme}.webp`);
  await sharp(cut).resize(480, 285, { fit: 'inside' }).webp({ quality: 82 }).toFile(`public/labs/${lab.id}-${theme}-s.webp`);
  console.log(lab.id, theme, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)} KB`);
  await page.close();
}
await browser.close();
