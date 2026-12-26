import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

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
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, rect.width);
  const height = Math.max(1, rect.height);
  renderer.setSize(width, height, false);

  // Procedural studio environment reflections (0 external HDRI files!)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRT = pmrem.fromScene(roomEnv, 0.04);
  scene.environment = envRT.texture;
  roomEnv.dispose();

  const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);
  camera.position.set(4.8, 3.8, 6.4);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minDistance = 4.2;
  controls.maxDistance = 15;
  controls.minPolarAngle = 0.42;
  controls.maxPolarAngle = Math.PI / 2.12;

  // Neutral sculpted 3-point studio hardware lighting (zero blue color cast!)
  const hemi = new THREE.HemisphereLight(0xe5e7eb, 0x111317, 0.85);
  const key = new THREE.DirectionalLight(0xfff5e8, 2.0);
  key.position.set(5.5, 9.5, 5.5);
  const rim = new THREE.DirectionalLight(0xd1d5db, 1.15);
  rim.position.set(-6.5, 4.5, -5.0);
  const fill = new THREE.PointLight(0xf59e0b, 0.55, 16);
  fill.position.set(2.0, 1.8, 4.0);
  scene.add(hemi, key, rim, fill);

  // Post-processing subtle physical bloom over transparent stage
  let composer: EffectComposer | null = null;
  let bloomPass: UnrealBloomPass | null = null;
  let renderTarget: THREE.WebGLRenderTarget | null = null;

  try {
    renderTarget = new THREE.WebGLRenderTarget(Math.round(width * dpr), Math.round(height * dpr), {
      type: THREE.HalfFloatType,
    });
    composer = new EffectComposer(renderer, renderTarget);
    composer.setPixelRatio(dpr);
    composer.setSize(width, height);
    composer.addPass(new RenderPass(scene, camera));
    bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.28, 0.32, 0.78);
    composer.addPass(bloomPass);
  } catch {
    composer = null;
    bloomPass = null;
  }

  const tickListeners: Array<(elapsed: number, dt: number) => void> = [];
  let targetCamPos = camera.position.clone();
  let targetLookAt = new THREE.Vector3(0, 0, 0);
  let camLerping = false;
  let paused = false;
  let rafId = 0;
  let lastTime = performance.now();
  let elapsed = 0;

  function doRender() {
    if (composer) {
      composer.render();
    } else {
      renderer.render(scene, camera);
    }
  }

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
        const alpha = 1 - Math.exp(-7.5 * dt);
        camera.position.lerp(targetCamPos, alpha);
        controls.target.lerp(targetLookAt, alpha);
        if (camera.position.distanceTo(targetCamPos) < 0.025) camLerping = false;
      }
    }
    controls.update();
    for (const fn of tickListeners) fn(elapsed, dt);
    doRender();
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
    if (composer && bloomPass) {
      composer.setSize(r.width, r.height);
      bloomPass.setSize(r.width, r.height);
    }
    doRender();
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
      envRT.dispose();
      pmrem.dispose();
      composer?.dispose();
      renderTarget?.dispose();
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
