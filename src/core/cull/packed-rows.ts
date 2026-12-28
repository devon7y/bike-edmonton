// @ts-nocheck
import { Box3, BufferAttribute, BufferGeometry, Sphere, Vector2, Vector3 } from 'three/webgpu';

const packedRowsTable = {
  position: new BufferAttribute(new Float32Array(3), 3),
  normal: new BufferAttribute(new Int8Array(4), 4, true),
  uv: new BufferAttribute(new Float32Array(2), 2),
  look: new BufferAttribute(new Uint32Array(3), 3),
};
export const promise = new Set(Object.values(packedRowsTable));
export function packedRowsOf(piece, at = 0) {
  const geometry = new BufferGeometry();
  if (piece.packed) {
    const { place, spot, key, scale } = piece.packed;
    for (const [key, value] of Object.entries(packedRowsTable)) {
      geometry.setAttribute(key, value);
    }
    geometry.setAttribute('place', new BufferAttribute(place, 2));
    geometry.setAttribute('spot', new BufferAttribute(spot, 1));
    geometry.setAttribute('key', new BufferAttribute(key, 1));
    geometry.userData.told = new Vector2(at, scale);
    return packedRowsOf2(geometry, piece);
  }
  geometry.setAttribute('position', new BufferAttribute(piece.position, 3));
  geometry.setAttribute('normal', new BufferAttribute(piece.normal, 4, true));
  geometry.setAttribute('uv', new BufferAttribute(piece.uv, 2));
  geometry.setAttribute('look', new BufferAttribute(piece.look, 3));
  return packedRowsOf2(geometry, piece);
}
export function packedRowsOf2(bufferGeometry, { index, box: [i, a, c, l, u, d] }) {
  bufferGeometry.setIndex(new BufferAttribute(index, 1, true));
  bufferGeometry.boundingBox = new Box3(new Vector3(i, a, c), new Vector3(l, u, d));
  bufferGeometry.boundingSphere = bufferGeometry.boundingBox.getBoundingSphere(new Sphere());
  return bufferGeometry;
}
