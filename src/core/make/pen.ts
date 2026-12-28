// @ts-nocheck
export class Pen {
  xx;
  xy;
  xz;
  yx;
  yy;
  yz;
  zx;
  zy;
  zz;
  x;
  y;
  z;
  constructor(xx = 1, xy = 0, xz = 0, yx = 0, yy = 1, yz = 0, zx = 0, zy = 0, zz = 1, x = 0, y = 0, z = 0) {
    this.xx = xx;
    this.xy = xy;
    this.xz = xz;
    this.yx = yx;
    this.yy = yy;
    this.yz = yz;
    this.zx = zx;
    this.zy = zy;
    this.zz = zz;
    this.x = x;
    this.y = y;
    this.z = z;
  }
  within(t, n, r, i = 0, a = 0, o = 0) {
    const point = this.point(t, n, r);
    if (!i && !a && !o) {
      return new Pen(
        this.xx,
        this.xy,
        this.xz,
        this.yx,
        this.yy,
        this.yz,
        this.zx,
        this.zy,
        this.zz,
        point[0],
        point[1],
        point[2],
      );
    }
    const cos = Math.cos(i);
    const sin = Math.sin(i);
    const cos2 = Math.cos(a);
    const sin2 = Math.sin(a);
    const cos3 = Math.cos(o);
    const sin3 = Math.sin(o);
    const way = this.way(cos * cos3 - sin * sin2 * -sin3, sin3 * cos2, sin * cos3 + cos * -sin2 * sin3);
    const way2 = this.way(-cos * sin3 - sin * -sin2 * cos3, cos2 * cos3, -sin * sin3 + cos * -sin2 * cos3);
    const way3 = this.way(-sin * cos2, sin2, cos * cos2);
    return new Pen(
      way[0],
      way2[0],
      way3[0],
      way[1],
      way2[1],
      way3[1],
      way[2],
      way2[2],
      way3[2],
      point[0],
      point[1],
      point[2],
    );
  }
  point(e, t, n) {
    return [
      this.xx * e + this.xy * t + this.xz * n + this.x,
      this.yx * e + this.yy * t + this.yz * n + this.y,
      this.zx * e + this.zy * t + this.zz * n + this.z,
    ];
  }
  way(e, t, n) {
    return [
      this.xx * e + this.xy * t + this.xz * n,
      this.yx * e + this.yy * t + this.yz * n,
      this.zx * e + this.zy * t + this.zz * n,
    ];
  }
}
export class Pen2 {
  raw;
  frame;
  du;
  dv;
  constructor(raw, frame, du = 0, dv = 0) {
    this.raw = raw;
    this.frame = frame;
    this.du = du;
    this.dv = dv;
  }
  get count() {
    return this.raw.count;
  }
  surface(e, t, n) {
    this.raw.surface(e, t, n);
    return this;
  }
  tint(red, green, blue) {
    this.raw.tint(red, green, blue);
    return this;
  }
  shade(e) {
    this.raw.shade(e);
    return this;
  }
  data(e, t, n, r) {
    this.raw.data(e, t, n, r);
    return this;
  }
  vertex(x, y, z, nx, ny, nz, u, v) {
    const frame = this.frame;
    return this.raw.vertex(
      frame.xx * x + frame.xy * y + frame.xz * z + frame.x,
      frame.yx * x + frame.yy * y + frame.yz * z + frame.y,
      frame.zx * x + frame.zy * y + frame.zz * z + frame.z,
      frame.xx * nx + frame.xy * ny + frame.xz * nz,
      frame.yx * nx + frame.yy * ny + frame.yz * nz,
      frame.zx * nx + frame.zy * ny + frame.zz * nz,
      u + this.du,
      v + this.dv,
    );
  }
  triangle(e, t, n) {
    this.raw.triangle(e, t, n);
  }
  quad(a, b, c, d) {
    this.raw.quad(a, b, c, d);
  }
}
