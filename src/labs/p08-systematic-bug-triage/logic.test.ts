import { describe, expect, it } from 'vitest';
import { computeTriageMetrics, simulateTriage } from './logic';

describe('p08 Systematic Bug Triage simulation', () => {
  it('cuts remaining suspect layers and pinpoint time sharply with Binary Search isolation', () => {
    const binary = computeTriageMetrics('reverse_isolation', 15, true);
    const random = computeTriageMetrics('reverse_isolation', 15, false);

    expect(binary.remainingLayers).toBe(1);
    expect(binary.remainingLayers).toBeLessThan(random.remainingLayers);
    expect(binary.minutesToPinpoint).toBeLessThan(random.minutesToPinpoint);
  });

  it('correlates recent deploy within 25 minutes and captures evidence in repro_evidence mode', () => {
    const freshDeploy = computeTriageMetrics('recent_deploy', 10, true);
    const oldDeploy = computeTriageMetrics('recent_deploy', 50, true);
    const evidence = computeTriageMetrics('repro_evidence', 15, true);

    expect(freshDeploy.deployCorrelated).toBe(true);
    expect(oldDeploy.deployCorrelated).toBe(false);
    expect(evidence.evidenceCaptured).toBe(true);
  });

  it('returns valid diorama scene and 4 HUD chips', () => {
    const out = simulateTriage({ mode: 'blast_radius', sliderValue: 20, toggleOn: true, stepIdx: 0 });
    expect(out.hud).toHaveLength(4);
    expect(out.scene.viewBox).toEqual([38, 30, 730, 390]);
    expect(out.scene.nodes.length).toBeGreaterThanOrEqual(4);
  });
});
