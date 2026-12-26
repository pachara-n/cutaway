import * as THREE from 'three';

export type HardwareState = 'idle' | 'active' | 'hit' | 'fault';

const STATE_PALETTE: Record<HardwareState, { edge: number; core: number; glowIntensity: number; lightIntensity: number }> = {
  idle: { edge: 0x6b7280, core: 0x2d3139, glowIntensity: 0.08, lightIntensity: 0 },
  active: { edge: 0xf59e0b, core: 0xd97706, glowIntensity: 0.92, lightIntensity: 0.95 },
  hit: { edge: 0x34d399, core: 0x10b981, glowIntensity: 1.35, lightIntensity: 1.85 },
  fault: { edge: 0xfb7185, core: 0xe11d48, glowIntensity: 1.25, lightIntensity: 1.35 },
};

export interface GlassNodeHandle {
  group: THREE.Group;
  setState: (state: HardwareState) => void;
  dispose: () => void;
}

function createRoundedPlateGeometry(w: number, h: number, d: number, r = 0.08): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const hw = w / 2 - r;
  const hd = d / 2 - r;
  shape.moveTo(-hw, -d / 2);
  shape.lineTo(hw, -d / 2);
  shape.quadraticCurveTo(w / 2, -d / 2, w / 2, -hd);
  shape.lineTo(w / 2, hd);
  shape.quadraticCurveTo(w / 2, d / 2, hw, d / 2);
  shape.lineTo(-hw, d / 2);
  shape.quadraticCurveTo(-w / 2, d / 2, -w / 2, hd);
  shape.lineTo(-w / 2, -hd);
  shape.quadraticCurveTo(-w / 2, -d / 2, -hw, -d / 2);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.05, h - 0.06),
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geo.rotateX(Math.PI / 2);
  geo.center();
  return geo;
}

export function createGlassNode(opts: {
  width: number;
  height: number;
  depth: number;
  state?: HardwareState;
}): GlassNodeHandle {
  const group = new THREE.Group();
  const initialState = opts.state ?? 'idle';
  const pal = STATE_PALETTE[initialState];

  // 1. Beveled neutral smoked acrylic / optical glass outer housing
  const shellGeo = createRoundedPlateGeometry(opts.width, opts.height, opts.depth, 0.09);
  const shellMat = new THREE.MeshPhysicalMaterial({
    color: 0x9ca3af,
    emissive: pal.core,
    emissiveIntensity: initialState === 'idle' ? 0.01 : 0.1,
    roughness: 0.13,
    metalness: 0.08,
    transmission: 0.64,
    thickness: 0.42,
    ior: 1.48,
    transparent: true,
    opacity: 0.62,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.45,
  });
  const shell = new THREE.Mesh(shellGeo, shellMat);

  // 2. Machined gunmetal internal base tray
  const trayGeo = new THREE.BoxGeometry(opts.width * 0.78, opts.height * 0.2, opts.depth * 0.74);
  const trayMat = new THREE.MeshStandardMaterial({
    color: 0x272b33,
    metalness: 0.86,
    roughness: 0.3,
    envMapIntensity: 1.4,
  });
  const tray = new THREE.Mesh(trayGeo, trayMat);
  tray.position.y = -opts.height * 0.14;

  // 3. Restrained luminous inner silicon die + micro-trace frame
  const coreGeo = new THREE.BoxGeometry(opts.width * 0.44, opts.height * 0.2, opts.depth * 0.4);
  const coreMat = new THREE.MeshStandardMaterial({
    color: pal.core,
    emissive: pal.core,
    emissiveIntensity: pal.glowIntensity,
    roughness: 0.25,
    metalness: 0.35,
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  core.position.y = 0.01;

  // 4. Crisp architectural outline rim
  const rimBoxGeo = new THREE.BoxGeometry(opts.width + 0.02, opts.height + 0.01, opts.depth + 0.02);
  const edgeGeo = new THREE.EdgesGeometry(rimBoxGeo);
  rimBoxGeo.dispose();
  const edgeMat = new THREE.LineBasicMaterial({
    color: pal.edge,
    transparent: true,
    opacity: initialState === 'idle' ? 0.52 : 0.95,
  });
  const edges = new THREE.LineSegments(edgeGeo, edgeMat);

  // 5. Four precision machined corner fasteners (screws)
  const screwGeo = new THREE.CylinderGeometry(0.032, 0.032, opts.height * 0.82, 10);
  const screwMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.92,
    roughness: 0.22,
  });
  const sx = opts.width * 0.39;
  const sz = opts.depth * 0.37;
  const screws: THREE.Mesh[] = [
    [-sx, -sz],
    [sx, -sz],
    [-sx, sz],
    [sx, sz],
  ].map(([x, z]) => {
    const m = new THREE.Mesh(screwGeo, screwMat);
    m.position.set(x!, 0.01, z!);
    return m;
  });

  // 6. Local hardware illumination light (casts emerald/amber light onto lower hardware!)
  const glowLight = new THREE.PointLight(pal.core, pal.lightIntensity, 4.2, 1.8);
  glowLight.position.set(0, -opts.height * 0.6, 0);

  group.add(shell, tray, core, edges, ...screws, glowLight);

  return {
    group,
    setState(next) {
      const p = STATE_PALETTE[next];
      shellMat.emissive.setHex(p.core);
      shellMat.emissiveIntensity = next === 'idle' ? 0.02 : next === 'hit' ? 0.26 : 0.14;
      coreMat.color.setHex(p.core);
      coreMat.emissive.setHex(p.core);
      coreMat.emissiveIntensity = p.glowIntensity;
      edgeMat.color.setHex(p.edge);
      edgeMat.opacity = next === 'idle' ? 0.5 : 0.98;
      glowLight.color.setHex(p.core);
      glowLight.intensity = p.lightIntensity;
    },
    dispose() {
      shellGeo.dispose();
      shellMat.dispose();
      trayGeo.dispose();
      trayMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
      screwGeo.dispose();
      screwMat.dispose();
    },
  };
}
