import { describe, expect, it } from 'vitest';
import { simulateHttpEvolution } from './logic';

describe('p04-http-evolution logic', () => {
  it('shows HTTP/2 multiplexing faster than HTTP/1.1 on clean network', () => {
    const h1 = simulateHttpEvolution({
      mode: 'http1_hol',
      sliderValue: 0,
      toggleOn: false,
      stepIdx: 0,
    });
    const h2 = simulateHttpEvolution({
      mode: 'http2_mux',
      sliderValue: 0,
      toggleOn: false,
      stepIdx: 1,
    });

    expect(h1.hud[1]?.tone).toBe('fault');
    expect(h2.hud[1]?.tone).toBe('hit');
    expect(h2.hud[0]?.value).toBe('1 ท่อ TCP');
  });

  it('triggers TCP HoL fault on HTTP/2 under packet loss while HTTP/3 QUIC stays healthy', () => {
    const h2Loss = simulateHttpEvolution({
      mode: 'http2_mux',
      sliderValue: 0,
      toggleOn: true,
      stepIdx: 2,
    });
    const h3Loss = simulateHttpEvolution({
      mode: 'http3_quic',
      sliderValue: 0,
      toggleOn: true,
      stepIdx: 3,
    });

    expect(h2Loss.hud[1]?.tone).toBe('fault');
    expect(h2Loss.scene.nodes.some((n) => n.fault)).toBe(true);
    expect(h3Loss.hud[1]?.tone).toBe('hit');
    expect(h3Loss.scene.nodes.every((n) => !n.fault)).toBe(true);
  });

  it('keeps HUD labels <= 12 chars and metaSlots <= 8 chars', () => {
    const res = simulateHttpEvolution({
      mode: 'http3_quic',
      sliderValue: 0,
      toggleOn: false,
      stepIdx: 3,
    });

    expect(res.hud.every((h) => h.label.length <= 12)).toBe(true);
    for (const node of res.scene.nodes) {
      for (const slot of node.metaSlots ?? []) {
        expect(slot.length).toBeLessThanOrEqual(8);
      }
    }
  });
});
