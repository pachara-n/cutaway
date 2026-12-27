import { describe, expect, it } from 'vitest';
import { simulateRelease } from './logic';

describe('p11-cicd-and-release-strategies logic', () => {
  it('shows Canary limits blast radius far better than Big-Bang when v2 has a bug', () => {
    const bigBang = simulateRelease({ mode: 'big_bang', sliderValue: 10, toggleOn: true });
    const canary = simulateRelease({ mode: 'canary', sliderValue: 10, toggleOn: true });

    expect(bigBang.hud).toHaveLength(4);
    expect(canary.hud).toHaveLength(4);
    expect(bigBang.hud[1]!.value).toBe('100%');
    expect(canary.hud[1]!.value).toBe('10%');
    expect(canary.hud[0]!.value).toBe('0 วินาที');
  });

  it('captures Blue-Green 2x infra trade-off for sub-5s rollback and Rolling zero-downtime', () => {
    const bg = simulateRelease({ mode: 'blue_green', sliderValue: 50, toggleOn: true });
    const rolling = simulateRelease({ mode: 'rolling', sliderValue: 50, toggleOn: false });

    expect(bg.hud[2]!.value).toBe('< 5 วินาที');
    expect(bg.hud[3]!.value).toBe('2.0x');
    expect(rolling.hud[0]!.tone).toBe('hit');
    expect(rolling.hud[3]!.value).toBe('1.2x');
  });
});
