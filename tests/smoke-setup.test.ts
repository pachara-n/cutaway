import { describe, expect, it } from 'vitest';
import * as THREE from 'three';

describe('Phase 0 toolchain smoke', () => {
  it('resolves Three.js procedural math cleanly in node Vitest', () => {
    const v = new THREE.Vector3(1, 2, 3);
    expect(v.lengthSq()).toBe(14);
  });
});
