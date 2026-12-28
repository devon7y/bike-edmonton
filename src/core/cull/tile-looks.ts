// @ts-nocheck
import { DataTexture, NearestFilter, RGBAIntegerFormat, UnsignedIntType, Vector2 } from 'three/webgpu';
import { attribute, ivec2, select, textureLoad, uintBitsToFloat, uniform, unpackSnorm4x8, vec3 } from 'three/tsl';
import { formatsNumber2 } from './formats.ts';
import { Space } from './space.ts';
import { limitsOf2 } from './limits.ts';
import { textureOf } from '../textures.ts';
import { letGo } from '../let-go.ts';
import { makePiece } from './piece-geometry.ts';

const tileLooksNumber = 1024;
const tileLooksNumber2 = 512;
export class TileLooks {
  renderer;
  static here = null;
  pulled;
  space = new Space(tileLooksNumber * tileLooksNumber2);
  texture;
  constructor(renderer) {
    this.renderer = renderer;
    const texture = (this.texture = textureOf(
      new DataTexture(
        new Uint32Array(tileLooksNumber * tileLooksNumber2 * 4),
        tileLooksNumber,
        tileLooksNumber2,
        RGBAIntegerFormat,
        UnsignedIntType,
      ),
    ));
    texture.name = 'tiles.looks';
    texture.magFilter = texture.minFilter = NearestFilter;
    texture.internalFormat = 'RGBA32UI';
    texture.needsUpdate = true;
    renderer.initTexture(texture);
    const onObjectUpdate = uniform(new Vector2(0, 1)).onObjectUpdate(
      (e) => e.object?.geometry?.userData.told ?? new Vector2(0, 1),
    );
    const attribute2 = attribute('place', 'uvec2');
    const vertexIndex = attribute('spot', 'uint');
    const attribute3 = attribute('key', 'uint');
    const s = 2 ** 20 - 1;
    const uint = onObjectUpdate.x.toUint();
    const fn = (vertexIndex) =>
      textureLoad(texture, ivec2(vertexIndex.bitAnd(1023), vertexIndex.shiftRight(Math.log2(tileLooksNumber))));
    const look = fn(uint.add(attribute3.bitAnd(16777215)));
    const fn2 = () => fn(uint.add(vertexIndex.shiftRight(1)));
    this.pulled = {
      position: vec3(
        attribute2.x.bitAnd(s),
        attribute2.x.shiftRight(20).bitOr(attribute2.y.shiftRight(20).shiftLeft(12)),
        attribute2.y.bitAnd(s),
      )
        .mul(formatsNumber2)
        .sub(vec3(64, 256, 64))
        .mul(onObjectUpdate.y),
      normal: unpackSnorm4x8(look.x),
      look: look.yzw,
      uv: limitsOf2(attribute3.shiftRight(24), vertexIndex, () =>
        uintBitsToFloat(select(vertexIndex.bitAnd(1).equal(0), fn2().xy, fn2().zw)),
      ),
    };
    TileLooks.here = this;
  }
  take(piece) {
    const { rows } = piece.packed;
    const count = rows.length / 4;
    const at = this.space.take(count);
    if (at < 0) {
      return {
        piece: makePiece(piece),
        at: 0,
        n: 0,
      };
    }
    const { backend } = this.renderer;
    const { gl, state } = backend;
    state.bindTexture(gl.TEXTURE_2D, backend.get(this.texture).textureGPU);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    for (let e = 0; e < count;) {
      const i = (at + e) % tileLooksNumber;
      const count2 = Math.min(tileLooksNumber - i, count - e);
      const s = i ? 1 : Math.max(1, Math.floor((count - e) / tileLooksNumber));
      const count3 = i || count2 < tileLooksNumber ? count2 : tileLooksNumber * s;
      gl.texSubImage2D(
        gl.TEXTURE_2D,
        0,
        i,
        Math.floor((at + e) / tileLooksNumber),
        count2,
        count3 / count2,
        gl.RGBA_INTEGER,
        gl.UNSIGNED_INT,
        rows,
        e * 4,
      );
      e += count3;
    }
    state.unbindTexture();
    letGo(rows);
    return {
      piece,
      at,
      n: count,
    };
  }
  give(e, t) {
    this.space.give(e, t);
  }
}
