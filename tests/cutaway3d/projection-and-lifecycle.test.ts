import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { projectWorldToScreen } from '@/lib/cutaway3d/labels3d';
import { createGlassNode } from '@/lib/cutaway3d/glassNode';
import { createOpticalPipe } from '@/lib/cutaway3d/opticalPipe';
import { createCutawayDiskPlatter, createServerBlade } from '@/lib/cutaway3d/hardwareParts';

describe('cutaway3d pure helpers', () => {
  it('projects origin at center of viewport', () => {
    const cam = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 100);
    cam.position.set(0, 0, 10);
    cam.lookAt(0, 0, 0);
    cam.updateMatrixWorld();
    cam.updateProjectionMatrix();
    const pt = projectWorldToScreen(new THREE.Vector3(0, 0, 0), cam, 800, 450);
    expect(pt.visible).toBe(true);
    expect(Math.round(pt.x)).toBe(400);
    expect(Math.round(pt.y)).toBe(225);
  });

  it('creates and disposes GlassNode, OpticalPipe, DiskPlatter, and ServerBlade without WebGL context', () => {
    const node = createGlassNode({ width: 1.4, height: 0.45, depth: 1.0, state: 'hit' });
    expect(node.group.children.length).toBeGreaterThanOrEqual(2);
    node.setState('fault');
    expect(() => node.dispose()).not.toThrow();

    const pipe = createOpticalPipe([new THREE.Vector3(0, 2, 0), new THREE.Vector3(0, 0, 0)], 0xf59e0b);
    pipe.updatePulse(0.5);
    expect(() => pipe.dispose()).not.toThrow();

    const platter = createCutawayDiskPlatter({ radius: 1.6, blockCount: 16 });
    platter.highlightBlocks([9, 10], 0x10b981);
    expect(() => platter.dispose()).not.toThrow();

    const blade = createServerBlade({ state: 'active' });
    blade.setState('fault');
    expect(() => blade.dispose()).not.toThrow();
  });
});
