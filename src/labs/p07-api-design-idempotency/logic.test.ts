import { describe, expect, it } from 'vitest';
import { simulateApiIdempotency } from './logic';

describe('p07-api-design-idempotency logic', () => {
  it('shows double-charge fault without Idempotency-Key and prevents it with DB UNIQUE guard', () => {
    const doubleCharge = simulateApiIdempotency({
      mode: 'double_charge',
      sliderValue: 50000,
      toggleOn: false,
      stepIdx: 0,
    });
    const guarded = simulateApiIdempotency({
      mode: 'idempotency_key',
      sliderValue: 50000,
      toggleOn: false,
      stepIdx: 1,
    });

    expect(doubleCharge.hud[0]?.tone).toBe('fault');
    expect(doubleCharge.scene.nodes.some((n) => n.fault)).toBe(true);
    expect(guarded.hud[0]?.tone).toBe('hit');
    expect(guarded.hud[1]?.value).toBe('DB UNIQUE');
  });

  it('contrasts offset pagination drift and slowdown against constant-time cursor pagination', () => {
    const offset = simulateApiIdempotency({
      mode: 'offset_drift',
      sliderValue: 100000,
      toggleOn: false,
      stepIdx: 2,
    });
    const cursor = simulateApiIdempotency({
      mode: 'cursor_tiebreaker',
      sliderValue: 100000,
      toggleOn: false,
      stepIdx: 3,
    });

    expect(offset.hud[2]?.tone).toBe('fault');
    expect(cursor.hud[1]?.value).toBe('4 ms คงที่');
    expect(cursor.hud[3]?.value).toBe('(ts, id)');
  });

  it('keeps HUD labels <= 12 chars and metaSlots <= 8 chars across modes', () => {
    const res = simulateApiIdempotency({
      mode: 'cursor_tiebreaker',
      sliderValue: 50000,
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
