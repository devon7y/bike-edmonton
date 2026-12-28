// @ts-nocheck
import { luminance, mix, sRGBTransferOETF, uniform, vec3 } from 'three/tsl';
import { Vector3 } from 'three/webgpu';
import { same, same3 } from './pass.ts';

const out = {
  key: 0.17,
  holds: 0.3,
  lifts: 0.32,
  contrast: 1.53,
  pivot: 0.42,
  white: 3,
  air: 0,
};
const developTable = {
  key: 0.24,
  holds: 0.1,
  lifts: 0.1,
  contrast: 1.65,
  pivot: 0.42,
  white: 2.4,
  air: 0,
};
const developTable2 = {
  ...developTable,
  air: 0.075,
};
const developList = [out, developTable, developTable2];
const developList2 = [
  {
    ...out,
    holds: 0.5,
    lifts: 0.24,
    contrast: 1.62,
    white: 4.5,
  },
  {
    ...developTable,
    contrast: 1.76,
    air: 0.03,
  },
  {
    ...developTable2,
    contrast: 1.72,
    air: 0.095,
  },
];
const developNumber = 1.05;
const out2 = {
  red: 0.07,
  blue: 0.09,
  saturation: 0.1,
  key: 0.42,
};
const developNumber2 = 2.4;
const developNumber3 = 1.5;
const developNumber4 = 0.24;
const developNumber5 = 0.25;
const developList3 = [0.82, 1, 1.12];
export class Develop {
  balance = uniform(new Vector3(1, 1, 1));
  saturation = uniform(developNumber);
  look = {
    key: uniform(out.key),
    holds: uniform(out.holds),
    lifts: uniform(out.lifts),
    contrast: uniform(out.contrast),
    pivot: uniform(out.pivot),
    white: uniform(out.white),
    air: uniform(out.air),
  };
  film = false;
  height(e) {
    const [list, list2, list3] = this.film ? developList2 : developList;
    const i = developOf(e, 40, 260);
    const a = developOf(e, 400, 1500);
    for (const key of keys) {
      this.look[key].value = list[key] + (list2[key] - list[key]) * i + (list3[key] - list2[key]) * a;
    }
    if (this.film) {
      return;
    }
    const o = developOf(e, 350, 3200);
    this.balance.value.x *= 1 + out2.red * o;
    this.balance.value.z *= 1 - out2.blue * o;
    this.saturation.value = developNumber + out2.saturation * o;
    this.look.key.value *= 1 + out2.key * o;
  }
  shade(e, t) {
    const same2 = same(luminance(t).max(0.00001).div(this.look.key).log2()).toVar();
    const exp2 = same2
      .greaterThan(0)
      .select(
        same2.mul(this.look.holds).add(same2.sub(developNumber3).max(0).mul(developNumber4)).min(developNumber2),
        same2.mul(this.look.lifts).max(-0.8),
      )
      .negate()
      .exp2();
    const vec3_2 = vec3(...developList3).mul(this.look.air);
    const same4 = same3(e.mul(this.balance).mul(exp2).sub(vec3_2).div(this.look.air.oneMinus()).max(0)).toVar();
    const same5 = same3(same4.mul(0.93).add(luminance(same4).mul(0.07))).toVar();
    const x = same5.x.max(same5.y).max(same5.z).max(0.00001).toVar();
    const same6 = same5.mul(developOf2(x, this.look.white).div(x));
    const vec3_3 = vec3(
      developOf2(same5.x, this.look.white),
      developOf2(same5.y, this.look.white),
      developOf2(same5.z, this.look.white),
    );
    const same7 = same3(sRGBTransferOETF(mix(vec3_3, same6, 0.55).clamp(0, 1))).toVar();
    const { pivot, contrast } = this.look;
    const p = same7.div(pivot).pow(vec3(contrast)).mul(pivot);
    const m = same7.oneMinus().div(pivot.oneMinus()).max(0).pow(vec3(contrast)).mul(pivot.oneMinus()).oneMinus();
    const same8 = same3(
      vec3(
        same7.x.lessThan(pivot).select(p.x, m.x),
        same7.y.lessThan(pivot).select(p.y, m.y),
        same7.z.lessThan(pivot).select(p.z, m.z),
      ),
    ).toVar();
    const luminance2 = luminance(same8);
    return same3(mix(vec3(luminance2), same8, this.saturation).clamp(0, 1));
  }
}
const keys = Object.keys(out);
const developOf = (e, t, n) => {
  const r = Math.min(1, Math.max(0, (e - t) / (n - t)));
  return r * r * (3 - 2 * r);
};
function developOf2(x, white) {
  const x2 = x.mul(x.add(0.006).div(x.add(0.018)));
  const r = x2.sub(developNumber5).max(0).div(0.75);
  const i = white.sub(developNumber5).div(0.75);
  const a = r.mul(r.div(i.mul(i)).add(1)).div(r.add(1));
  return same(x2.min(developNumber5).add(a.mul(0.75)));
}
