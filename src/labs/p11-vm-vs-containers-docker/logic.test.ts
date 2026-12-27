import { describe, expect, it } from 'vitest';
import { simulateDocker } from './logic';

describe('p11-vm-vs-containers-docker logic', () => {
  it('shows container sharing kernel uses far less RAM and boots faster than VMs', () => {
    const vm = simulateDocker({ mode: 'vm_heavy', sliderValue: 4, toggleOn: true });
    const container = simulateDocker({ mode: 'container_shared', sliderValue: 4, toggleOn: true });

    expect(vm.hud).toHaveLength(4);
    expect(container.hud).toHaveLength(4);
    expect(vm.hud[0]!.tone).toBe('fault');
    expect(container.hud[0]!.tone).toBe('hit');
    expect(vm.scene.nodes.some((n) => n.fault)).toBe(true);
    expect(container.scene.nodes.some((n) => n.fault)).toBe(false);
  });

  it('catches Dockerfile layer cache invalidation and highlights non-root hardening', () => {
    const badCache = simulateDocker({ mode: 'layer_cache_miss', sliderValue: 3, toggleOn: false });
    const slimRoot = simulateDocker({ mode: 'multistage_slim', sliderValue: 3, toggleOn: false });
    const slimSafe = simulateDocker({ mode: 'multistage_slim', sliderValue: 3, toggleOn: true });

    expect(badCache.hud[1]!.value).toBe('25%');
    expect(slimSafe.hud[1]!.value).toBe('85%');
    expect(slimSafe.hud[2]!.value).toBe('115 MB');
    expect(slimRoot.hud[3]!.tone).toBe('warn');
    expect(slimSafe.hud[3]!.tone).toBe('hit');
  });
});
