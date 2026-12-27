import { describe, expect, it } from 'vitest';
import { simulateLinux } from './logic';

describe('p11-linux-processes-signals-ports logic', () => {
  it('maps SIGKILL to exit code 137 and drops in-flight requests', () => {
    const out = simulateLinux({ mode: 'sigkill_crash', sliderValue: 15, toggleOn: true });
    expect(out.hud.find((h) => h.label === 'Exit Code')?.value).toBe('137 (128+9)');
    expect(out.scene.nodes.some((n) => n.id === 'app' && n.fault)).toBe(true);
  });

  it('exits cleanly with code 0 on SIGTERM only when grace period is sufficient', () => {
    const shortGrace = simulateLinux({ mode: 'graceful_sigterm', sliderValue: 5, toggleOn: true });
    expect(shortGrace.hud.find((h) => h.label === 'Exit Code')?.tone).toBe('fault');

    const okGrace = simulateLinux({ mode: 'graceful_sigterm', sliderValue: 15, toggleOn: true });
    expect(okGrace.hud.find((h) => h.label === 'Exit Code')?.value).toBe('0 (สวย!)');
    expect(okGrace.hud.find((h) => h.label === 'เจอ 502')?.value).toBe('0 ราย');
  });

  it('distinguishes unreachable 127.0.0.1 loopback bind from reachable 0.0.0.0 bind', () => {
    const loopback = simulateLinux({ mode: 'bind_loopback', sliderValue: 15, toggleOn: false });
    expect(loopback.hud.find((h) => h.label === 'เข้าจากนอก')?.value).toBe('Refused!');

    const allIf = simulateLinux({ mode: 'bind_loopback', sliderValue: 15, toggleOn: true });
    expect(allIf.hud.find((h) => h.label === 'เข้าจากนอก')?.value).toBe('200 OK');
  });
});
