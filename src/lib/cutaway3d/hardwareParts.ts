import * as THREE from 'three';
import type { HardwareState } from './glassNode';

export interface DiskPlatterHandle {
  group: THREE.Group;
  highlightBlocks: (indices: number[], colorHex: number) => void;
  setSpin: (speed: number) => void;
  dispose: () => void;
}

function createProceduralBrushedPlatterTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  try {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const cx = size / 2;
    const cy = size / 2;
    ctx.fillStyle = '#3f444e';
    ctx.fillRect(0, 0, size, size);

    // Pure neutral gunmetal concentric machined lathe grooves (ZERO blue tint!)
    for (let r = 24; r < size / 2; r += 2) {
      const tone = 56 + Math.round(Math.sin(r * 0.42) * 14 + (r % 16 === 0 ? 26 : 0));
      ctx.strokeStyle = `rgb(${tone}, ${tone + 1}, ${tone + 3})`;
      ctx.lineWidth = r % 28 === 0 ? 1.8 : 0.9;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Subtle radial sector ticks + metallic anisotropic sheen
    const grad = ctx.createConicGradient(0, cx, cy);
    grad.addColorStop(0, 'rgba(255,255,255,0.18)');
    grad.addColorStop(0.25, 'rgba(12,14,17,0.22)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.16)');
    grad.addColorStop(0.75, 'rgba(12,14,17,0.24)');
    grad.addColorStop(1, 'rgba(255,255,255,0.18)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  } catch {
    return null;
  }
}

export function createCutawayDiskPlatter(opts?: {
  radius?: number;
  blockCount?: number;
}): DiskPlatterHandle {
  const radius = opts?.radius ?? 1.95;
  const blockCount = opts?.blockCount ?? 16;
  const group = new THREE.Group();
  const rotorGroup = new THREE.Group();
  group.add(rotorGroup);

  const disposables: Array<{ dispose: () => void }> = [];
  const brushedTex = createProceduralBrushedPlatterTexture();
  if (brushedTex) disposables.push(brushedTex);

  // 1. Dark matte carbon lower chassis housing base
  const baseGeo = new THREE.CylinderGeometry(radius * 1.07, radius * 1.11, 0.24, 64);
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x16181d,
    metalness: 0.72,
    roughness: 0.4,
    envMapIntensity: 1.2,
  });
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.y = -0.15;
  group.add(baseMesh);
  disposables.push(baseGeo, baseMat);

  // 2. Machined gunmetal outer bezel ring
  const bezelGeo = new THREE.TorusGeometry(radius * 1.04, 0.065, 16, 64);
  bezelGeo.rotateX(Math.PI / 2);
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x525864,
    metalness: 0.88,
    roughness: 0.26,
    envMapIntensity: 1.45,
  });
  const bezel = new THREE.Mesh(bezelGeo, bezelMat);
  bezel.position.y = 0.02;
  group.add(bezel);
  disposables.push(bezelGeo, bezelMat);

  // 3. Recessed matte carbon PCB floor inside the cutaway bay
  const floorGeo = new THREE.CylinderGeometry(radius * 0.98, radius * 0.98, 0.06, 48);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x181a20,
    metalness: 0.5,
    roughness: 0.52,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.y = -0.02;
  rotorGroup.add(floor);
  disposables.push(floorGeo, floorMat);

  // Golden concentric track rings + radial sector traces inside cutaway bay
  [0.46, 0.58, 0.7, 0.82, 0.92].forEach((factor) => {
    const trackGeo = new THREE.RingGeometry(radius * factor - 0.008, radius * factor + 0.008, 48);
    trackGeo.rotateX(-Math.PI / 2);
    const trackMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.26,
      side: THREE.DoubleSide,
    });
    const track = new THREE.Mesh(trackGeo, trackMat);
    track.position.y = 0.018;
    rotorGroup.add(track);
    disposables.push(trackGeo, trackMat);
  });

  // 4. Main brushed-gunmetal cutaway platter
  const platterGeo = new THREE.CylinderGeometry(
    radius,
    radius,
    0.16,
    56,
    1,
    false,
    Math.PI * 0.72,
    Math.PI * 1.32
  );
  const platterMat = new THREE.MeshStandardMaterial({
    color: 0x717784,
    ...(brushedTex ? { map: brushedTex } : {}),
    metalness: 0.88,
    roughness: 0.28,
    envMapIntensity: 1.5,
  });
  const platter = new THREE.Mesh(platterGeo, platterMat);
  platter.position.y = 0.09;
  rotorGroup.add(platter);
  disposables.push(platterGeo, platterMat);

  // 5. Neutral smoked-glass cutaway cover wedge (no blue cast!)
  const glassWedgeGeo = new THREE.CylinderGeometry(
    radius * 0.95,
    radius * 0.95,
    0.04,
    24,
    1,
    false,
    Math.PI * 0.36,
    Math.PI * 0.34
  );
  const glassWedgeMat = new THREE.MeshPhysicalMaterial({
    color: 0x9ca3af,
    roughness: 0.14,
    metalness: 0.08,
    transmission: 0.65,
    transparent: true,
    opacity: 0.34,
    clearcoat: 1.0,
  });
  const glassWedge = new THREE.Mesh(glassWedgeGeo, glassWedgeMat);
  glassWedge.position.y = 0.14;
  rotorGroup.add(glassWedge);
  disposables.push(glassWedgeGeo, glassWedgeMat);

  // 6. Precision central spindle hub with bore + 6 radial bolts
  const hubOuterGeo = new THREE.CylinderGeometry(0.46, 0.5, 0.24, 32);
  const hubMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.92,
    roughness: 0.2,
    envMapIntensity: 1.7,
  });
  const hubOuter = new THREE.Mesh(hubOuterGeo, hubMat);
  hubOuter.position.y = 0.12;

  const boreGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.27, 24);
  const boreMat = new THREE.MeshStandardMaterial({ color: 0x0b0f17, metalness: 0.5, roughness: 0.6 });
  const bore = new THREE.Mesh(boreGeo, boreMat);
  bore.position.y = 0.125;

  const boltGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.04, 10);
  const boltMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.15 });
  for (let b = 0; b < 6; b++) {
    const a = (b / 6) * Math.PI * 2;
    const bolt = new THREE.Mesh(boltGeo, boltMat);
    bolt.position.set(Math.cos(a) * 0.35, 0.245, Math.sin(a) * 0.35);
    rotorGroup.add(bolt);
  }
  rotorGroup.add(hubOuter, bore);
  disposables.push(hubOuterGeo, hubMat, boreGeo, boreMat, boltGeo, boltMat);

  // 7. Recessed precision 3D disk blocks arranged in radial sector clusters inside the cutaway bay
  const blockGeos: THREE.BoxGeometry[] = [];
  const blockMats: THREE.MeshStandardMaterial[] = [];
  const blocks: THREE.Mesh[] = [];

  for (let i = 0; i < blockCount; i++) {
    // Distribute across 2 concentric rows inside the open cutaway quadrant (front-right arc!)
    const ring = i % 2;
    const step = Math.floor(i / 2);
    const totalPerRing = Math.ceil(blockCount / 2);
    const startAngle = -0.18;
    const spanAngle = Math.PI * 0.62;
    const angle = startAngle + (step / Math.max(1, totalPerRing - 1)) * spanAngle;
    const r = radius * (ring === 0 ? 0.57 : 0.78);

    const bGeo = new THREE.BoxGeometry(0.2, 0.1, 0.17);
    const bMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      emissive: 0x1e293b,
      emissiveIntensity: 0.25,
      roughness: 0.26,
      metalness: 0.72,
      envMapIntensity: 1.4,
    });
    const mesh = new THREE.Mesh(bGeo, bMat);
    mesh.position.set(Math.cos(angle) * r, 0.075, Math.sin(angle) * r);
    mesh.rotation.y = -angle;
    rotorGroup.add(mesh);
    blockGeos.push(bGeo);
    blockMats.push(bMat);
    blocks.push(mesh);
  }

  // 8. Machined read/write actuator arm pointing into the cutaway bay
  const armGroup = new THREE.Group();
  const armPivotGeo = new THREE.CylinderGeometry(0.14, 0.16, 0.22, 20);
  const armMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.22 });
  const armPivot = new THREE.Mesh(armPivotGeo, armMat);
  const armBeamGeo = new THREE.BoxGeometry(1.05, 0.06, 0.12);
  const armBeam = new THREE.Mesh(armBeamGeo, armMat);
  armBeam.position.set(-0.52, 0.06, 0);
  const armTipGeo = new THREE.BoxGeometry(0.16, 0.08, 0.08);
  const armTipMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xf97316, emissiveIntensity: 1.2 });
  const armTip = new THREE.Mesh(armTipGeo, armTipMat);
  armTip.position.set(-1.05, 0.05, 0);
  armGroup.add(armPivot, armBeam, armTip);
  armGroup.position.set(radius * 0.95, 0.08, radius * 0.65);
  armGroup.rotation.y = 0.42;
  group.add(armGroup);
  disposables.push(armPivotGeo, armMat, armBeamGeo, armTipGeo, armTipMat);

  return {
    group,
    highlightBlocks(indices, colorHex) {
      const active = new Set(indices);
      blocks.forEach((b, idx) => {
        const mat = blockMats[idx]!;
        if (active.has(idx)) {
          mat.color.setHex(colorHex);
          mat.emissive.setHex(colorHex);
          mat.emissiveIntensity = 1.05;
          b.position.y = 0.115;
        } else {
          mat.color.setHex(0x4b525e);
          mat.emissive.setHex(0x16181d);
          mat.emissiveIntensity = 0.1;
          b.position.y = 0.075;
        }
      });
    },
    setSpin(speed) {
      rotorGroup.rotation.y += speed * 0.18;
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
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

const BLADE_COLOR: Record<HardwareState, number> = {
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
  const h = opts?.height ?? 0.68;
  const d = opts?.depth ?? 0.88;
  const state = opts?.state ?? 'idle';

  const group = new THREE.Group();

  // Outer machined gunmetal chassis with neutral smoked glass top cover
  const chassisGeo = new THREE.BoxGeometry(w, h * 0.65, d);
  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0x22262e,
    metalness: 0.84,
    roughness: 0.3,
    envMapIntensity: 1.45,
  });
  const chassis = new THREE.Mesh(chassisGeo, chassisMat);
  chassis.position.y = -h * 0.15;

  const lidGeo = new THREE.BoxGeometry(w * 0.94, h * 0.32, d * 0.94);
  const lidMat = new THREE.MeshPhysicalMaterial({
    color: 0x9ca3af,
    emissive: BLADE_COLOR[state],
    emissiveIntensity: state === 'idle' ? 0.01 : 0.14,
    roughness: 0.14,
    metalness: 0.1,
    transmission: 0.58,
    transparent: true,
    opacity: 0.68,
    clearcoat: 1.0,
  });
  const lid = new THREE.Mesh(lidGeo, lidMat);
  lid.position.y = h * 0.26;

  const tempEdgeBox = new THREE.BoxGeometry(w + 0.015, h, d + 0.015);
  const edgeGeo = new THREE.EdgesGeometry(tempEdgeBox);
  tempEdgeBox.dispose();
  const edgeMat = new THREE.LineBasicMaterial({ color: BLADE_COLOR[state], transparent: true, opacity: 0.85 });
  const edges = new THREE.LineSegments(edgeGeo, edgeMat);

  // Luminous front status LED bar (catches UnrealBloom!)
  const ledGeo = new THREE.BoxGeometry(w * 0.68, 0.055, 0.045);
  const ledMat = new THREE.MeshStandardMaterial({
    color: BLADE_COLOR[state],
    emissive: BLADE_COLOR[state],
    emissiveIntensity: state === 'idle' ? 0.15 : 1.35,
  });
  const led = new THREE.Mesh(ledGeo, ledMat);
  led.position.set(0, -h * 0.04, d * 0.5 + 0.015);

  group.add(chassis, lid, edges, led);

  return {
    group,
    setState(next) {
      const hex = BLADE_COLOR[next];
      edgeMat.color.setHex(hex);
      lidMat.emissive.setHex(hex);
      lidMat.emissiveIntensity = next === 'idle' ? 0.02 : 0.26;
      ledMat.color.setHex(hex);
      ledMat.emissive.setHex(hex);
      ledMat.emissiveIntensity = next === 'idle' ? 0.15 : 2.2;
    },
    dispose() {
      chassisGeo.dispose();
      chassisMat.dispose();
      lidGeo.dispose();
      lidMat.dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
      ledGeo.dispose();
      ledMat.dispose();
    },
  };
}
