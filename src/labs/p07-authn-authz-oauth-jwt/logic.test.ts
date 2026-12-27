import { describe, expect, it } from 'vitest';
import { simulateAuthFlow } from './logic';

describe('p07-authn-authz-oauth-jwt logic', () => {
  it('blocks immediately on stateful session revocation while stateless JWT leaves a TTL exposure window', () => {
    const sessionRevoked = simulateAuthFlow({
      mode: 'stateful_session',
      sliderValue: 30,
      toggleOn: true,
      stepIdx: 0,
    });
    const jwtRevoked = simulateAuthFlow({
      mode: 'jwt_revocation_gap',
      sliderValue: 30,
      toggleOn: true,
      stepIdx: 1,
    });

    expect(sessionRevoked.hud[0]?.value).toBe('0 วินาที');
    expect(jwtRevoked.hud[0]?.value).toContain('30');
    expect(jwtRevoked.hud[3]?.tone).toBe('fault');
    expect(jwtRevoked.scene.nodes.some((n) => n.fault)).toBe(true);
  });

  it('caps access TTL in refresh rotation and returns 403 on cross-owner IDOR attempts', () => {
    const rotated = simulateAuthFlow({
      mode: 'refresh_rotation',
      sliderValue: 45,
      toggleOn: true,
      stepIdx: 2,
    });
    const idorBlocked = simulateAuthFlow({
      mode: 'oauth_rbac_guard',
      sliderValue: 15,
      toggleOn: true,
      stepIdx: 3,
    });

    expect(rotated.hud[0]?.value).toBe('15 นาที');
    expect(rotated.captionTh).toContain('Family');
    expect(idorBlocked.hud[2]?.value).toBe('403 Forbidden');
    expect(idorBlocked.scene.nodes.find((n) => n.id === 'authz')?.fault).toBe(true);
  });
});
