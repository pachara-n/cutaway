import { test, expect } from '@playwright/test';

const PHASE2_SLUGS = [
  'p01-memory-stack-heap',
  'p01-data-representation-utf8-floats',
  'p01-process-vs-thread',
  'p01-event-loop-vs-thread-pool',
  'p02-big-o-intuition',
  'p02-arrays-linked-lists-cache',
  'p02-hash-tables-collisions',
  'p02-trees-bst-btree-trie',
  'p04-tcp-vs-udp',
  'p04-tls-https-handshake',
  'p06-db-paradigms-storage',
  'p10-hashing-encryption-encoding',
];

test('All 12 Phase 2 Foundation Pack lessons hydrate cleanly with zero console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('/curriculum/os-runtime', { waitUntil: 'networkidle' });
  await page.goto('/practice', { waitUntil: 'networkidle' });

  for (const slug of PHASE2_SLUGS) {
    await page.goto(`/learn/${slug}`, { waitUntil: 'networkidle' });
    await expect(page.locator('[data-studio-ready="true"]')).toBeVisible();
  }
  expect(errors).toEqual([]);
});
