import { describe, expect, it } from 'vitest';
import { simulateLlm } from './logic';

describe('p12-how-llms-tokens-context-work logic', () => {
  it('shows dynamic timestamp prefix busts KV cache and spikes TTFT', () => {
    const hit = simulateLlm({ mode: 'kv_cache_hit', sliderValue: 40, toggleOn: false });
    const busted = simulateLlm({ mode: 'prefix_busted', sliderValue: 40, toggleOn: false });

    expect(hit.hud).toHaveLength(4);
    expect(busted.hud).toHaveLength(4);
    expect(hit.hud[1]!.value).toBe('90% HIT');
    expect(busted.hud[1]!.value).toBe('0% MISS');
    expect(busted.scene.nodes.some((n) => n.fault)).toBe(true);
  });

  it('increases token count for Thai text and lowers recall under context rot', () => {
    const en = simulateLlm({ mode: 'next_token', sliderValue: 20, toggleOn: false });
    const th = simulateLlm({ mode: 'next_token', sliderValue: 20, toggleOn: true });
    const rot = simulateLlm({ mode: 'context_rot', sliderValue: 120, toggleOn: false });

    expect(en.hud[2]!.value).toBe('20k');
    expect(th.hud[2]!.value).toBe('44k');
    expect(rot.hud[1]!.tone).toBe('fault');
  });
});
