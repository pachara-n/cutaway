import { test, expect } from '@playwright/test';

test('Zero console/hydration errors across seeded home, curriculum, and all 3 flagship lessons', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));

  await page.addInitScript(() => {
    localStorage.setItem('cutaway:v1:prefs', JSON.stringify({ theme: 'dark', reducedMotion: false, stickyCramMode: false }));
    localStorage.setItem('cutaway:v1:streak', JSON.stringify({ schemaVersion: 1, activeDates: ['2026-12-26'] }));
  });

  for (const path of [
    '/',
    '/curriculum',
    '/learn/p06-indexing-deep-dive',
    '/learn/p04-request-lifecycle-e2e',
    '/learn/p01-concurrency-race-conditions',
  ]) {
    await page.goto(path, { waitUntil: 'networkidle' });
  }
  expect(errors).toEqual([]);
});

test('Cram Mode toggles cleanly and persists across ClientRouter navigation', async ({ page }) => {
  await page.goto('/learn/p06-indexing-deep-dive', { waitUntil: 'networkidle' });
  await page.locator('[data-cram-toggle]').click();
  await expect(page.locator('html')).toHaveAttribute('data-cram', 'true');
  await expect(page.locator('[data-view="cram"]')).toBeVisible();
  await expect(page.locator('[data-view="studio"]')).toBeHidden();

  await page.goto('/learn/p04-request-lifecycle-e2e', { waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('data-cram', 'true');
  await expect(page.locator('[data-view="cram"]')).toBeVisible();
});

test('WebGL context disposes cleanly across 5 back-and-forth 3D transitions', async ({ page }) => {
  const warnings: string[] = [];
  page.on('console', (msg) => {
    if (msg.text().includes('Too many active WebGL contexts')) warnings.push(msg.text());
  });
  for (let i = 0; i < 5; i++) {
    await page.goto('/learn/p06-indexing-deep-dive', { waitUntil: 'networkidle' });
    await page.goto('/learn/p04-request-lifecycle-e2e', { waitUntil: 'networkidle' });
  }
  expect(warnings).toEqual([]);
});

test('Branching Scenario and Rubric checkboxes persist across reload', async ({ page }) => {
  await page.goto('/learn/p06-indexing-deep-dive', { waitUntil: 'networkidle' });
  await expect(page.locator('[data-studio-ready="true"]')).toBeVisible();
  await page.getByRole('button', { name: /Step 6|Rubric/i }).first().click();
  const checkboxes = page.locator('input[type="checkbox"]');
  await checkboxes.nth(0).check();
  await checkboxes.nth(1).check();
  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.locator('[data-studio-ready="true"]')).toBeVisible();
  await page.getByRole('button', { name: /Step 6|Rubric/i }).first().click();
  await expect(page.locator('input[type="checkbox"]').nth(0)).toBeChecked();
  await expect(page.locator('input[type="checkbox"]').nth(1)).toBeChecked();
});
