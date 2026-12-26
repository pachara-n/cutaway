import * as THREE from 'three';

export interface OpticalPipeHandle {
  group: THREE.Group;
  updatePulse: (t: number) => void;
  setHighlight: (active: boolean) => void;
  dispose: () => void;
}

export function createOpticalPipe(points: THREE.Vector3[], colorHex: number): OpticalPipeHandle {
  const group = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(points);
  const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.032, 8, false);
  const tubeMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.35,
    roughness: 0.25,
    metalness: 0.2,
    transparent: true,
    opacity: 0.78,
  });
  const tube = new THREE.Mesh(tubeGeo, tubeMat);

  const pulseGeo = new THREE.SphereGeometry(0.075, 12, 12);
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0xfff7ed });
  const pulse = new THREE.Mesh(pulseGeo, pulseMat);
  pulse.position.copy(curve.getPointAt(0));

  group.add(tube, pulse);

  return {
    group,
    updatePulse(t) {
      const clamped = ((t % 1) + 1) % 1;
      pulse.position.copy(curve.getPointAt(clamped));
    },
    setHighlight(active) {
      tubeMat.emissiveIntensity = active ? 0.85 : 0.12;
      tubeMat.opacity = active ? 0.92 : 0.25;
      pulse.visible = active;
    },
    dispose() {
      tubeGeo.dispose();
      tubeMat.dispose();
      pulseGeo.dispose();
      pulseMat.dispose();
    },
  };
}
