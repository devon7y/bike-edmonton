// @ts-nocheck
import { BufferGeometry, Float32BufferAttribute, MeshStandardNodeMaterial } from 'three/webgpu';
import { cameraPosition, float, mix, normalWorld, positionWorld, vec3 } from 'three/tsl';

export const name = 'furniture.pane';
export function geometryOf() {
  const meshStandardMaterial = new MeshStandardNodeMaterial();
  meshStandardMaterial.name = name;
  meshStandardMaterial.transparent = true;
  meshStandardMaterial.depthWrite = false;
  meshStandardMaterial.side = 2;
  meshStandardMaterial.forceSinglePass = true;
  const t = normalWorld.dot(cameraPosition.sub(positionWorld).normalize()).abs().clamp(0, 1);
  meshStandardMaterial.colorNode = vec3(0.02, 0.03, 0.028);
  meshStandardMaterial.roughnessNode = float(0.07);
  meshStandardMaterial.metalnessNode = float(0);
  meshStandardMaterial.opacityNode = mix(float(0.85), float(0.16), t.pow(0.45));
  return meshStandardMaterial;
}
export function geometryOf2(panes) {
  const geometry = new BufferGeometry();
  const list = [];
  const list2 = [];
  const list3 = [];
  panes.forEach((pane, index) => {
    const point = [pane[1][0] - pane[0][0], pane[1][1] - pane[0][1], pane[1][2] - pane[0][2]];
    const point2 = [pane[3][0] - pane[0][0], pane[3][1] - pane[0][1], pane[3][2] - pane[0][2]];
    const point3 = [
      point[1] * point2[2] - point[2] * point2[1],
      point[2] * point2[0] - point[0] * point2[2],
      point[0] * point2[1] - point[1] * point2[0],
    ];
    const distance = Math.hypot(point3[0], point3[1], point3[2]);
    for (const point of pane) {
      list.push(-point[0], point[1], -point[2]);
      list2.push(-point3[0] / distance, point3[1] / distance, -point3[2] / distance);
    }
    list3.push(index * 4, index * 4 + 1, index * 4 + 2, index * 4, index * 4 + 2, index * 4 + 3);
  });
  geometry.setAttribute('position', new Float32BufferAttribute(list, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(list2, 3));
  geometry.setIndex(list3);
  return geometry;
}
