// @ts-nocheck
import { bool, uniform } from 'three/tsl';
import { BufferGeometry, Mesh } from 'three/webgpu';
import { pieceOf } from '../../surfaces/piece.ts';
import { xyz } from '../swizzles.ts';
import { loading, loadingTable2 } from '../loading.ts';
import { solidNamesOf } from '../solid-names.ts';
import { byKey as byKey2 } from './pipeline-keys.ts';
import { packedRowsOf, packedRowsOf2 } from './packed-rows.ts';
import { makePiece } from './piece-geometry.ts';
import { TileLooks } from './tile-looks.ts';

const onObjectUpdate = uniform(2).onObjectUpdate((e) => e.object?.userData.share ?? 2);
const materialsValue = onObjectUpdate
  .greaterThanEqual(0)
  .select(xyz.lessThan(onObjectUpdate), xyz.greaterThanEqual(onObjectUpdate.negate()));
const byKey = new WeakMap();
let materialsFlag = false;
export const materialOf = (material) =>
  materialsFlag && (material.name !== 'solid' || !solidNamesOf('solid.whole')) ? materialsOf2(material) : material;
export const materialsTable = {
  get left() {
    return Infinity;
  },
  set left(e) {},
};
class Whole {
  meshes = [];
  material;
  constructor(material) {
    this.material = material;
  }
  get empty() {
    return !this.meshes.length;
  }
  dress(e, side, n) {
    const static2 = n === 'plain';
    for (const mesh of this.meshes) {
      const material = this.material(mesh.name);
      const material2 = static2 ? materialOf(material) : materialsOf2(material);
      if (mesh.parent && mesh.material === material2) {
        mesh.userData.share = static2 ? 2 : n;
      } else {
        if (side.left < 1) {
          return false;
        }
        side.left--;
        mesh.material = material2;
        mesh.userData.share = static2 ? 2 : n;
        mesh.static = static2 && material2 === material;
        mesh.userData.waits = static2 && materialsFlag && mesh.name === 'solid' && material2 !== material;
        mesh.userData.fresh = 2;
        mesh.layers.enable(0);
        mesh.frustumCulled = false;
        if (!mesh.parent) {
          e.add(mesh);
          if (mesh.castShadow) {
            doMaterials3(mesh);
          }
        }
      }
    }
    return true;
  }
  settle() {
    for (const mesh of this.meshes) {
      if (mesh.userData.fresh > 0 && --mesh.userData.fresh === 0) {
        mesh.frustumCulled = true;
      }
      if (mesh.userData.waits && solidNamesOf('solid.whole')) {
        mesh.material = this.material(mesh.name);
        mesh.static = true;
        mesh.userData.waits = false;
      }
    }
  }
  behind(e) {
    for (const mesh of this.meshes) {
      if (!mesh.parent || mesh.userData.fresh > 0) {
        continue;
      }
      const { min, max } = mesh.geometry.boundingBox;
      const { x, z } = mesh.position;
      if (e.hidesBox(x + min.x, x + max.x, max.y, z + min.z, z + max.z)) {
        mesh.layers.disable(0);
      } else {
        mesh.layers.enable(0);
      }
    }
  }
  get share() {
    return this.meshes[0]?.userData.share ?? 2;
  }
  set share(share) {
    for (const mesh of this.meshes) {
      mesh.userData.share = share;
    }
  }
  get casts() {
    return this.meshes.some((mesh) => mesh.castShadow);
  }
  set casts(e) {
    for (const mesh of this.meshes) {
      const castShadow = e && mesh.userData.near > 0;
      if (castShadow !== mesh.castShadow) {
        mesh.castShadow = castShadow;
        if (mesh.parent) {
          doMaterials3(mesh);
        }
      }
    }
  }
  hide() {
    for (const mesh of this.meshes) {
      if (mesh.parent && mesh.castShadow) {
        doMaterials3(mesh);
      }
      mesh.removeFromParent();
    }
  }
}
const doMaterials = (bound, box, x0, z0) => {
  bound[0] = Math.min(bound[0], x0 + box[0]);
  bound[1] = Math.min(bound[1], z0 + box[2]);
  bound[2] = Math.max(bound[2], x0 + box[3]);
  bound[3] = Math.max(bound[3], z0 + box[5]);
};
export class Materials {
  whole;
  cells = [];
  bytes;
  triangles;
  bounds = [];
  stage = 'uploading';
  lod;
  built;
  next = 0;
  worn;
  memory;
  material;
  x0;
  z0;
  rows = [];
  pairs = [];
  constructor(lod, built, x0, z0, memory, material) {
    this.lod = lod;
    this.built = built;
    this.memory = memory;
    this.material = material;
    this.x0 = x0;
    this.z0 = z0;
    this.whole = new Whole(material);
    for (let i = 0; i < 5; i++) {
      this.cells.push(new Whole(material));
      this.bounds.push([Infinity, Infinity, -1 / 0, -1 / 0]);
    }
    let bytes = 0;
    let triangles = 0;
    for (const piece of built.pieces) {
      bytes += materialsOf(piece);
      triangles += piece.index.length / 3;
      if (!(piece.cell < 0)) {
        if (!piece.shares) {
          doMaterials(this.bounds[piece.cell], piece.box, x0, z0);
        } else {
          for (const share of piece.shares) {
            doMaterials(this.bounds[share.cell], share.box, x0, z0);
          }
        }
      }
    }
    this.bytes = bytes;
    this.triangles = triangles;
    this.worn = built.worn ?? built.pieces;
    materialsOf3(this.worn);
  }
  upload(e, t = Infinity) {
    const { pieces } = this.built;
    while (this.next < pieces.length && e > 0 && t-- > 0) {
      const piece = pieces[this.next++];
      const take = piece.packed
        ? (TileLooks.here?.take(piece) ?? {
            piece: makePiece(piece),
            at: 0,
            n: 0,
          })
        : {
            piece,
            at: 0,
            n: 0,
          };
      const piece2 = take.piece;
      const mesh = this.place(
        materialsOf5(packedRowsOf(piece2, take.at), piece2.channel, piece2, this.material(piece2.channel), this.lod),
      );
      if (take.n) {
        this.rows.push(take);
      }
      e -= materialsOf(piece2);
      this.memory.upload(mesh.geometry);
      (piece2.shares || piece2.cell < 0 ? this.whole : this.cells[piece2.cell]).meshes.push(mesh);
      if (piece2.shares) {
        this.pairs.push({
          mesh,
          shares: piece2.shares,
          parts: [],
        });
      }
    }
    if (this.next === pieces.length && materialsOf3(this.worn)) {
      this.stage = 'ready';
      this.built.pieces = [];
    }
    return e;
  }
  get bare() {
    return this.stage === 'uploading' && this.next === this.built.pieces.length;
  }
  place(object2) {
    object2.position.set(this.x0, 0, this.z0);
    object2.updateMatrix();
    object2.matrixWorld.copy(object2.matrix);
    return object2;
  }
  divide(e, side) {
    for (const pair of this.pairs) {
      const { mesh, shares, parts } = pair;
      const o = mesh.parent !== null;
      if (!parts.length) {
        if (side.left < 1) {
          return false;
        }
        side.left -= shares.length;
        for (const share of shares) {
          const place = this.place(
            materialsOf5(materialsOf4(mesh.geometry, share), mesh.name, share, mesh.material, this.lod),
          );
          this.memory.upload(place.geometry);
          parts.push(place);
          this.cells[share.cell].meshes.push(place);
        }
      } else if (!o) {
        continue;
      }
      if (o) {
        mesh.removeFromParent();
        for (const part of parts) {
          part.castShadow = part.userData.near > 0;
          part.material = mesh.material;
          part.userData.share = mesh.userData.share;
          part.userData.waits = mesh.userData.waits;
          part.static = mesh.static;
          part.userData.fresh = 2;
          part.frustumCulled = false;
          e.add(part);
        }
        if (!mesh.castShadow) {
          doMaterials3(mesh);
        }
      }
    }
    return true;
  }
  unite(e) {
    for (const { mesh, parts } of this.pairs) {
      if (!parts.some((part) => part.parent)) {
        continue;
      }
      for (const part of parts) {
        part.removeFromParent();
      }
      const material = this.material(mesh.name);
      mesh.material = materialOf(material);
      mesh.userData.share = 2;
      mesh.castShadow = mesh.userData.near > 0;
      mesh.static = mesh.material === material;
      mesh.userData.waits = materialsFlag && mesh.name === 'solid' && !mesh.static;
      e.add(mesh);
    }
  }
  hide() {
    this.whole.hide();
    for (const cell of this.cells) {
      cell.hide();
    }
  }
  dispose(e = Infinity) {
    this.hide();
    for (const parse of [...this.cells, this.whole]) {
      while (parse.meshes.length) {
        if (e-- <= 0) {
          return false;
        }
        this.memory.free(parse.meshes.pop());
      }
    }
    this.pairs.length = 0;
    for (const e of this.rows.splice(0)) {
      TileLooks.here.give(e.at, e.n);
    }
    return true;
  }
}
const materialsOf = (piece) =>
  piece.index.byteLength +
  (piece.packed
    ? piece.packed.place.byteLength * 2 + piece.packed.rows.byteLength
    : piece.position.byteLength + piece.normal.byteLength + piece.uv.byteLength + piece.look.byteLength);
const nothing = () => {};
export function materialsOf2(material) {
  let material2 = byKey.get(material);
  if (!material2) {
    material2 = material.clone();
    material2.name = material.name + '.fade';
    const maskNode = material2.maskNode;
    material2.maskNode = maskNode ? bool(maskNode).and(materialsValue) : materialsValue;
    byKey2.set(material2, maskNode);
    byKey.set(material, material2);
  }
  return material2;
}
export function doMaterials2() {
  materialsFlag = true;
}
export function materialsOf3(worn) {
  let t = true;
  for (const built of worn) {
    t = pieceOf(built.channel, built.worn) && t;
  }
  return t;
}
function materialsOf4(geometry, share) {
  const bufferGeometry = new BufferGeometry();
  for (const t in geometry.attributes) {
    bufferGeometry.setAttribute(t, geometry.getAttribute(t));
  }
  bufferGeometry.userData = geometry.userData;
  return packedRowsOf2(bufferGeometry, share);
}
export function materialsOf5(e, channel, piece, material, lod) {
  const mesh = new Mesh(e, material);
  mesh.name = channel;
  mesh.renderOrder = loadingTable2[channel] ?? 0;
  mesh.matrixAutoUpdate = false;
  mesh.updateMatrixWorld = nothing;
  mesh.castShadow = piece.near > 0;
  mesh.receiveShadow = true;
  mesh.layers.enable(0);
  if (piece.near) {
    mesh.layers.enable(3);
  }
  if (piece.far) {
    mesh.layers.enable(4);
  }
  mesh.userData = {
    share: 2,
    fresh: 0,
    near: piece.near,
    far: piece.far,
    lod,
  };
  if (e.userData.told) {
    mesh.userData.pulled = TileLooks.here.pulled;
  }
  mesh.onBeforeShadow = onBeforeShadow;
  mesh.onAfterShadow = onAfterShadow;
  return mesh;
}
function doMaterials3(mesh) {
  const { min, max } = mesh.geometry.boundingBox;
  const { x, z } = mesh.position;
  loading.changed(x + min.x, min.y, z + min.z, x + max.x, max.y, z + max.z);
}
function onBeforeShadow(e, t, n, mesh, geometry) {
  const isEnabled = mesh.layers.isEnabled(4) && !mesh.layers.isEnabled(3);
  geometry.drawRange.count = isEnabled ? t.userData.far : t.userData.near;
}
function onAfterShadow(e, t, n, r, geometry) {
  geometry.drawRange.count = Infinity;
}
