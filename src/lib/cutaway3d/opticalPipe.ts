import * as THREE from 'three';

export interface OpticalPipeHandle {
  group: THREE.Group;
  updatePulse: (t: number) => void;
  setHighlight: (active: boolean) => void;
  dispose: () => void;
}

function buildRoundedPolylineCurve(points: THREE.Vector3[], cornerRadius = 0.16): THREE.CurvePath<THREE.Vector3> {
  const path = new THREE.CurvePath<THREE.Vector3>();
  if (points.length < 2) return path;
  if (points.length === 2) {
    path.add(new THREE.LineCurve3(points[0]!, points[1]!));
    return path;
  }

  let prevEnd = points[0]!.clone();
  for (let i = 1; i < points.length - 1; i++) {
    const pPrev = points[i - 1]!;
    const pCurr = points[i]!;
    const pNext = points[i + 1]!;

    const vIn = pCurr.clone().sub(pPrev);
    const vOut = pNext.clone().sub(pCurr);
    const lenIn = vIn.length();
    const lenOut = vOut.length();
    const r = Math.min(cornerRadius, lenIn * 0.42, lenOut * 0.42);

    const startCorner = pCurr.clone().addScaledVector(vIn.normalize(), -r);
    const endCorner = pCurr.clone().addScaledVector(vOut.normalize(), r);

    if (prevEnd.distanceTo(startCorner) > 1e-4) {
      path.add(new THREE.LineCurve3(prevEnd, startCorner));
    }
    path.add(new THREE.QuadraticBezierCurve3(startCorner, pCurr.clone(), endCorner));
    prevEnd = endCorner;
  }

  const last = points[points.length - 1]!;
  if (prevEnd.distanceTo(last) > 1e-4) {
    path.add(new THREE.LineCurve3(prevEnd, last));
  }
  return path;
}

export function createOpticalPipe(
  points: THREE.Vector3[],
  colorHex: number,
  options?: { orthogonal?: boolean; radius?: number }
): OpticalPipeHandle {
  const group = new THREE.Group();
  const radius = options?.radius ?? 0.018;
  const curve: THREE.Curve<THREE.Vector3> = options?.orthogonal
    ? buildRoundedPolylineCurve(points, 0.16)
    : new THREE.CatmullRomCurve3(points);

  // Inner luminous fiber core (triggers UnrealBloom when active!)
  const coreGeo = new THREE.TubeGeometry(curve, 36, radius, 8, false);
  const coreMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 1.12,
    roughness: 0.2,
    metalness: 0.15,
    transparent: true,
    opacity: 0.94,
  });
  const coreTube = new THREE.Mesh(coreGeo, coreMat);

  // Outer optical glass halo sheath
  const haloGeo = new THREE.TubeGeometry(curve, 36, radius * 2.0, 8, false);
  const haloMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.12,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const haloTube = new THREE.Mesh(haloGeo, haloMat);

  // Traveling bright photon bead
  const pulseGeo = new THREE.SphereGeometry(radius * 2.5, 12, 12);
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pulse = new THREE.Mesh(pulseGeo, pulseMat);
  pulse.position.copy(curve.getPointAt(0));

  group.add(coreTube, haloTube, pulse);

  return {
    group,
    updatePulse(t) {
      const clamped = ((t % 1) + 1) % 1;
      pulse.position.copy(curve.getPointAt(clamped));
    },
    setHighlight(active) {
      coreMat.color.setHex(active ? colorHex : 0x525866);
      coreMat.emissive.setHex(active ? colorHex : 0x16181d);
      coreMat.emissiveIntensity = active ? 1.18 : 0.05;
      coreMat.opacity = active ? 0.96 : 0.38;
      haloMat.opacity = active ? 0.14 : 0.0;
      pulse.visible = active;
    },
    dispose() {
      coreGeo.dispose();
      coreMat.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      pulseGeo.dispose();
      pulseMat.dispose();
    },
  };
}

export function createOrthogonalOpticalPipe(
  start: THREE.Vector3,
  end: THREE.Vector3,
  colorHex: number,
  midY?: number
): OpticalPipeHandle {
  const yMid = midY ?? (start.y + end.y) / 2;
  const pts = [
    start.clone(),
    new THREE.Vector3(start.x, yMid, start.z),
    new THREE.Vector3(end.x, yMid, end.z),
    end.clone(),
  ];
  return createOpticalPipe(pts, colorHex, { orthogonal: true, radius: 0.018 });
}
