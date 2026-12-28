// @ts-nocheck
import { loadingTable2 } from '../loading.ts';
import { layout } from '../cull/view.ts';

export function meshOf(mesh, name, use, layout2) {
  mesh.name = name;
  mesh.renderOrder = (loadingTable2[mesh.material.name] ?? 0) + 0.5;
  mesh.frustumCulled = false;
  mesh.matrixAutoUpdate = false;
  mesh.visible = false;
  mesh.receiveShadow = true;
  const i = use === 'view' || use === 'fade';
  mesh.castShadow = !i;
  const a = layout2 === layout;
  mesh.layers.set(i ? 0 : use === 'near' ? (a ? 3 : 1) : a ? 4 : 2);
  return mesh;
}
