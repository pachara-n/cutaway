import { describe, expect, it } from 'vitest';
import { simulateAudit } from './logic';

describe('p12-auditing-ai-generated-code logic', () => {
  it('reduces N+1 queries and stops race condition when audited fix is toggled on', () => {
    const raw = simulateAudit({ mode: 'race_and_n1', sliderValue: 50, toggleOn: false });
    const fixed = simulateAudit({ mode: 'race_and_n1', sliderValue: 50, toggleOn: true });

    expect(raw.hud).toHaveLength(4);
    expect(fixed.hud).toHaveLength(4);
    expect(raw.hud[0]!.value).toBe('51 ครั้ง');
    expect(fixed.hud[0]!.value).toBe('2 ครั้ง');
    expect(raw.scene.nodes.some((n) => n.fault)).toBe(true);
    expect(fixed.scene.nodes.some((n) => n.fault)).toBe(false);
  });

  it('catches IDOR and over-mocked false-green tests in raw AI code', () => {
    const idor = simulateAudit({ mode: 'idor_security', sliderValue: 50, toggleOn: false });
    const mockRaw = simulateAudit({ mode: 'over_mocked', sliderValue: 50, toggleOn: false });
    const mockFixed = simulateAudit({ mode: 'over_mocked', sliderValue: 50, toggleOn: true });

    expect(idor.hud[1]!.tone).toBe('fault');
    expect(mockRaw.hud[2]!.tone).toBe('fault');
    expect(mockFixed.hud[2]!.tone).toBe('hit');
  });
});
