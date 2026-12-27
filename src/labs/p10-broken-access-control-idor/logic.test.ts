import { describe, expect, it } from 'vitest';
import { simulateIdor } from './logic';

describe('p10-broken-access-control-idor logic', () => {
  it('leaks another user invoice when ownership check is disabled and blocks it when enabled', () => {
    const leak = simulateIdor({ mode: 'idor_leak', sliderValue: 0, toggleOn: false });
    expect(leak.hud.find((h) => h.label === 'HTTP Status')?.value).toBe('200 OK');
    expect(leak.hud.find((h) => h.label === 'ข้อมูลคนอื่น')?.tone).toBe('fault');

    const safe = simulateIdor({ mode: 'idor_leak', sliderValue: 0, toggleOn: true });
    expect(safe.hud.find((h) => h.label === 'HTTP Status')?.value).toBe('403 / 404');
    expect(safe.hud.find((h) => h.label === 'ข้อมูลคนอื่น')?.tone).toBe('hit');
  });

  it('flags privilege escalation in mass assignment and confirms server authz + allowlist stops both', () => {
    const mass = simulateIdor({ mode: 'mass_assignment', sliderValue: 0, toggleOn: false });
    expect(mass.hud.find((h) => h.label === 'สิทธิ์ผู้ใช้')?.value).toBe('user → admin!');
    expect(mass.scene.nodes.some((n) => n.id === 'db' && n.fault)).toBe(true);

    const authz = simulateIdor({ mode: 'server_authz', sliderValue: 0, toggleOn: true });
    expect(authz.hud.find((h) => h.label === 'AuthZ รวม')?.tone).toBe('hit');
    expect(authz.scene.nodes.every((n) => !n.fault)).toBe(true);
  });
});
