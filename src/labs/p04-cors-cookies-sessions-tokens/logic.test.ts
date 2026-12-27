import { describe, expect, it } from 'vitest';
import { simulateCorsCookies } from './logic';

describe('p04-cors-cookies-sessions-tokens logic', () => {
  it('blocks cross-origin response read under SOP when CORS headers are missing', () => {
    const sop = simulateCorsCookies({
      mode: 'sop_block',
      sliderValue: 0,
      toggleOn: false,
      stepIdx: 0,
    });

    expect(sop.hud[2]?.tone).toBe('fault');
    expect(sop.scene.nodes.some((n) => n.fault)).toBe(true);
  });

  it('rejects wildcard Access-Control-Allow-Origin when credentials are included', () => {
    const bug = simulateCorsCookies({
      mode: 'wildcard_cred_bug',
      sliderValue: 0,
      toggleOn: true,
      stepIdx: 3,
    });

    expect(bug.hud[0]?.value).toContain('*');
    expect(bug.hud[0]?.tone).toBe('fault');
    expect(bug.hud[2]?.tone).toBe('fault');
  });

  it('marks HttpOnly + Secure + SameSite cookies healthy with valid label and slot lengths', () => {
    const flags = simulateCorsCookies({
      mode: 'cookie_flags',
      sliderValue: 0,
      toggleOn: false,
      stepIdx: 2,
    });

    expect(flags.hud.every((h) => h.tone === 'hit')).toBe(true);
    expect(flags.hud.every((h) => h.label.length <= 12)).toBe(true);
    for (const node of flags.scene.nodes) {
      for (const slot of node.metaSlots ?? []) {
        expect(slot.length).toBeLessThanOrEqual(8);
      }
    }
  });
});
