// @ts-nocheck
import { BufferAttribute, BufferGeometry, LinearMipmapLinearFilter, MeshStandardNodeMaterial } from 'three/webgpu';
import { float, normalMap, texture, vec3 } from 'three/tsl';
import { gunzipOf2 } from '../core/gunzip.ts';

export const needs = ['props/scans.bin', 'props/scans.c.avif', 'props/scans.n.avif'];
const name = 'furniture.scan';
function scansOf(e, t) {
  const meshStandardMaterial = new MeshStandardNodeMaterial();
  const texture2 = texture(e);
  const texture3 = texture(t);
  meshStandardMaterial.name = name;
  const x = texture3.x.mul(2).sub(1);
  const y = texture3.y.mul(2).sub(1);
  const sqrt = float(1).sub(x.mul(x)).sub(y.mul(y)).max(0.04).sqrt();
  meshStandardMaterial.colorNode = texture2.rgb;
  meshStandardMaterial.normalNode = normalMap(vec3(texture3.x, texture3.y, sqrt.mul(0.5).add(0.5)));
  meshStandardMaterial.roughnessNode = texture3.z.clamp(0.2, 1);
  meshStandardMaterial.metalnessNode = float(0);
  return meshStandardMaterial;
}
export async function scansOf2(ctx) {
  const [t, n, r] = await Promise.all([
    ctx.files.bytes(needs[0]).then(gunzipOf2),
    ctx.files.texture(needs[1], {
      srgb: true,
    }),
    ctx.files.texture(needs[2], {
      srgb: false,
    }),
  ]);
  for (const dataArrayTexture of [n, r]) {
    dataArrayTexture.minFilter = LinearMipmapLinearFilter;
    dataArrayTexture.generateMipmaps = true;
    dataArrayTexture.anisotropy = 8;
  }
  ctx.materials.make(name, () => scansOf(n, r));
  const i = new DataView(t).getUint32(0, true);
  const parse = JSON.parse(new TextDecoder().decode(new Uint8Array(t, 4, i)));
  const o = 4 + i;
  const byKey = new Map();
  const fn = (e) => (e + 3) & -4;
  for (const [key, thing] of Object.entries(parse.things)) {
    byKey.set(
      key,
      thing.map(({ vertices, corners, at }) => {
        let s = o + at;
        const l = new Int16Array(t, s, vertices * 4);
        s = fn(s + l.byteLength - o) + o;
        const u = new Int8Array(t, s, vertices * 4);
        s = fn(s + u.byteLength - o) + o;
        const d = new Uint16Array(t, s, vertices * 2);
        s = fn(s + d.byteLength - o) + o;
        const geometry = new BufferGeometry();
        const list = new Float32Array(vertices * 3);
        for (let i = 0; i < vertices; i++) {
          for (let i2 = 0; i2 < 3; i2++) {
            list[i * 3 + i2] = l[i * 4 + i2] / parse.scale;
          }
        }
        geometry.setAttribute('position', new BufferAttribute(list, 3));
        geometry.setAttribute('normal', new BufferAttribute(u, 4, true));
        geometry.setAttribute('uv', new BufferAttribute(d, 2, true));
        geometry.setIndex(new BufferAttribute(new Uint16Array(t, s, corners), 1));
        return [
          {
            geometry,
            material: ctx.materials.get(name),
            shadow: 'near',
          },
        ];
      }),
    );
  }
  return byKey;
}
