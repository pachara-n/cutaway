import { expect, test, type Page } from '@playwright/test';

const LESSON = '/learn/p02-hash-tables-collisions';
const ready = (page: Page) => expect(page.locator('[data-reader-ready]')).toBeVisible();

test('main pages load without console errors, on desktop and phone', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  for (const size of [{ width: 1440, height: 900 }, { width: 375, height: 812 }]) {
    await page.setViewportSize(size);
    for (const path of ['/', LESSON, '/practice', '/practice/p07-homework-night', '/cheatsheets', '/cheatsheets/p02', '/plan', '/fix', '/words', '/lab', '/lab/seats', '/lab/retry', '/lab/indexes', '/lab/frozen', '/lab/growth', '/lab/payment', '/lab/page-load']) {
      await page.goto(path, { waitUntil: 'networkidle' });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${path} scrolls sideways at ${size.width}`).toBeLessThanOrEqual(0);
    }
  }
  expect(errors).toEqual([]);
});

test('a lesson can be read to the end with the keyboard and is then marked as read', async ({ page }) => {
  await page.goto(LESSON);
  await ready(page);
  const total = await page.locator('.rd-rail li').count();
  for (let i = 1; i < total; i++) await page.keyboard.press('ArrowRight');
  await expect(page.locator('.rd-bullets li').first()).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`#${total}$`));
  expect(await page.evaluate(() => localStorage.getItem('cutaway:v1:progress'))).toContain('p02-hash-tables-collisions');
  await page.reload();
  await ready(page);
  await expect(page.locator('.rd-rail li[data-state="now"]')).toHaveCount(1);
  await expect(page.locator('.rd-bullets li').first()).toBeVisible();
});

test('a read mark can be undone, one lesson at a time or all at once', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(LESSON);
  await ready(page);
  const total = await page.locator('.rd-rail li').count();
  for (let i = 1; i < total; i++) await page.keyboard.press('ArrowRight');
  const mark = page.locator('.rd-read');
  const tick = page.locator('[data-tick="p02-hash-tables-collisions"]');
  await expect(tick).toHaveAttribute('aria-pressed', 'true');
  await mark.click();
  await expect(tick).toHaveAttribute('aria-pressed', 'false');
  await page.reload();
  await ready(page);
  await expect(mark).toHaveAttribute('aria-pressed', 'false');
  await tick.click();
  await expect(mark).toHaveAttribute('aria-pressed', 'true');
  const clear = page.locator('[data-clear]');
  await clear.click();
  await expect(tick).toHaveAttribute('aria-pressed', 'false');
  await clear.click();
  await expect(tick).toHaveAttribute('aria-pressed', 'true');
});

test('a wrong answer shows what happens and another one can be tried', async ({ page }) => {
  await page.goto('/practice/p05-ticket-button');
  await expect(page.locator('[data-practice-ready]')).toBeVisible();
  const choices = page.locator('.pr-choice');
  for (let i = 0; i < await choices.count(); i++) {
    await choices.nth(i).click();
    await expect(page.locator('.pr-fb')).toBeVisible();
  }
});

test('search finds a step and opens it', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.keyboard.press('Control+k');
  await page.locator('#search-q').fill('hash');
  await expect(page.locator('#search-list a').first()).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/learn\/p02-hash/);
});

test('one Escape closes the search even with text in it', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.keyboard.press('Control+k');
  await page.locator('#search-q').fill('git');
  await page.keyboard.press('Escape');
  await expect(page.locator('#search')).not.toHaveAttribute('open');
});

test('printing uses light colours and then goes back', async ({ page }) => {
  await page.goto('/cheatsheets/p00', { waitUntil: 'networkidle' });
  const theme = page.locator('html');
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  await expect(theme).toHaveAttribute('data-theme', 'light');
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await expect(theme).toHaveAttribute('data-theme', 'dark');
});

test('theme choice survives moving to another page', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.locator('[data-theme-toggle]').first().click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.goto('/practice');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('text can be read without JavaScript', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto(LESSON);
  await expect(page.locator('.rd-step h2')).toBeVisible();
  await expect(page.locator('.rd-stage > svg, .rd-stage svg[role="group"]').first()).toBeVisible();
});

test('the enlarged picture fills a phone screen and can be zoomed', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await page.goto('/learn/p04-request-lifecycle-e2e#3');
  await page.locator('[data-reader-ready]').waitFor();
  await page.getByLabel('ขยายภาพ').click();
  const box = (await page.locator('.rd-stage').boundingBox())!;
  expect([box.x, box.y, box.width, box.height]).toEqual([0, 0, 390, 844]);
  await expect(page.locator('.rd-foot')).toBeHidden();
  await page.getByLabel('ซูมเข้า').click();
  expect(await page.locator('.rd-pan').evaluate((el) => el.scrollWidth)).toBeGreaterThan(700);
  await page.getByLabel('ย่อภาพ').click();
  await expect(page.locator('.rd-foot')).toBeVisible();
  await context.close();
});

test('a practice picture can be enlarged on a phone, and tapping an answer returns to the question', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await page.goto('/practice/p05-lost-on-the-bus');
  await expect(page.locator('[data-practice-ready]')).toBeVisible();
  await page.getByLabel('ขยายภาพ').click();
  const box = (await page.locator('.rd-stage').boundingBox())!;
  expect([box.x, box.y, box.width, box.height]).toEqual([0, 0, 390, 844]);
  await page.getByText('button:focus {').click();
  await expect(page.locator('.pr-fb[data-mood="good"]')).toBeVisible();
  await expect(page.locator('.rd-stage[data-full]')).toHaveCount(0);
  await context.close();
});

test('the next step brings the picture back into view on a phone', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await page.goto('/learn/p04-request-lifecycle-e2e#2');
  await page.locator('[data-reader-ready]').waitFor();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.locator('.rd-foot [data-next]').click();
  await expect.poll(async () => (await page.locator('.rd-stage').boundingBox())!.y).toBeGreaterThanOrEqual(60);
  await context.close();
});

test('the fix page narrows a problem down to one layer, and an earlier answer can be changed', async ({ page }) => {
  await page.goto('/fix');
  await page.getByRole('button', { name: 'ช้า หรือหมุนไม่หยุด' }).click();
  await page.getByRole('button', { name: 'รอเซิร์ฟเวอร์ตอบ' }).click();
  await page.getByRole('button', { name: 'มีคำสั่งเดียวที่ใช้เวลานาน' }).click();
  await expect(page.locator('.fx-c:visible h2')).toHaveText('ฐานข้อมูลอ่านมากกว่าที่ใช้');
  await expect(page.locator('.cx-layer:not([data-out])')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('.fx-c:visible h2')).toHaveText('ฐานข้อมูลอ่านมากกว่าที่ใช้');
  await page.locator('.fx-trail button').nth(1).click();
  await expect(page.locator('.fx-q:visible h2')).toHaveText('เวลาส่วนใหญ่หมดไปกับอะไร');
  await page.goto('/fix#slow.waiting.slow-query');
  await page.locator('.fx-go:visible').click();
  await expect(page).toHaveURL(/p06-query-plans-explain#/);
  await page.goto('/fix#slow.waiting.slow-query');
  await page.locator('.fx-lab:visible').click();
  await expect(page).toHaveURL(/\/lab\/indexes$/);
});

test('the plan page shows the questions of one feature, lights up a layer and copies a checklist', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/plan#booking');
  await expect(page.locator('[data-feature]:visible h2')).toHaveText('จองคิวหรือที่นั่ง');
  const q = page.locator('[data-feature="booking"] details', { hasText: 'ใครได้' });
  await q.locator('summary').click();
  await expect(page.locator('.cx-layer[data-on]')).toHaveAttribute('data-layer', 'data');
  await page.locator('[data-copy]').click();
  await expect(page.locator('[data-copy]')).toHaveText('คัดลอกแล้ว');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('- [ ] ฐานข้อมูล: สองคนกดที่เดียวกันพร้อมกัน ใครได้');
  await page.getByRole('button', { name: 'ล็อกอิน', exact: true }).click();
  await expect(page).toHaveURL(/#login$/);
  await expect(page.locator('.cx-layer[data-on]')).toHaveCount(0);
});

test('the words page finds a word and leads to the step that shows it', async ({ page }) => {
  await page.goto('/words');
  await page.locator('#word-q').fill('hydra');
  await expect(page.locator('[data-word]:visible')).toHaveCount(1);
  await page.locator('[data-word]:visible a').click();
  await expect(page).toHaveURL(/p05-rendering-modes-hydration#/);
});

test('a lesson can play by itself and stops when the reader takes over', async ({ page }) => {
  await page.clock.install();
  await page.goto(LESSON);
  await ready(page);
  const now = page.locator('.rd-rail li[data-state="now"] i');
  await page.getByRole('button', { name: 'เล่นต่อเอง' }).click();
  await page.clock.runFor(33_000);
  await expect(now).not.toHaveText('1');
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('button', { name: 'เล่นต่อเอง' })).toBeVisible();
  const at = await now.textContent();
  await page.clock.runFor(70_000);
  await expect(now).toHaveText(at!);
});

test('the load lab rejects an answer that is fast but stale, then accepts the right one', async ({ page }) => {
  await page.goto('/lab');
  await expect(page.locator('[data-lab-page][data-ready]')).toBeVisible();
  await expect(page.locator('[data-ms]')).toHaveText('1,290 ms');
  await page.getByRole('button', { name: '5 นาที' }).click();
  await expect(page.locator('[data-why]')).toContainText('นานกว่าที่โจทย์ยอมรับ');
  await page.getByRole('button', { name: 'ไม่จำ' }).click();
  await page.getByRole('button', { name: 'มี', exact: true }).click();
  await expect(page.locator('[data-win]')).toBeVisible();
  await expect(page.locator('.lb-dot').first()).toBeAttached();
  await page.locator('[data-win-link]').click();
  await expect(page).toHaveURL(/p06-indexing-deep-dive#/);
});

test('the last-seat lab oversells when both read first, and a lock makes the second person wait', async ({ page }) => {
  await page.goto('/lab/seats');
  await page.locator('[data-seats][data-ready]').waitFor();
  const a = page.locator("[data-go='a']"), b = page.locator("[data-go='b']");
  for (const x of [a, b, a, b]) await x.click();
  await expect(page.locator('[data-say]')).toContainText('ขายไปสองครั้ง');
  await expect(page.locator("[data-orders='naive'] [data-order='abab'] [data-res]")).toHaveText('ขายซ้ำ');
  await page.locator("[data-pick='lock']").click();
  await a.click();
  await expect(b).toHaveAttribute('aria-disabled', 'true');
  await page.locator("[data-orders='lock'] [data-order='bbaa']").click();
  await expect(page.locator('[data-say]')).toContainText('ขายครั้งเดียวถูกต้อง', { timeout: 8000 });
});

test('the index lab opens fewer pages with the right indexes, and one pair meets every target', async ({ page }) => {
  await page.goto('/lab/indexes');
  await page.locator('[data-ix][data-ready]').waitFor();
  const cost = page.locator("[data-query='mintWeek'] [data-cost]");
  await expect(cost).toHaveText('240 หน้า');
  await page.locator("[data-index='customer']").click();
  await expect(cost).toHaveText('16 หน้า');
  await page.locator("[data-index='customer']").click();
  for (const id of ['date', 'both']) await page.locator(`[data-index='${id}']`).click();
  await expect(cost).toHaveText('4 หน้า');
  await expect(page.locator('[data-say]')).toContainText('ครบทุกเป้า');
  await page.locator("[data-query='week']").click();
  await expect(page.locator('.ix-rig > .ix-pg[data-on]')).toHaveCount(10);
});

test('the frozen-page lab really freezes for the all-at-once job and not for the worker', async ({ page }) => {
  await page.goto('/lab/frozen');
  await page.locator('[data-fz][data-ready]').waitFor();
  for (const [way, mood] of [['all', 'bad'], ['worker', 'good']]) {
    await page.locator(`[data-run='${way}']`).click();
    await expect(page.locator(`[data-row='${way}'] [data-res]`)).toHaveAttribute('data-mood', mood!, { timeout: 9000 });
  }
  await page.locator('[data-tap]').click();
  await expect(page.locator('[data-count]')).toHaveText('1');
});

test('the growth lab times all three ways and fills the table', async ({ page }) => {
  await page.goto('/lab/growth');
  await page.locator('[data-gw][data-ready]').waitFor();
  for (const n of [100, 10000]) {
    await page.locator(`[data-size='${n}']`).click();
    await expect(page.locator(`[data-tr='${n}'] td`)).toHaveText([/ms|วินาที/, /ms|วินาที/, /ms|วินาที/]);
    await expect(page.locator(`[data-size='${n}']`)).toHaveAttribute('aria-disabled', 'false');
  }
  await expect(page.locator("[data-tr='1000'] td").first()).toHaveText('-');
});

test('the first step of a lesson is readable before any script runs', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(LESSON);
  await expect(page.locator('.rd-step h2')).toBeVisible();
  expect(await page.locator('.rd-step > *').evaluateAll((els) => els.map((e) => getComputedStyle(e).animationName))).toEqual(expect.not.arrayContaining(['guide-in']));
  await context.close();
});

test('a phone held sideways shows picture, words and the next button on one screen', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto(LESSON);
  await page.waitForSelector('[data-reader-ready]');
  for (const part of ['.rd-stage', '.rd-step h2', '.rd-next']) await expect(page.locator(part).first()).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(0);
});

test('the retry lab stays overloaded until people wait random times', async ({ page }) => {
  await page.goto('/lab/retry');
  await page.waitForSelector('[data-rt][data-ready]');
  await expect(page.locator('[data-recovery]')).toHaveText('ยังไม่ทัน');
  await page.getByRole('button', { name: 'นานขึ้นและสุ่ม' }).click();
  await expect(page.locator('[data-recovery]')).toContainText('วินาทีหลังกลับมา');
  await expect(page.locator('.rt-say')).toHaveAttribute('data-mood', 'good');
});

test('the payment lab charges twice after a lost answer, and once with a key', async ({ page }) => {
  await page.goto('/lab/payment');
  await page.locator('[data-py][data-ready]').waitFor();
  const button = page.locator('[data-pay]');
  for (const [key, money] of [['0', '฿780'], ['1', '฿390']]) {
    await page.locator(`[data-key='${key}']`).click();
    await button.click();
    await expect(page.locator('[data-status]')).toContainText('ไม่สำเร็จ');
    await button.click();
    await expect(page.locator('[data-status]')).toHaveText('จ่ายสำเร็จ');
    await expect(page.locator('[data-money]')).toHaveText(money!);
  }
});

test('on a phone, tapping an object moves in on it and tapping beside it moves back', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn/p00-client-server-api-db');
  await page.locator('[data-reader-ready]').waitFor();
  const scale = () => page.evaluate(() => document.querySelector<SVGGElement>('.rd-stage .st-camera')!.getScreenCTM()!.a);
  await page.waitForTimeout(900);
  const before = await scale();
  await page.locator('.rd-stage .st-actor[role=button]').first().click();
  await expect.poll(scale).toBeGreaterThan(before * 1.4);
  await page.locator('.rd-pan').click({ position: { x: 20, y: 20 } });
  await expect.poll(scale).toBeCloseTo(before, 2);
});

test('on a phone, the reply to an answer is brought into view', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/practice/p07-homework-night');
  await page.locator('[data-practice-ready]').waitFor();
  await page.locator('.pr-choice').first().click();
  await expect(page.locator('.pr-fb')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.pr-go')).toBeInViewport({ ratio: 1 });
});

test('search does not take a word for part of another one', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Control+k');
  await page.locator('#search-q').fill('ช้า');
  await expect(page.locator('#search-list a').first()).toBeVisible();
  await expect(page.locator('#search-list')).not.toContainText('คีย์หลุดไปกับโค้ด');
});

test('the page-load lab shows a big picture arriving last, and shrinking it helps', async ({ page }) => {
  await page.goto('/lab/page-load');
  await page.locator('[data-page-lab][data-ready]').waitFor();
  await expect(page.locator('[data-phone]')).toHaveAttribute('data-menu', '', { timeout: 8000 });
  await expect(page.locator('[data-phone]')).toHaveAttribute('data-image', '', { timeout: 8000 });
  await page.getByRole('button', { name: 'ย่อแล้ว' }).click();
  await expect(page.locator('[data-was-seen]')).toHaveText('เท่าเดิม');
  await expect(page.locator('[data-was-done]')).toContainText('เร็วขึ้น');
});

test('the starting route on the home page marks what has been read and opens the next lesson', async ({ page }) => {
  await page.addInitScript(() => {
    const at = '2026-01-01T00:00:00.000Z';
    localStorage.setItem('cutaway:v1:progress', JSON.stringify({
      schemaVersion: 1,
      lastActiveSlug: 'p00-client-server-api-db',
      lessons: { 'p00-client-server-api-db': { status: 'mastered', checkedRubricIds: [], scenarioCompleted: false, lastVisitedAt: at, updatedAt: at } },
    }));
  });
  await page.goto('/');
  const route = page.locator('.route a');
  await expect(route).toHaveCount(5);
  await expect(route.nth(0)).toHaveAttribute('data-done', 'true');
  await expect(route.nth(1)).toHaveAttribute('data-done', 'false');
  await route.nth(1).click();
  await expect(page).toHaveURL(/p04-request-lifecycle-e2e/);
  await page.goto('/learn/p04-request-lifecycle-e2e#15');
  await expect(page.locator('[data-route]')).toHaveAttribute('href', '/learn/p05-where-state-lives');
  await page.goto('/learn/p07-api-design-idempotency#15');
  await expect(page.locator('[data-route]')).toHaveAttribute('href', '/practice');
});
