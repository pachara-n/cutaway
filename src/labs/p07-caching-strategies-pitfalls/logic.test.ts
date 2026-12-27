import { describe, expect, it } from 'vitest';
import { simulateCacheBehavior } from './logic';

describe('p07-caching-strategies-pitfalls logic', () => {
  it('reduces DB queries from N to 1 when switching from stampede storm to singleflight + jitter', () => {
    const storm = simulateCacheBehavior({
      mode: 'stampede_storm',
      sliderValue: 1200,
      toggleOn: true,
      stepIdx: 2,
    });
    const protectedSim = simulateCacheBehavior({
      mode: 'singleflight_jitter',
      sliderValue: 1200,
      toggleOn: true,
      stepIdx: 3,
    });

    expect(storm.hud[1]?.value).toBe('1200 ครั้ง!');
    expect(storm.hud[2]?.tone).toBe('fault');
    expect(protectedSim.hud[1]?.value).toBe('1 ครั้ง!');
    expect(protectedSim.hud[3]?.tone).toBe('hit');
  });

  it('shows 0 DB queries on Cache-Aside hit and flags stale cache when invalidation is skipped', () => {
    const hit = simulateCacheBehavior({
      mode: 'cache_aside',
      sliderValue: 500,
      toggleOn: true,
      stepIdx: 0,
    });
    const stale = simulateCacheBehavior({
      mode: 'write_invalidation',
      sliderValue: 500,
      toggleOn: false,
      stepIdx: 1,
    });

    expect(hit.hud[2]?.value).toBe('0 ครั้ง');
    expect(stale.hud[1]?.tone).toBe('fault');
    expect(stale.scene.nodes.find((n) => n.id === 'redis')?.fault).toBe(true);
  });
});
