// @ts-nocheck
import { Group } from 'three/webgpu';
import { materialOf, materialsOf2, materialsOf5 } from '../cull/materials.ts';
import { packedRowsOf } from '../cull/packed-rows.ts';
import { name } from '../solid-names.ts';
import { makePieceGeometry2 } from '../cull/piece-geometry.ts';
import { TileLooks } from '../cull/tile-looks.ts';

const piecesOf = (piece) => {
  if (!TileLooks.here) {
    return packedRowsOf(piece);
  }
  const { piece: piece2, at } = TileLooks.here.take(makePieceGeometry2(piece));
  return packedRowsOf(piece2, at);
};
const piecesList = ['solid', 'glass', 'leaf', 'decal', 'sign', 'glow', 'water', 'clear'];
export function makePieces(scene, material) {
  const group = new Group();
  group.name = 'warm tiles';
  for (const channel of piecesList) {
    for (const r of [false, true]) {
      const far = channel === 'solid' || channel === 'glass' || channel === 'leaf' || channel === 'sign' ? 3 : 0;
      const piece = {
        channel,
        worn: [],
        cell: -1,
        far,
        near: far,
        box: [0, 0, 0, 0, 0, 0],
        index: new Uint16Array(3),
        position: new Float32Array(9),
        normal: Int8Array.from([0, 127, 0, 0, 0, 127, 0, 0, 0, 127, 0, 0]),
        uv: new Float32Array(6),
        look: new Uint32Array(9),
      };
      const material2 = material(channel);
      const mesh = materialsOf5(
        piecesOf(piece),
        channel,
        piece,
        r ? materialsOf2(material2) : channel === 'solid' ? material2 : materialOf(material2),
        1,
      );
      if (channel === 'solid' && !r) {
        mesh.name = name;
      }
      mesh.frustumCulled = false;
      mesh.userData.sample = true;
      group.add(mesh);
    }
  }
  scene.add(group);
  return {
    done() {
      group.visible = false;
    },
    at(x, y, z) {
      for (const child of group.children) {
        child.position.set(x, y, z);
        child.updateMatrix();
        child.matrixWorld.copy(child.matrix);
      }
    },
  };
}
