import { describe, expect, it } from 'vitest';
import { computeIncidentMetrics, simulateIncident } from './logic';

describe('p08 Incident Response and Mitigation simulation', () => {
  it('slashes error rate and impacted users rapidly via kill_switch and rollback vs prolonged outage', () => {
    const outage = computeIncidentMetrics('live_outage', 30, true);
    const killSwitch = computeIncidentMetrics('kill_switch', 30, true);
    const rollback = computeIncidentMetrics('rollback', 30, true);

    expect(outage.sloRecovered).toBe(false);
    expect(outage.errorRatePct).toBeGreaterThan(30);
    expect(killSwitch.sloRecovered).toBe(true);
    expect(rollback.sloRecovered).toBe(true);
    expect(killSwitch.impactedUsers).toBeLessThan(outage.impactedUsers);
    expect(rollback.errorRatePct).toBeLessThan(1);
  });

  it('tracks whether RCA evidence is preserved before recovery action', () => {
    const withEvidence = computeIncidentMetrics('rca_postmortem', 10, true);
    const withoutEvidence = computeIncidentMetrics('rca_postmortem', 10, false);

    expect(withEvidence.evidenceIntact).toBe(true);
    expect(withoutEvidence.evidenceIntact).toBe(false);
  });

  it('produces 4 HUD items and valid diorama scene spec', () => {
    const out = simulateIncident({ mode: 'rollback', sliderValue: 8, toggleOn: true, stepIdx: 2 });
    expect(out.hud).toHaveLength(4);
    expect(out.scene.nodes.length).toBeGreaterThanOrEqual(4);
    expect(out.codeSnippet).toBeDefined();
  });
});
