import { describe, expect, it } from 'vitest';
import { simulateModularity } from './logic';

describe('p09-modularity-coupling-cohesion logic', () => {
  it('shows blast radius expanding in tight coupling vs isolated to 1 module in high cohesion', () => {
    const tight = simulateModularity({
      mode: 'tight_coupling',
      sliderValue: 5,
      toggleOn: true,
      stepIdx: 0,
    });
    const cohesive = simulateModularity({
      mode: 'high_cohesion',
      sliderValue: 5,
      toggleOn: true,
      stepIdx: 2,
    });

    expect(tight.hud[0]?.value).toBe('12 ไฟล์!');
    expect(tight.hud[0]?.tone).toBe('fault');
    expect(cohesive.hud[0]?.value).toBe('1 โมดูล');
    expect(cohesive.hud[0]?.tone).toBe('hit');
  });

  it('flags growing boolean flags in wrong abstraction and keeps 0 core edits in dependency inversion', () => {
    const wrong = simulateModularity({
      mode: 'wrong_abstraction',
      sliderValue: 4,
      toggleOn: true,
      stepIdx: 1,
    });
    const di = simulateModularity({
      mode: 'dependency_inversion',
      sliderValue: 4,
      toggleOn: true,
      stepIdx: 3,
    });

    expect(wrong.hud[0]?.value).toBe('7 ตัว!');
    expect(wrong.scene.nodes.find((n) => n.id === 'shared')?.fault).toBe(true);
    expect(di.hud[0]?.value).toBe('0 บรรทัด!');
    expect(di.hud[0]?.tone).toBe('hit');
  });
});
