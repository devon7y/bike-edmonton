// @ts-nocheck
import { BufferGeometry } from 'three/webgpu';
import { loading } from './loading.ts';
import { doSolidNames } from './solid-names.ts';
import { isPhone } from './quality.ts';

const warmMeshesNumber = 4;
const drawRange = {
  start: 0,
  count: 3,
};
const warmMeshesNumber2 = 6;
const warmMeshesNumber3 = 5;
const warmMeshesNumber4 = 3;
const warmMeshesTable = {
  atOnce: 3,
  active: 14,
  shownFor: 2,
};
const warmMeshesNumber5 = 12;
const byKey = new WeakMap();
const warmMeshesTable2 = {
  opening: 0,
  walls: 1,
  street: 2,
  rider: 3,
  later: 4,
};
function warmMeshesOf(mesh) {
  const geometry = mesh.geometry;
  const material = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  let r =
    mesh.type +
    (mesh.receiveShadow ? 'r' : '') +
    (mesh.castShadow ? 'c' : '') +
    (geometry.index ? 'i' : '') +
    mesh.layers.mask;
  for (const material2 of material) {
    r += material2.uuid + material2.version;
  }
  for (const e in geometry.attributes) {
    const attribute = geometry.attributes[e];
    r += e + attribute.itemSize + (attribute.normalized ? 'n' : '') + (attribute.array?.BYTES_PER_ELEMENT ?? '');
  }
  return r;
}
function warmMeshesOf2(geometry) {
  for (const value of Object.values(geometry.attributes)) {
    const data = 'data' in value ? value.data : value;
    if (('isInstancedBufferAttribute' in data || 'isInstancedInterleavedBuffer' in data) && data.count < 1) {
      return 0;
    }
  }
  return 1;
}
function warmMeshesOf3(geometry) {
  let create = byKey.get(geometry);
  if (!create) {
    byKey.set(geometry, (create = Object.create(Object.getPrototypeOf(geometry))));
    const { id, uuid } = new BufferGeometry();
    Object.assign(create, geometry, {
      id,
      uuid,
      drawRange,
      _listeners: undefined,
    });
  }
  create.index = geometry.index;
  if ('instanceCount' in geometry) {
    create.instanceCount = geometry.instanceCount;
  }
  return create;
}
export function makeWarmMeshes(scene, fn, fn2, fn3, fn4) {
  const seen = new Set();
  const o = [];
  const byKey = new Map();
  const list = [];
  const list2 = [];
  const list3 = [];
  const list4 = [];
  let f = false;
  let p = 0;
  let m = 0;
  let h = 0;
  function fn5() {
    const seen2 = new Set(list4.map((e) => e.kind));
    list.length = list2.length = list3.length = 0;
    byKey.clear();
    scene.traverse((e) => {
      const mesh = e;
      if (!mesh.material || !mesh.geometry) {
        return;
      }
      byKey.set(mesh.geometry, (byKey.get(mesh.geometry) ?? 0) + 1);
      const kind = warmMeshesOf(mesh);
      if (seen.has(kind) || seen2.has(kind)) {
        return;
      }
      seen2.add(kind);
      const o = fn3(mesh);
      (o === 'opening' ? list : o === 'later' ? list3 : list2).push({
        mesh,
        kind,
      });
    });
    list2.sort((a, b) => warmMeshesTable2[fn3(a.mesh)] - warmMeshesTable2[fn3(b.mesh)]);
    f = true;
    h = 0;
  }
  function fn6(list, t, n) {
    const r = list[t];
    if (r !== n) {
      list[t] = n;
      o.push(() => {
        list[t] = r;
      });
    }
  }
  const v = () => {
    while (o.length) {
      o.pop()();
    }
  };
  function fn7(mesh, n) {
    const geometry = mesh.geometry;
    const mesh2 = mesh;
    const a = geometry.instanceCount === 0 || geometry.instanceCount === Infinity;
    let o = a || mesh2.count === 0;
    for (let mesh2 = mesh; mesh2 && mesh2 !== scene; mesh2 = mesh2.parent) {
      if (!mesh2.visible) {
        o = true;
        fn6(mesh2, 'visible', true);
      }
    }
    fn6(mesh, 'frustumCulled', false);
    if (a) {
      fn6(geometry, 'instanceCount', warmMeshesOf2(geometry));
    }
    if (mesh2.count === 0) {
      fn6(mesh2, 'count', Math.min(1, mesh2.instanceMatrix?.count ?? 1));
    }
    if (n && o) {
      if ((byKey.get(geometry) ?? 1) > 1) {
        fn6(mesh, 'geometry', warmMeshesOf3(geometry));
      } else {
        fn6(geometry, 'drawRange', drawRange);
      }
    }
  }
  return {
    reveal(e) {
      const r = e === 'insight';
      const o = fn2() - p;
      p = fn2();
      for (let count = list4.length - 1; count >= 0; count--) {
        const mesh = list4[count];
        if (fn(mesh.mesh)) {
          mesh.shown = 0;
        } else if (++mesh.shown > (isPhone() ? warmMeshesTable.shownFor : warmMeshesNumber)) {
          seen.add(mesh.kind);
          list4.splice(count, 1);
          doSolidNames(mesh.mesh.name);
        }
      }
      if (
        e === 'opening' ||
        (!list.length &&
          !list2.length &&
          !list4.length &&
          !(r && list3.length && fn4()) &&
          (!r || !f || ++h > warmMeshesNumber5))
      ) {
        fn5();
      }
      if (r && o > warmMeshesNumber3) {
        m = isPhone() ? 0 : warmMeshesNumber4;
      } else if (m > 0) {
        m--;
      }
      if (!m) {
        const atOnce = r && o > 1 ? (isPhone() ? warmMeshesTable.atOnce : 1) : warmMeshesNumber2;
        const splice =
          list.length || e === 'opening'
            ? list.splice(0, atOnce)
            : list2.length || !r || list4.length >= warmMeshesNumber2
              ? list2.splice(0, isPhone() && list4.length >= warmMeshesTable.active ? 0 : atOnce)
              : list3.splice(0, +!!fn4());
        for (const { mesh, kind } of splice) {
          list4.push({
            mesh,
            kind,
            shown: 0,
          });
        }
      }
      loading.warming = list4.some((mesh) => mesh.mesh.castShadow);
      for (const mesh of list4) {
        fn7(mesh.mesh, r);
      }
      return v;
    },
    busy: () => !f || list.length + list2.length > 0 || list4.some((mesh) => fn3(mesh.mesh) !== 'later'),
    upTo: (e) =>
      !f ||
      list.length > 0 ||
      (list2.length > 0 && warmMeshesTable2[fn3(list2[0].mesh)] <= warmMeshesTable2[e]) ||
      list4.some(
        (mesh) => warmMeshesTable2[fn3(mesh.mesh)] <= warmMeshesTable2[e] && (fn(mesh.mesh) > 0 || mesh.shown < 1),
      ),
    left: () => list.length + list2.length,
    later: () => list3.length > 0 || list4.length > 0,
    line: () => {
      const fn2 = (list) => list.map(({ mesh }) => mesh.material.name);
      return {
        first: fn2(list),
        queue: fn2(list2),
        late: fn2(list3),
        active: list4.map((mesh) => mesh.mesh.material.name + ' ' + mesh.shown + ' ' + fn(mesh.mesh)),
      };
    },
  };
}
