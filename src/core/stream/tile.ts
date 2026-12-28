// @ts-nocheck
import { leftOf } from '../../far/far-space.ts';
import { materialsTable } from '../cull/materials.ts';

const tileNumber = 0.7;
const tileNumber2 = 0.35;
export class Tile {
  flat;
  close;
  parts = Array.from(
    {
      length: 5,
    },
    () => ({
      want: 1,
      lod: 1,
      coming: -1,
      entering: false,
      fade: 0,
    }),
  );
  leaving = false;
  left = 0;
  asked = null;
  told = -1;
  plain = true;
  dividing = false;
  divided = false;
  tx;
  tz;
  tell;
  spend;
  constructor(tx, tz, tell, spend) {
    this.tx = tx;
    this.tz = tz;
    this.tell = tell;
    this.spend = spend;
  }
  get wantsClose() {
    return this.parts.some((part) => part.want === 0);
  }
  settled(e, t = false) {
    return (
      this.told >= 0 &&
      (t && !e && this.asked === null
        ? this.left > 0
        : this.left === (this.asked ?? +!e) && (this.plain || this.asked !== null)) &&
      !this.dividing &&
      (!t || !this.wantsClose || !!this.close) &&
      this.parts.every((part) => part.lod === (t ? 1 : part.want) && part.coming < 0)
    );
  }
  move(e) {
    if (this.flat) {
      if (this.told < 0) {
        this.present(this.flat);
      }
      if (this.left === 0 || (this.left === 1 && this.plain)) {
        this.change(e);
      }
      if (!this.dividing && this.parts.every((part) => part.coming < 0)) {
        this.appear(e);
      }
      for (const birds of this.seen()) {
        birds.settle();
      }
      this.flat.stands?.(this.left === 1);
    }
  }
  behind(e) {
    for (const mate of this.seen()) {
      mate.behind(e);
    }
  }
  present(out) {
    this.told = out.lod;
    this.tell(out);
  }
  at(e) {
    return e === 0 ? this.close : this.flat;
  }
  shown() {
    return this.divided
      ? this.parts.map((part, index) => this.at(part.lod).cells[index])
      : this.flat
        ? [this.flat.whole]
        : [];
  }
  seen() {
    const list = this.list;
    list.length = 0;
    if (!this.flat || this.told < 0) {
      return list;
    }
    if (!this.divided || this.dividing) {
      list.push(this.flat.whole);
    }
    if (this.divided || this.dividing) {
      for (let i = 0; i < 5; i++) {
        const part = this.parts[i];
        list.push(this.at(part.lod).cells[i]);
        if (part.coming >= 0) {
          list.push(this.at(part.coming).cells[i]);
        }
      }
    }
    return list;
  }
  list = [];
  appear(ctx) {
    this.asked = ctx.share ?? null;
    if (ctx.share != null) {
      const plain = ctx.share <= 0 || ctx.share >= 1;
      if (this.left === ctx.share && this.plain === plain) {
        return;
      }
      for (const cell of this.shown()) {
        if (ctx.share <= 0) {
          cell.hide();
        } else {
          cell.dress(ctx.scene, materialsTable, plain ? 'plain' : ctx.share);
        }
        if (!plain) {
          cell.share = ctx.share;
        }
      }
      this.plain = plain;
      this.left = leftOf(this.tx, this.tz, ctx.share);
      return;
    }
    const t = !this.leaving && !ctx.high;
    if (t ? this.left === 1 && this.plain : this.left === 0) {
      return;
    }
    const shown = this.shown();
    if (ctx.unseen) {
      for (const cell of shown) {
        if (t) {
          cell.dress(ctx.scene, materialsTable, 'plain');
        } else {
          cell.hide();
        }
      }
      this.plain = true;
      this.left = leftOf(this.tx, this.tz, +!!t);
      return;
    }
    if (t && this.left === 1) {
      this.plain = shown.every((cell) => cell.dress(ctx.scene, ctx.helping, 'plain'));
      return;
    }
    this.plain = false;
    if (!shown.every((cell) => cell.dress(ctx.scene, ctx.helping, this.left === 1 ? 2 : this.left))) {
      return;
    }
    const dt = ctx.dt / (ctx.high ? tileNumber2 : tileNumber);
    this.left = leftOf(this.tx, this.tz, Math.min(1, Math.max(0, this.left + (t ? dt : -dt))));
    for (const e of shown) {
      if (this.left === 0) {
        e.hide();
      } else {
        e.share = this.left === 1 ? 2 : this.left;
      }
    }
    if (this.left === 0) {
      this.plain = true;
    }
  }
  change(out) {
    const t = this.left === 0;
    const flat = this.flat;
    if (!this.divided) {
      if (
        (!this.dividing && (out.aloft || !(this.close && this.wantsClose))) ||
        ((this.dividing = !flat.divide(out.scene, t || out.unseen ? materialsTable : out.helping)), this.dividing)
      ) {
        return;
      }
      this.divided = true;
    }
    for (let i = 0; i < 5; i++) {
      this.step(i, out, t || out.unseen, t);
    }
    if (!(this.wantsClose || this.parts.some((part) => part.lod === 0 || part.coming >= 0))) {
      if (!t) {
        flat.unite(out.scene);
      }
      this.divided = false;
      this.close &&= (this.spend(this.close), undefined);
      if (this.told !== 1) {
        this.present(flat);
      }
    }
  }
  step(e, out, n, r) {
    const part = this.parts[e];
    const cell = this.at(part.lod).cells[e];
    if (part.coming < 0) {
      const lod = part.want === 0 && this.close && !out.aloft ? 0 : 1;
      if (lod === part.lod) {
        return;
      }
      const cell2 = this.at(lod).cells[e];
      if (n || (cell2.empty && cell.empty)) {
        cell2.casts = true;
        if (!r) {
          cell2.dress(out.scene, materialsTable, 'plain');
        }
        cell.hide();
        part.lod = lod;
        if (lod === 0 && this.told !== 0) {
          this.present(this.close);
        }
        return;
      }
      part.coming = lod;
      part.entering = true;
      part.fade = 0;
      cell2.casts = false;
    }
    const cell2 = this.at(part.coming).cells[e];
    if (part.entering) {
      if (!cell2.dress(out.scene, out.helping, 0) || !cell.dress(out.scene, out.helping, 2)) {
        return;
      }
      part.entering = false;
      if (part.coming === 0 && this.told !== 0) {
        this.present(this.close);
      }
    }
    part.fade = Math.min(1, part.fade + out.dt / tileNumber);
    const share = part.fade * part.fade * (3 - 2 * part.fade);
    if (share >= 0.5) {
      cell2.casts = true;
      cell.casts = false;
    }
    if (part.fade < 1) {
      cell2.share = share;
      cell.share = -Math.max(share, 0.000001);
    } else {
      cell.hide();
      cell.casts = true;
      cell2.share = 2;
      if (cell2.dress(out.scene, out.helping, 'plain')) {
        part.lod = part.coming;
        part.coming = -1;
      }
    }
  }
  drop() {
    leftOf(this.tx, this.tz, 0);
    if (this.flat) {
      this.spend(this.flat);
    }
    if (this.close) {
      this.spend(this.close);
    }
    this.flat = this.close = undefined;
  }
}
