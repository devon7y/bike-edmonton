// @ts-nocheck
export const makeMaths = () => ({
  x: 0,
  y: 2,
  z: 0,
  yaw: 0,
  vx: 0,
  vy: 0,
  vz: 0,
  speed: 0,
  height: 2,
  walls: 0.4,
  left: 12,
  right: 12,
  under: 0,
  outside: 1,
  night: 0,
  wet: 0,
});
const mathsNumber = 70;
const mathsNumber2 = 12;
export class Maths {
  far = new Float32Array(mathsNumber2).fill(25);
  turn = 0;
  look(out, t) {
    const turn = (this.turn = (this.turn + 5) % mathsNumber2);
    const r = (turn / mathsNumber2) * Math.PI * 2;
    const sin = Math.sin(r);
    const cos = -Math.cos(r);
    const y = t.y + 4;
    this.far[turn] = mathsNumber * out.sweep(t.x, t.z, t.x + sin * mathsNumber, t.z + cos * mathsNumber, y);
    let far = mathsNumber;
    let far2 = mathsNumber;
    let l = 0;
    for (let i = 0; i < mathsNumber2; i++) {
      const far3 = this.far[i];
      const sin = Math.sin((i / mathsNumber2) * Math.PI * 2 - t.yaw);
      l += 1 / (1 + (far3 / 14) ** 2);
      if (sin > 0.6) {
        far2 = Math.min(far2, far3);
      } else if (sin < -0.6) {
        far = Math.min(far, far3);
      }
    }
    const u = Math.min(1, Math.max(0, 1 - (t.height - 8) / 40));
    t.walls += (Math.min(1, (l / mathsNumber2) * 1.7) * u - t.walls) * 0.25;
    t.left += (far - t.left) * 0.35;
    t.right += (far2 - t.right) * 0.35;
  }
}
export const gainOf = (level) => 10 ** (level / 20);
export const clamp = (value, low = 0, high = 1) => (value < low ? low : value > high ? high : value);
export const mathsOf = (height, reach, reach2) => {
  const clamp2 = clamp((height - reach) / (reach2 - reach));
  return clamp2 * clamp2 * (3 - 2 * clamp2);
};
