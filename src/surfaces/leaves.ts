// @ts-nocheck
import { MeshStandardNodeMaterial } from 'three/webgpu';
import {
  Fn,
  cameraViewMatrix,
  mix,
  normalViewGeometry,
  positionGeometry,
  positionLocal,
  positionPrevious,
  sin,
  smoothstep,
  specularF90,
  texture,
  uv,
  vec3,
  vec4,
} from 'three/tsl';
import { formOf, makeColour, picturesOf3 } from './pictures.ts';
import { localOf4, localOf5 } from './local.ts';
import { wetValue } from './wet.ts';
import { varying, varying2, varying3 } from './varyings.ts';

class Material extends MeshStandardNodeMaterial {
  static get type() {
    return 'MeshStandardNodeMaterial';
  }
  setupSpecular() {
    super.setupSpecular();
    specularF90.assign(0.2);
  }
}
export function makeLeaves(ctx) {
  const t = ctx.quality.tier === 'phone' ? 2 : 1;
  const colour = makeColour(ctx, 'surfaces.leaves', 2048 / t, 1, formOf(ctx), {
    srgb: true,
    anisotropy: 4,
  });
  const colour2 = makeColour(ctx, 'surfaces.leafRelief', 1024 / t, 1, formOf(ctx), {
    anisotropy: 4,
  });
  const ready = ctx.files
    .json('tex/leaves/index.json')
    .then(
      () => true,
      () => false,
    )
    .then((json) =>
      picturesOf3(
        ctx,
        {
          kind: 'cutout',
          layer: 'leaves',
          sharp: true,
        },
        json
          ? {
              colour: 'tex/leaves/c.avif',
              detail: 'tex/leaves/d.avif',
            }
          : {},
        {
          colour,
          relief: colour2,
        },
        0,
        {
          rank: 0.9,
        },
      ),
    )
    .then(() => {
      colour.send();
      colour2.send();
      performance.mark('pictures.leaves');
    });
  const { time, wind, sunDir } = ctx.sky.nodes;
  const material = new Material();
  material.name = 'leaf';
  material.side = 2;
  material.userData.animated = true;
  const fn = (e) => {
    const positionGeometry2 = positionGeometry;
    const y = varying3.y.mul(6.283);
    const r = wind.length().min(8);
    const sin2 = sin(e.mul(0.9).add(positionGeometry2.x.mul(0.13)).add(positionGeometry2.z.mul(0.17)).add(y.mul(0.3)))
      .mul(0.5)
      .add(0.6);
    const a = e.mul(2.1).add(y);
    const s = e.mul(7.3).add(y.mul(5));
    return vec3(sin(a), sin(s).mul(0.35), sin(a.mul(1.31).add(1.7)))
      .add(wind.mul(0.35))
      .mul(sin2)
      .mul(r)
      .mul(varying3.x)
      .mul(0.028);
  };
  material.positionNode = Fn(() => {
    positionPrevious.assign(positionGeometry.add(fn(wetValue)));
    return positionLocal.add(fn(time));
  })();
  const texture2 = texture(colour.texture, uv());
  const depth = localOf4(texture(colour2.texture, uv()));
  const smoothstep2 = smoothstep(0.08, 0.6, varying3.z);
  const smoothstep3 = smoothstep(0.55, 1, varying3.z);
  const varying4 = varying2;
  const vec3_2 = vec3(0.42, 0.24, 0.035);
  const vec3_3 = vec3(0.17, 0.083, 0.03);
  const rgb = texture2.rgb.mul(2);
  material.colorNode = vec4(
    rgb
      .mul(mix(mix(varying4, vec3_2.mul(varying2.g.mul(2.2).add(0.45)), smoothstep2), vec3_3, smoothstep3))
      .mul(varying.z.mul(0.5).add(0.5)),
    1,
  );
  material.maskNode = texture2.a.greaterThan(0.5);
  material.aoNode = varying.z;
  material.roughnessNode = depth.w.sub(varying.y.mul(0.3));
  material.normalNode = Fn(() => {
    const vec3_2 = vec3(normalViewGeometry);
    const vec3_3 = vec3_2
      .add(localOf5(uv(), vec3_2, depth.xy.sub(0.5).mul(1.6)))
      .normalize()
      .toVar();
    const transformDirection = cameraViewMatrix.transformDirection(sunDir).toVar();
    const r = vec3_3.dot(transformDirection).negate().max(0).mul(varying3.w.mul(depth.z).mul(2.6)).toVar();
    return vec3_3.add(transformDirection.mul(r)).normalize();
  })();
  return {
    material,
    ready,
  };
}
