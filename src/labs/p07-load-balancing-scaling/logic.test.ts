import { describe, expect, it } from 'vitest';
import { simulateLoadBalancing } from './logic';

describe('p07-load-balancing-scaling logic', () => {
  it('scales capacity linearly with instance count in stateless mode while exposing SPOF in vertical mode', () => {
    const verticalDown = simulateLoadBalancing({
      mode: 'vertical_limit',
      sliderValue: 1,
      toggleOn: true,
      stepIdx: 0,
    });
    const scale3 = simulateLoadBalancing({
      mode: 'stateless_scale_out',
      sliderValue: 3,
      toggleOn: true,
      stepIdx: 2,
    });
    const scale6 = simulateLoadBalancing({
      mode: 'stateless_scale_out',
      sliderValue: 6,
      toggleOn: true,
      stepIdx: 2,
    });

    expect(verticalDown.hud[1]?.tone).toBe('fault');
    expect(scale3.hud[1]?.value).toBe('1,500/s');
    expect(scale6.hud[1]?.value).toBe('3,000/s');
  });

  it('flags stateful traps behind LB and achieves zero-downtime failover via health checks', () => {
    const trap = simulateLoadBalancing({
      mode: 'stateful_trap',
      sliderValue: 2,
      toggleOn: false,
      stepIdx: 1,
    });
    const failover = simulateLoadBalancing({
      mode: 'health_check_failover',
      sliderValue: 4,
      toggleOn: true,
      stepIdx: 3,
    });

    expect(trap.scene.nodes.find((n) => n.id === 'appB')?.fault).toBe(true);
    expect(failover.hud[0]?.value).toBe('3/4 ตัว');
    expect(failover.hud[3]?.value).toBe('0 วินาที!');
    expect(failover.hud[3]?.tone).toBe('hit');
  });
});
