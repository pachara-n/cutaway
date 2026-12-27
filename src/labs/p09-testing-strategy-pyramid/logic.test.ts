import { describe, expect, it } from 'vitest';
import { simulateTesting } from './logic';

describe('p09-testing-strategy-pyramid logic', () => {
  it('shows slow CI and flaky failures in ice-cream cone E2E-heavy strategy', () => {
    const out = simulateTesting({ mode: 'ice_cream', sliderValue: 200, toggleOn: true });
    expect(out.hud.find((h) => h.label === 'เวลารัน CI')?.tone).toBe('fault');
    expect(out.scene.nodes.some((n) => n.id === 'e2e' && n.fault)).toBe(true);
  });

  it('reveals that 100% coverage over-mocked tests still miss DB/API integration bugs', () => {
    const mocked = simulateTesting({ mode: 'over_mocked', sliderValue: 200, toggleOn: false });
    expect(mocked.hud.find((h) => h.label === 'Coverage')?.value).toBe('100%');
    expect(mocked.hud.find((h) => h.label === 'จับบั๊ก DB')?.tone).toBe('fault');

    const trophy = simulateTesting({ mode: 'trophy_balance', sliderValue: 200, toggleOn: true });
    expect(trophy.hud.find((h) => h.label === 'จับบั๊กจริง')?.value).toBe('91%');
    expect(trophy.hud.find((h) => h.label === 'โอกาส Flaky')?.value).toBe('2%');
  });

  it('improves mutation score when testing behavior instead of loose assertions', () => {
    const weak = simulateTesting({ mode: 'mutation_check', sliderValue: 200, toggleOn: false });
    const strong = simulateTesting({ mode: 'mutation_check', sliderValue: 200, toggleOn: true });
    expect(weak.hud.find((h) => h.label === 'Mutation')?.value).toBe('42%');
    expect(strong.hud.find((h) => h.label === 'Mutation')?.value).toBe('88%');
  });
});
