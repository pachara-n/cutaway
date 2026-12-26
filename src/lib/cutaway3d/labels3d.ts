import * as THREE from 'three';

export interface CanvasLabel3D {
  id: string;
  text: string;
  subtext?: string;
  position: [number, number, number];
  tone?: 'neutral' | 'flow' | 'hit' | 'warn' | 'fault';
}

export function projectWorldToScreen(
  pos: THREE.Vector3,
  camera: THREE.Camera,
  width: number,
  height: number
): { x: number; y: number; visible: boolean } {
  const projected = pos.clone().project(camera);
  return {
    x: (projected.x * 0.5 + 0.5) * width,
    y: (-projected.y * 0.5 + 0.5) * height,
    visible: projected.z >= -1 && projected.z <= 1,
  };
}
