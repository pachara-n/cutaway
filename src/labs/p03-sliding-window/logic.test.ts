import { describe, expect, it } from 'vitest';
import { simulateSlidingWindow } from './logic';

describe('p03-sliding-window logic', () => {
  it('cuts operations from O(n*k) naive rescan to O(n) fixed window', () => {
    const naive = simulateSlidingWindow({
      mode: 'naive_rescan',
      sliderValue: 20,
      toggleOn: false,
      stepIdx: 0,
    });
    const fixed = simulateSlidingWindow({
      mode: 'fixed_window',
      sliderValue: 20,
      toggleOn: false,
      stepIdx: 1,
    });

    expect(naive.hud[0]?.value).toBe('O(n·k)');
    expect(naive.hud[0]?.tone).toBe('fault');
    expect(fixed.hud[0]?.value).toBe('O(n)');
    expect(fixed.hud[0]?.tone).toBe('hit');
  });

  it('detects monotonicity failure when negative numbers enter variable sliding window', () => {
    const neg = simulateSlidingWindow({
      mode: 'negative_pitfall',
      sliderValue: 10,
      toggleOn: false,
      stepIdx: 3,
    });

    expect(neg.hud[1]?.tone).toBe('fault');
    expect(neg.hud[3]?.value).toBe('Prefix+Map');
    expect(neg.scene.nodes.some((n) => n.fault)).toBe(true);
  });

  it('keeps variable window amortized O(n) with concise HUD labels', () => {
    const variable = simulateSlidingWindow({
      mode: 'variable_window',
      sliderValue: 10,
      toggleOn: false,
      stepIdx: 2,
    });

    expect(variable.hud[0]?.value).toBe('O(n)');
    expect(variable.hud.every((h) => h.label.length <= 12)).toBe(true);
  });
});
