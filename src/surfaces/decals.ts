// @ts-nocheck
import {
  Fn,
  If,
  cameraViewMatrix,
  dFdx,
  dFdy,
  float,
  mix,
  normalLocal,
  normalViewGeometry,
  normalWorldGeometry,
  positionLocal,
  property,
  smoothstep,
  texture,
  uv,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { MeshStandardNodeMaterial } from 'three/webgpu';
import { doLayers2 } from '../post/layers.ts';
import { solidsOf } from './solids.ts';
import { doPictures, formOf, isPictures, makeColour, picturesOf } from './pictures.ts';
import { localNumber, localOf, localOf2, localOf3, localOf4, localOf5, varying, y } from './local.ts';
import { names } from '../street/marks.ts';
import { piece2 } from './piece.ts';
import { names as names2, wallsTable } from './walls.ts';
import { varying as varying2, varying2 as varying2_2, varying3 } from './varyings.ts';

const decalsOf = (x) => smoothstep(0.01, 0.08, x);
export function decalsOf2(ctx) {
  const form = formOf(ctx);
  const n = ctx.quality.tier === 'phone' ? (isPictures(ctx) ? 2 : 4) : 1;
  const r = 'tex/decals';
  const look = solidsOf(ctx);
  const wet = ctx.sky.nodes.wet;
  const colour = makeColour(ctx, 'surfaces.marks', 512 / n, names.length, form, {
    srgb: true,
    coarse: true,
  });
  const colour2 = makeColour(ctx, 'surfaces.markRelief', 256 / n, names.length, form, {
    anisotropy: 4,
    coarse: true,
  });
  picturesOf(ctx, r)
    .then((promise) =>
      doPictures(
        ctx,
        'marks',
        'cutout',
        names.slice(1).map((name, index) => ({
          name,
          layer: index + 1,
          wish: piece2.wishes[index + 1],
          there() {
            piece2.there[index + 1] = true;
          },
        })),
        (e) =>
          promise.has(e)
            ? {
                colour: `${r}/${e}.c.avif`,
                detail: `${r}/${e}.d.avif`,
              }
            : {},
        {
          colour,
          relief: colour2,
        },
      ),
    )
    .then(() => {
      colour.send();
      colour2.send();
      piece2.there.fill(true);
      performance.mark('pictures.marks');
    });
  const areas = wallsTable['ground.asphalt'];
  const index = names2.indexOf(areas.layer);
  const meshStandardMaterial = new MeshStandardNodeMaterial();
  meshStandardMaterial.name = 'decal';
  doLayers2(meshStandardMaterial);
  meshStandardMaterial.depthWrite = false;
  const polygonOffsetFactor = ctx.renderer.reversedDepthBuffer ? 1 : -1;
  meshStandardMaterial.polygonOffset = true;
  meshStandardMaterial.polygonOffsetFactor = polygonOffsetFactor;
  meshStandardMaterial.polygonOffsetUnits = polygonOffsetFactor * 4;
  meshStandardMaterial.positionNode = positionLocal.add(normalLocal.mul(0.002));
  const opacityNode = property('float', 'fwCover');
  const roughnessNode = property('float', 'fwFilm');
  const property2 = property('vec4', 'fwOwn');
  const normalNode = property('vec3', 'fwBump');
  meshStandardMaterial.colorNode = Fn(() => {
    const int = varying3.x.mul(255).add(0.5).toInt().toVar();
    const uv2 = uv().toVar();
    const slope = dFdx(uv2).toVar();
    const slope2 = dFdy(uv2).toVar();
    const vec4_2 = vec4(1).toVar();
    property2.assign(vec4(0.5, 0.5, 0.82, 0));
    If(int.greaterThan(0), () => {
      vec4_2.assign(texture(colour.texture, uv2).depth(int).grad(slope.mul(localNumber), slope2.mul(localNumber)));
      property2.assign(
        localOf4(texture(colour2.texture, uv2).depth(int).grad(slope.mul(localNumber), slope2.mul(localNumber))),
      );
    });
    const d = localOf().toVar();
    const g = localOf2(d).toVar();
    const _ = localOf3(look.wear, g.add(varying3.w.mul(37)), 31).toVar();
    const v = localOf3(look.wear, g, 233).toVar();
    const float2 = float(0.5).sub(uv2.sub(0.5).abs()).toVar();
    const z = varying3.z.mul(0.5).add(0.0001);
    const smoothstep2 = smoothstep(0, z, float2.x.min(float2.y).add(_.z.sub(0.5).mul(varying3.z).mul(0.2))).toVar();
    If(varying3.z.lessThan(0.004), () => {
      smoothstep2.assign(1);
    });
    const S = dFdx(g).length().add(dFdy(g).length()).toVar();
    const depth = localOf4(
      texture(look.relief, varying.xz.mul(vec2(1, -1)).div(areas.w)).depth(float(index).toInt()),
    ).toVar();
    const w = depth.w;
    const T = float(0.75).sub(w).mul(0.8).add(0.25).add(v.z.mul(0.15)).add(_.w.mul(0.35)).toVar();
    const E = smoothstep(0.004, 0.03, S)
      .mul(0.145)
      .add(smoothstep(0.1, 0.6, S).mul(0.055))
      .add(0.05)
      .toVar();
    const x = varying2.x.mul(0.5).add(0.12).toVar();
    const smoothstep3 = smoothstep(x.sub(E), x.add(E), T).mul(varying2.x.mul(0.3).oneMinus());
    If(int.equal(0), () => {
      const e = slope.abs().add(slope2.abs()).max(0.00001).toVar();
      const i = e.mul(0.5);
      const a = uv2
        .add(i)
        .min(vec2(1))
        .sub(uv2.sub(i).max(vec2(0)))
        .div(e)
        .clamp(0, 1)
        .toVar();
      vec4_2.a.assign(a.x.mul(a.y));
    });
    opacityNode.assign(
      vec4_2.a
        .mul(varying3.y)
        .mul(smoothstep2)
        .mul(mix(float(1), smoothstep3, decalsOf(varying2.x))),
    );
    roughnessNode.assign(
      property2.z
        .sub(varying2.y.mul(0.6))
        .mul(mix(float(1), float(0.45), wet.mul(y.max(0))))
        .clamp(0.04, 1),
    );
    const vec3_2 = vec3(normalViewGeometry).toVar();
    If(y.greaterThan(0.9).and(S.lessThan(0.05)), () => {
      const xy = depth.xy
        .sub(0.5)
        .mul(2 * areas.relief * 0.7)
        .mul(smoothstep(0.1, 0.4, property2.z));
      vec3_2.assign(cameraViewMatrix.transformDirection(normalWorldGeometry.add(vec3(xy.x, 0, xy.y.negate()))));
    });
    normalNode.assign(vec3_2.add(localOf5(uv2, vec3_2, property2.xy.sub(0.5).mul(2))).normalize());
    return vec4_2.rgb
      .mul(varying2_2)
      .mul(varying2.x.mul(_.z.mul(0.5).add(0.15)).oneMinus())
      .mul(_.x.sub(0.5).mul(0.16).add(1))
      .mul(mix(float(1), float(0.7), wet))
      .mul(varying2.z);
  })();
  meshStandardMaterial.opacityNode = opacityNode;
  meshStandardMaterial.roughnessNode = roughnessNode;
  meshStandardMaterial.metalnessNode = property2.w;
  meshStandardMaterial.normalNode = normalNode;
  return meshStandardMaterial;
}
