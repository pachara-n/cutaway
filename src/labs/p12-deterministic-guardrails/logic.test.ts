import { describe, expect, it } from 'vitest';
import { simulateGuardrails } from './logic';

describe('p12-deterministic-guardrails logic', () => {
  it('reduces escaped defects dramatically from no-fence to full 4-layer CI guardrails', () => {
    const noFence = simulateGuardrails({ mode: 'vibe_no_fence', sliderValue: 3, toggleOn: false });
    const fullCi = simulateGuardrails({ mode: 'integration_ci', sliderValue: 3, toggleOn: true });

    expect(noFence.hud).toHaveLength(4);
    expect(fullCi.hud).toHaveLength(4);
    expect(noFence.hud[0]!.tone).toBe('fault');
    expect(fullCi.hud[0]!.tone).toBe('hit');
    expect(fullCi.hud[2]!.value).toBe('4/4 ล็อกแน่น');
  });

  it('demonstrates the business logic blind spot even when CI is 100% green', () => {
    const missed = simulateGuardrails({ mode: 'business_blindspot', sliderValue: 3, toggleOn: false });
    const caught = simulateGuardrails({ mode: 'business_blindspot', sliderValue: 3, toggleOn: true });

    expect(missed.hud[0]!.value).toBe('เขียว 100%');
    expect(missed.hud[1]!.tone).toBe('fault');
    expect(caught.hud[1]!.tone).toBe('hit');
  });
});
