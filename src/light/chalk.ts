// @ts-nocheck
import { MeshStandardNodeMaterial } from 'three/webgpu';

export function getOverrideMaterial() {
  const meshStandardMaterial = new MeshStandardNodeMaterial({
    color: 12105912,
    roughness: 1,
  });
  meshStandardMaterial.name = 'chalk';
  return meshStandardMaterial;
}
