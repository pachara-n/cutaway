import { describe, expect, it } from 'vitest';
import { simulateStateMachine } from './logic';

describe('p09-state-machines-domain-modeling logic', () => {
  it('computes exponential illegal state combinations in boolean soup vs zero in discriminated union', () => {
    const soup5 = simulateStateMachine({
      mode: 'boolean_soup',
      sliderValue: 5,
      toggleOn: true,
      stepIdx: 0,
    });
    const union = simulateStateMachine({
      mode: 'discriminated_union',
      sliderValue: 5,
      toggleOn: true,
      stepIdx: 2,
    });

    expect(soup5.hud[1]?.value).toBe('32 แบบ');
    expect(soup5.hud[2]?.value).toBe('26 แบบ!');
    expect(union.hud[0]?.value).toBe('0 แบบ!');
    expect(union.hud[0]?.tone).toBe('hit');
  });

  it('rejects invalid transitions with 409 in explicit FSM and guarantees single winner in atomic CAS transition', () => {
    const fsmBlocked = simulateStateMachine({
      mode: 'explicit_fsm',
      sliderValue: 4,
      toggleOn: true,
      stepIdx: 1,
    });
    const atomic = simulateStateMachine({
      mode: 'atomic_transition',
      sliderValue: 4,
      toggleOn: true,
      stepIdx: 3,
    });

    expect(fsmBlocked.hud[2]?.value).toContain('409');
    expect(fsmBlocked.scene.nodes.find((n) => n.id === 'shipped')?.fault).toBe(true);
    expect(atomic.hud[1]?.value).toBe('1 เส้นเท่านั้น');
    expect(atomic.hud[3]?.tone).toBe('hit');
  });
});
