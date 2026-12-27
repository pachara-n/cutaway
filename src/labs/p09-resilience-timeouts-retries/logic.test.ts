import { describe, expect, it } from 'vitest';
import { simulateResilience } from './logic';

describe('p09-resilience-timeouts-retries logic', () => {
  it('shows cascading pool exhaustion when no timeout is configured', () => {
    const out = simulateResilience({ mode: 'no_timeout', sliderValue: 120, toggleOn: true });
    expect(out.hud.find((h) => h.label === 'Worker ค้าง')?.value).toBe('100%');
    expect(out.scene.nodes.some((n) => n.id === 'api' && n.fault)).toBe(true);
  });

  it('amplifies load during fixed retry storm and flags non-idempotent duplicate risk', () => {
    const storm = simulateResilience({ mode: 'fixed_retry', sliderValue: 80, toggleOn: false });
    expect(storm.hud.find((h) => h.label === 'โหลดปลายทาง')?.value).toBe('320 req/s');
    expect(storm.hud.find((h) => h.label === 'Idempotency')?.tone).toBe('fault');

    const jitter = simulateResilience({ mode: 'backoff_jitter', sliderValue: 80, toggleOn: true });
    expect(jitter.hud.find((h) => h.label === 'โหลดปลายทาง')?.value).toBe('100 req/s');
    expect(jitter.hud.find((h) => h.label === 'อัตราสำเร็จ')?.tone).toBe('hit');
  });

  it('fails fast with zero hung workers when circuit breaker is OPEN', () => {
    const cb = simulateResilience({ mode: 'circuit_breaker', sliderValue: 160, toggleOn: true });
    expect(cb.hud.find((h) => h.label === 'สถานะสวิตช์')?.value).toBe('OPEN');
    expect(cb.hud.find((h) => h.label === 'Worker ค้าง')?.value).toBe('0%');
  });
});
