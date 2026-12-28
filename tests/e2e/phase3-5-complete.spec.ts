import { test, expect } from '@playwright/test';

const PHASE3_AND_4_SLUGS = [
  // 00. Foundations (new)
  'p00-client-server-api-db',
  'p00-napkin-math-junior',
  // Phase 3 (17 lessons)
  'p03-two-pointers',
  'p03-sliding-window',
  'p03-binary-search-and-answer',
  'p04-http-evolution',
  'p04-cors-cookies-sessions-tokens',
  'p05-browser-rendering-pipeline',
  'p05-browser-event-loop-microtasks',
  'p05-rendering-modes-hydration',
  'p06-sql-semantics-joins-windows',
  'p06-query-plans-explain',
  'p06-acid-isolation-levels',
  'p06-n-plus-one-and-pooling',
  'p07-api-design-idempotency',
  'p08-systematic-bug-triage',
  'p08-reading-stack-traces-waterfalls',
  'p08-three-pillars-observability',
  'p08-incident-response-mitigation',
  // Phase 4 (18 lessons)
  'p07-authn-authz-oauth-jwt',
  'p07-caching-strategies-pitfalls',
  'p07-message-queues-async-workers',
  'p07-load-balancing-scaling',
  'p09-modularity-coupling-cohesion',
  'p09-state-machines-domain-modeling',
  'p09-resilience-timeouts-retries',
  'p09-testing-strategy-pyramid',
  'p10-injection-sql-nosql-command',
  'p10-xss-and-csrf',
  'p10-broken-access-control-idor',
  'p11-linux-processes-signals-ports',
  'p11-vm-vs-containers-docker',
  'p11-cicd-and-release-strategies',
  'p12-how-llms-tokens-context-work',
  'p12-agent-loop-tool-calling-mcp',
  'p12-auditing-ai-generated-code',
  'p12-deterministic-guardrails',
];

test('All 35 Phase 3 & 4 lessons hydrate cleanly with zero console errors', async ({ page }) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));

  for (const slug of PHASE3_AND_4_SLUGS) {
    await page.goto(`/learn/${slug}`, { waitUntil: 'networkidle' });
    await expect(page.locator('[data-studio-ready="true"]')).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('Practice filters, Curriculum backup buttons, and mobile nav render cleanly', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/curriculum', { waitUntil: 'networkidle' });
  await expect(page.locator('[data-backup-export]')).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'เมนูมือถือ' })).toBeVisible();

  await page.goto('/practice', { waitUntil: 'networkidle' });
  await page.locator('[data-mode-filter="interview"]').click();
  await expect(page.locator('[data-practice-count]')).toBeVisible();
});
