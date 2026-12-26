import * as THREE from 'three';

export type HardwareState = 'idle' | 'active' | 'hit' | 'fault';

const STATE_COLOR: Record<HardwareState, number> = {
  idle: 0x475569,
  active: 0xf59e0b,
  hit: 0x10b981,
  fault: 0xf43f5e,
};

export interface GlassNodeHandle {
  group: THREE.Group;
  setState: (state: HardwareState) => void;
  dispose: () => void;
}

export function createGlassNode(opts: {
  width: number;
  height: number;
  depth: number;
  state?: HardwareState;
}): GlassNodeHandle {
  const group = new THREE.Group();
  const state = opts.state ?? 'idle';

  const boxGeo = new THREE.BoxGeometry(opts.width, opts.height, opts.depth);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x182234,
    emissive: STATE_COLOR[state],
    emissiveIntensity: state === 'idle' ? 0.04 : 0.22,
    roughness: 0.16,
    metalness: 0.1,
    transmission: 0.45,
    transparent: true,
    opacity: 0.88,
    clearcoat: 0.8,
  });
  const mesh = new THREE.Mesh(boxGeo, glassMat);

  const edgeGeo = new THREE.EdgesGeometry(boxGeo);
  const edgeMat = new THREE.LineBasicMaterial({ color: STATE_COLOR[state] });
  const edges = new THREE.LineSegments(edgeGeo, edgeMat);

  group.add(mesh, edges);

  return {
    group,
    setState(next) {
      const hex = STATE_COLOR[next];
      glassMat.emissive.setHex(hex);
      glassMat.emissiveIntensity = next === 'idle' ? 0.04 : 0.28;
      edgeMat.color.setHex(hex);
    },
    dispose() {
      boxGeo.dispose();
      glassMat.dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
    },
  };
}
