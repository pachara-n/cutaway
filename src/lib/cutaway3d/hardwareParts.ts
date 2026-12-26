import * as THREE from 'three';
import type { HardwareState } from './glassNode';

export interface DiskPlatterHandle {
  group: THREE.Group;
  highlightBlocks: (indices: number[], colorHex: number) => void;
  setSpin: (speed: number) => void;
  dispose: () => void;
}

export function createCutawayDiskPlatter(opts?: {
  radius?: number;
  blockCount?: number;
}): DiskPlatterHandle {
  const radius = opts?.radius ?? 1.65;
  const blockCount = opts?.blockCount ?? 16;
  const group = new THREE.Group();

  // Main brushed platter (270-degree cutaway leaving front quadrant open)
  const platterGeo = new THREE.CylinderGeometry(radius, radius, 0.22, 48, 1, false, Math.PI * 0.25, Math.PI * 1.5);
  const platterMat = new THREE.MeshStandardMaterial({
    color: 0x263143,
    metalness: 0.72,
    roughness: 0.32,
  });
  const platter = new THREE.Mesh(platterGeo, platterMat);

  const hubGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.3, 24);
  const hubMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.25 });
  const hub = new THREE.Mesh(hubGeo, hubMat);
  group.add(platter, hub);

  const blockGeos: THREE.BoxGeometry[] = [];
  const blockMats: THREE.MeshStandardMaterial[] = [];
  const blocks: THREE.Mesh[] = [];
  const blockRadius = radius * 0.72;

  for (let i = 0; i < blockCount; i++) {
    const angle = (i / blockCount) * Math.PI * 2;
    const bGeo = new THREE.BoxGeometry(0.22, 0.14, 0.16);
    const bMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      emissive: 0x0f172a,
      emissiveIntensity: 0.15,
      roughness: 0.35,
      metalness: 0.3,
    });
    const mesh = new THREE.Mesh(bGeo, bMat);
    mesh.position.set(Math.cos(angle) * blockRadius, 0.16, Math.sin(angle) * blockRadius);
    mesh.rotation.y = -angle;
    group.add(mesh);
    blockGeos.push(bGeo);
    blockMats.push(bMat);
    blocks.push(mesh);
  }

  let spin = 0;

  return {
    group,
    highlightBlocks(indices, colorHex) {
      const active = new Set(indices);
      blocks.forEach((b, idx) => {
        const mat = blockMats[idx]!;
        if (active.has(idx)) {
          mat.color.setHex(colorHex);
          mat.emissive.setHex(colorHex);
          mat.emissiveIntensity = 0.75;
          b.position.y = 0.22;
        } else {
          mat.color.setHex(0x334155);
          mat.emissive.setHex(0x0f172a);
          mat.emissiveIntensity = 0.1;
          b.position.y = 0.16;
        }
      });
    },
    setSpin(speed) {
      spin = speed;
      group.rotation.y += spin;
    },
    dispose() {
      platterGeo.dispose();
      platterMat.dispose();
      hubGeo.dispose();
      hubMat.dispose();
      blockGeos.forEach((g) => g.dispose());
      blockMats.forEach((m) => m.dispose());
    },
  };
}

export interface ServerBladeHandle {
  group: THREE.Group;
  setState: (state: HardwareState) => void;
  dispose: () => void;
}

const LED_COLOR: Record<HardwareState, number> = {
  idle: 0x475569,
  active: 0x38bdf8,
  hit: 0x10b981,
  fault: 0xf43f5e,
};

export function createServerBlade(opts?: {
  width?: number;
  height?: number;
  depth?: number;
  state?: HardwareState;
}): ServerBladeHandle {
  const w = opts?.width ?? 1.05;
  const h = opts?.height ?? 0.65;
  const d = opts?.depth ?? 0.85;
  const state = opts?.state ?? 'idle';

  const group = new THREE.Group();
  const chassisGeo = new THREE.BoxGeometry(w, h, d);
  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0x1a2232,
    metalness: 0.65,
    roughness: 0.35,
  });
  const chassis = new THREE.Mesh(chassisGeo, chassisMat);

  const edgeGeo = new THREE.EdgesGeometry(chassisGeo);
  const edgeMat = new THREE.LineBasicMaterial({ color: LED_COLOR[state] });
  const edges = new THREE.LineSegments(edgeGeo, edgeMat);

  const ledGeo = new THREE.BoxGeometry(w * 0.65, 0.06, 0.04);
  const ledMat = new THREE.MeshBasicMaterial({ color: LED_COLOR[state] });
  const led = new THREE.Mesh(ledGeo, ledMat);
  led.position.set(0, h * 0.22, d * 0.5 + 0.01);

  group.add(chassis, edges, led);

  return {
    group,
    setState(next) {
      const hex = LED_COLOR[next];
      edgeMat.color.setHex(hex);
      ledMat.color.setHex(hex);
    },
    dispose() {
      chassisGeo.dispose();
      chassisMat.dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
      ledGeo.dispose();
      ledMat.dispose();
    },
  };
}
