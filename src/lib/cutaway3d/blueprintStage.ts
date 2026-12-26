import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export interface BlueprintStageHandle {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  setCameraPreset: (pos: [number, number, number], target: [number, number, number]) => void;
  onTick: (fn: (elapsed: number, dt: number) => void) => void;
  pause: () => void;
  resume: () => void;
  dispose: () => void;
}

export function createBlueprintStage(
  canvas: HTMLCanvasElement,
  options?: { reducedMotion?: boolean }
): BlueprintStageHandle {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, rect.width);
  const height = Math.max(1, rect.height);
  renderer.setSize(width, height, false);

  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
  camera.position.set(5.4, 4.2, 6.2);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minDistance = 4.2;
  controls.maxDistance = 14;
  controls.minPolarAngle = 0.45;
  controls.maxPolarAngle = Math.PI / 2.15;

  // 3-point illuminated dark-workbench lighting
  const hemi = new THREE.HemisphereLight(0xb8d0ff, 0x141924, 1.15);
  const key = new THREE.DirectionalLight(0xfff3e0, 1.8);
  key.position.set(6, 10, 5);
  const rim = new THREE.PointLight(0x38bdf8, 1.2, 22);
  rim.position.set(-5, 3, -5);
  scene.add(hemi, key, rim);

  const tickListeners: Array<(elapsed: number, dt: number) => void> = [];
  let targetCamPos = camera.position.clone();
  let targetLookAt = new THREE.Vector3(0, 0, 0);
  let camLerping = false;
  let paused = false;
  let rafId = 0;
  let lastTime = performance.now();
  let elapsed = 0;

  function renderFrame(now: number) {
    if (paused) return;
    rafId = requestAnimationFrame(renderFrame);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += dt;

    if (camLerping) {
      if (options?.reducedMotion) {
        camera.position.copy(targetCamPos);
        controls.target.copy(targetLookAt);
        camLerping = false;
      } else {
        const alpha = 1 - Math.exp(-8 * dt);
        camera.position.lerp(targetCamPos, alpha);
        controls.target.lerp(targetLookAt, alpha);
        if (camera.position.distanceTo(targetCamPos) < 0.03) camLerping = false;
      }
    }
    controls.update();
    for (const fn of tickListeners) fn(elapsed, dt);
    renderer.render(scene, camera);
  }

  function startLoop() {
    if (paused) return;
    lastTime = performance.now();
    rafId = requestAnimationFrame(renderFrame);
  }

  function syncPauseState() {
    const cramOn = document.documentElement.getAttribute('data-cram') === 'true';
    if (document.hidden || cramOn) {
      paused = true;
      cancelAnimationFrame(rafId);
    } else if (paused) {
      paused = false;
      startLoop();
    }
  }

  const ro = new ResizeObserver(() => {
    const r = canvas.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
    renderer.setSize(r.width, r.height, false);
    renderer.render(scene, camera);
  });
  ro.observe(canvas);

  const mo = new MutationObserver(syncPauseState);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-cram'] });
  document.addEventListener('visibilitychange', syncPauseState);

  syncPauseState();
  if (!paused) startLoop();

  return {
    scene,
    camera,
    controls,
    setCameraPreset(pos, target) {
      targetCamPos = new THREE.Vector3(...pos);
      targetLookAt = new THREE.Vector3(...target);
      camLerping = true;
    },
    onTick(fn) {
      tickListeners.push(fn);
    },
    pause() {
      paused = true;
      cancelAnimationFrame(rafId);
    },
    resume() {
      if (!paused) return;
      paused = false;
      startLoop();
    },
    dispose() {
      paused = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener('visibilitychange', syncPauseState);
      controls.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m.dispose());
        }
      });
      renderer.dispose();
    },
  };
}
