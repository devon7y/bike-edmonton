// @ts-nocheck
import { MeshStandardNodeMaterial } from 'three/webgpu';

export function makeMaterials(fn) {
  const byKey = new Map();
  const cache = new Map();
  const fn2 = (name) => {
    console.warn('no material ' + name + ' yet');
    const meshStandardMaterial = new MeshStandardNodeMaterial({
      vertexColors: true,
      roughness: 0.85,
    });
    meshStandardMaterial.name = name;
    return meshStandardMaterial;
  };
  return {
    make(e, n) {
      if (byKey.has(e)) {
        throw Error('the material ' + e + ' is made twice');
      }
      byKey.set(e, n);
    },
    get(i) {
      let a = cache.get(i);
      if (!a) {
        const fn3 = byKey.get(i);
        cache.set(i, (a = fn3 ? fn3(fn()) : fn2(i)));
        a.name ||= i;
      }
      return a;
    },
    names: () => [...cache.keys()],
  };
}
