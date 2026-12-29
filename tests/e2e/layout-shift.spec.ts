import { expect, test, type Page } from '@playwright/test';

async function installClsObserver(page: Page) {
  await page.addInitScript(() => {
    (window as any).__clsEntries = [];
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as any[]) {
        (window as any).__clsEntries.push({
          value: entry.value,
          hadRecentInput: entry.hadRecentInput,
          sources: (entry.sources || []).map((s: any) => ({
            node: s.node ? s.node.tagName : null,
            inHeader: Boolean(s.node && s.node.closest && s.node.closest('header')),
          })),
        });
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
}

async function seedUserStorage(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem(
      'cutaway:v1:progress',
      JSON.stringify({
        schemaVersion: 1,
        lastActiveSlug: 'p06-indexing-deep-dive',
        lessons: {
          'p00-client-server-api-db': {
            status: 'mastered',
            checkedRubricIds: [],
            scenarioCompleted: true,
            lastVisitedAt: '2026-12-29T17:00:00.000Z',
            updatedAt: '2026-12-29T17:00:00.000Z',
          },
        },
      }),
    );
    localStorage.setItem(
      'cutaway:v1:prefs',
      JSON.stringify({
        schemaVersion: 1,
        theme: 'light',
        reducedMotion: false,
        stickyCramMode: false,
      }),
    );
  });
}

async function readCls(page: Page) {
  return page.evaluate(() => {
    const entries = (window as any).__clsEntries as Array<{
      value: number;
      hadRecentInput: boolean;
      sources: Array<{ node: string | null; inHeader: boolean }>;
    }>;
    const active = entries.filter((e) => !e.hadRecentInput);
    const total = active.reduce((sum, e) => sum + e.value, 0);
    const header = active
      .filter((e) => e.sources.some((s) => s.inHeader))
      .reduce((sum, e) => sum + e.value, 0);
    return { total, header, count: active.length };
  });
}

test.describe('Header and progress layout stability', () => {
  test('header and hero have near-zero CLS on cold load even with delayed webfonts', async ({ page }) => {
    await installClsObserver(page);
    await seedUserStorage(page);
    await page.route('**/*.woff2', async (route) => {
      await new Promise((r) => setTimeout(r, 120));
      await route.continue();
    });

    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);

    const cls = await readCls(page);
    expect(cls.header).toBe(0);
    expect(cls.total).toBeLessThan(0.001);
  });

  test('warm seeded reload causes zero CLS from progress hydration on home and lesson', async ({ page }) => {
    await installClsObserver(page);
    await seedUserStorage(page);

    await page.goto('/', { waitUntil: 'networkidle' });
    await page.reload({ waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);

    const homeCls = await readCls(page);
    expect(homeCls.header).toBe(0);
    expect(homeCls.total).toBe(0);
    await expect(page.locator('[data-start]')).toContainText('อ่านต่อ: Index');

    await page.goto('/learn/p00-client-server-api-db', { waitUntil: 'networkidle' });
    await page.reload({ waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);

    const learnCls = await readCls(page);
    expect(learnCls.header).toBe(0);
    expect(learnCls.total).toBe(0);
  });

  test('header nav geometry and scrollbar gutter remain stable across ClientRouter routes', async ({ page }) => {
    await seedUserStorage(page);
    await page.goto('/', { waitUntil: 'networkidle' });

    const gutter = await page.evaluate(() => getComputedStyle(document.documentElement).scrollbarGutter);
    expect(gutter).toContain('stable');

    const metrics = () =>
      page.evaluate(() => {
        const nav = document.querySelector('header nav')!.getBoundingClientRect();
        return { x: nav.x, w: nav.width };
      });

    const homeNav = await metrics();

    await page.click('[data-nav-learn]');
    await page.waitForURL('**/learn/**');
    const learnNav = await metrics();
    expect(Math.abs(learnNav.w - homeNav.w)).toBeLessThanOrEqual(1);
    expect(Math.abs(learnNav.x - homeNav.x)).toBeLessThanOrEqual(1);

    await page.click('header nav a[href="/practice"]');
    await page.waitForURL('**/practice**');
    const practiceNav = await metrics();
    expect(Math.abs(practiceNav.w - homeNav.w)).toBeLessThanOrEqual(1);
    expect(Math.abs(practiceNav.x - homeNav.x)).toBeLessThanOrEqual(1);
  });

  test('header never clips, overlaps, or drifts off-center across tablet and desktop viewports', async ({ page }) => {
    await seedUserStorage(page);
    for (const width of [768, 1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/learn/p00-client-server-api-db', { waitUntil: 'networkidle' });

      const box = await page.evaluate(() => {
        const header = document.querySelector('header')!;
        const left = header.children.item(0) as HTMLElement;
        const nav = header.children.item(1) as HTMLElement;
        const right = header.children.item(2) as HTMLElement;
        const lr = left.getBoundingClientRect();
        const nr = nav.getBoundingClientRect();
        const rr = right.getBoundingClientRect();
        return {
          headerOverflow: header.scrollWidth > header.clientWidth,
          brandClip: left.scrollWidth > left.clientWidth + 1,
          leftRightGap: nr.left - lr.right,
          navRightGap: rr.left - nr.right,
          centerOffset: Math.abs((nr.left + nr.right) / 2 - header.clientWidth / 2),
        };
      });

      expect(box.headerOverflow, `width=${width}`).toBe(false);
      expect(box.brandClip, `width=${width}`).toBe(false);
      expect(box.leftRightGap, `width=${width}`).toBeGreaterThanOrEqual(8);
      expect(box.navRightGap, `width=${width}`).toBeGreaterThanOrEqual(8);
      if (width >= 1024) {
        expect(box.centerOffset, `width=${width}`).toBeLessThanOrEqual(2);
      }
    }
  });
});
