// @ts-nocheck
const seen = new Set();
let earcutFlag = false;
let earcutFlag2 = false;
const earcutNumber = 16;
let earcutArray = new Float64Array();
let earcutNumber2 = 0;
const earcutList = [];
const earcutList2 = [];
const earcutList3 = [];
let earcutList4 = [];
let earcutArray2 = new Uint32Array();
let earcutArray3 = new Uint32Array();
const earcutArray4 = new Uint32Array(256);
export function earcutOf(list, holes, r = 2) {
  const holes2 = holes && holes.length;
  const count = holes2 ? holes[0] * r : list.length;
  if (seen.size) {
    seen.clear();
  }
  let prev = prevOf(list, 0, count, r, true);
  const c = [];
  if (!prev || prev.next === prev.prev) {
    return c;
  }
  let u = 0;
  let d = 0;
  let f = 0;
  if (holes2) {
    prev = earcutOf4(list, holes, prev, r);
  }
  if (list.length > 80 * r) {
    u = list[0];
    d = list[1];
    let t = u;
    let n = d;
    for (let i = r; i < count; i += r) {
      const r = list[i];
      const a = list[i + 1];
      if (r < u) {
        u = r;
      }
      if (a < d) {
        d = a;
      }
      if (r > t) {
        t = r;
      }
      if (a > n) {
        n = a;
      }
    }
    f = Math.max(t - u, n - d);
    f = f === 0 ? 0 : 32767 / f;
  }
  doEarcut(prev, c, u, d, f);
  return c;
}
function prevOf(list, t, count, r, i) {
  let prev = null;
  if (i === earcutOf22(list, t, count, r) > 0) {
    for (let i = t; i < count; i += r) {
      prev = earcutOf21((i / r) | 0, list[i], list[i + 1], prev);
    }
  } else {
    for (let count2 = count - r; count2 >= t; count2 -= r) {
      prev = earcutOf21((count2 / r) | 0, list[count2], list[count2 + 1], prev);
    }
  }
  if (prev && earcutOf16(prev, prev.next)) {
    doEarcut9(prev);
    prev = prev.next;
  }
  return prev;
}
function earcutOf2(prev, prev2 = prev) {
  const n = prev2 === prev;
  let prev3 = prev;
  let i;
  do {
    i = false;
    if (
      prev3 !== prev3.next &&
      (seen.size === 0 || !seen.has(prev3)) &&
      (earcutOf16(prev3, prev3.next) || earcutOf15(prev3.prev, prev3, prev3.next) === 0)
    ) {
      if (n || prev3 === prev2) {
        prev2 = prev3.prev;
      }
      earcutFlag = true;
      doEarcut9(prev3);
      prev3 = prev3.prev;
      i = true;
    } else if (n || prev3 !== prev2) {
      prev3 = prev3.next;
      i = !n;
    }
  } while (i || prev3 !== prev2);
  return prev2;
}
function doEarcut(prev, list, n, i, l) {
  if (l) {
    doEarcut6(prev, n, i, l);
  }
  let prev2 = prev;
  let d = false;
  while (prev.prev !== prev.next) {
    const prev3 = prev.prev;
    const next = prev.next;
    if (earcutOf15(prev3, prev, next) < 0 && (l ? isEarcut2(prev, n, i, l) : isEarcut(prev))) {
      list.push(prev3.i, prev.i, next.i);
      doEarcut9(prev);
      prev = next;
      prev2 = next;
    } else {
      prev = next;
      if (prev === prev2) {
        earcutFlag = false;
        prev = earcutOf2(prev);
        if (earcutFlag) {
          prev2 = prev;
          continue;
        }
        if (!d) {
          prev = earcutOf3(prev, list);
          prev2 = prev;
          d = true;
          continue;
        }
        doEarcut2(prev, list, n, i, l);
        break;
      }
    }
  }
}
function isEarcut(prev) {
  const prev2 = prev.prev;
  const prev3 = prev;
  const next = prev.next;
  const x = prev2.x;
  const x2 = prev3.x;
  const x3 = next.x;
  const y = prev2.y;
  const y2 = prev3.y;
  const y3 = next.y;
  const x4 = Math.min(x, x2, x3);
  const y4 = Math.min(y, y2, y3);
  const x5 = Math.max(x, x2, x3);
  const y5 = Math.max(y, y2, y3);
  let next2 = next.next;
  while (next2 !== prev2) {
    if (
      next2.x >= x4 &&
      next2.x <= x5 &&
      next2.y >= y4 &&
      next2.y <= y5 &&
      (x !== next2.x || y !== next2.y) &&
      earcutOf13(x, y, x2, y2, x3, y3, next2.x, next2.y) &&
      earcutOf15(next2.prev, next2, next2.next) >= 0
    ) {
      return false;
    }
    next2 = next2.next;
  }
  return true;
}
function isEarcut2(prev, t, n, r) {
  const prev2 = prev.prev;
  const prev3 = prev;
  const next = prev.next;
  const x = prev2.x;
  const x2 = prev3.x;
  const x3 = next.x;
  const y = prev2.y;
  const y2 = prev3.y;
  const y3 = next.y;
  const x4 = Math.min(x, x2, x3);
  const y4 = Math.min(y, y2, y3);
  const x5 = Math.max(x, x2, x3);
  const y5 = Math.max(y, y2, y3);
  const _ = earcutOf11(x4, y4, t, n, r);
  const v = earcutOf11(x5, y5, t, n, r);
  let prevZ = prev.prevZ;
  while (prevZ && prevZ.z >= _) {
    if (
      prevZ.x >= x4 &&
      prevZ.x <= x5 &&
      prevZ.y >= y4 &&
      prevZ.y <= y5 &&
      prevZ !== next &&
      (x !== prevZ.x || y !== prevZ.y) &&
      earcutOf13(x, y, x2, y2, x3, y3, prevZ.x, prevZ.y) &&
      earcutOf15(prevZ.prev, prevZ, prevZ.next) >= 0
    ) {
      return false;
    }
    prevZ = prevZ.prevZ;
  }
  let nextZ = prev.nextZ;
  while (nextZ && nextZ.z <= v) {
    if (
      nextZ.x >= x4 &&
      nextZ.x <= x5 &&
      nextZ.y >= y4 &&
      nextZ.y <= y5 &&
      nextZ !== next &&
      (x !== nextZ.x || y !== nextZ.y) &&
      earcutOf13(x, y, x2, y2, x3, y3, nextZ.x, nextZ.y) &&
      earcutOf15(nextZ.prev, nextZ, nextZ.next) >= 0
    ) {
      return false;
    }
    nextZ = nextZ.nextZ;
  }
  return true;
}
function earcutOf3(prev, list) {
  let prev2 = prev;
  let i = false;
  do {
    const prev3 = prev2.prev;
    const prev4 = prev2.next.next;
    if (earcutOf17(prev3, prev2, prev2.next, prev4, false) && earcutOf19(prev3, prev4) && earcutOf19(prev4, prev3)) {
      list.push(prev3.i, prev2.i, prev4.i);
      doEarcut9(prev2);
      doEarcut9(prev2.next);
      prev2 = prev = prev4;
      i = true;
    }
    prev2 = prev2.next;
  } while (prev2 !== prev);
  return i ? earcutOf2(prev2) : prev2;
}
function doEarcut2(prev, t, n, a, o) {
  let prev2 = prev;
  do {
    let next = prev2.next.next;
    while (next !== prev2.prev) {
      if (prev2.i !== next.i && earcutOf14(prev2, next)) {
        let prev = prevOf2(prev2, next);
        prev2 = earcutOf2(prev2, prev2.next);
        prev = earcutOf2(prev, prev.next);
        doEarcut(prev2, t, n, a, o);
        doEarcut(prev, t, n, a, o);
        return;
      }
      next = next.next;
    }
    prev2 = prev2.next;
  } while (prev2 !== prev);
}
function earcutOf4(list, holes, prev, a) {
  const changed = [];
  for (let i = 0, count = holes.length; i < count; i++) {
    const prev = prevOf(list, holes[i] * a, i < count - 1 ? holes[i + 1] * a : list.length, a, false);
    if (prev === prev.next) {
      seen.add(prev);
    }
    changed.push(earcutOf12(prev));
  }
  changed.sort(earcutOf5);
  doEarcut3(list.length / a, holes.length);
  doEarcut4(prev, prev);
  earcutFlag2 = true;
  for (let i = 0; i < changed.length; i++) {
    prev = earcutOf6(changed[i], prev);
  }
  earcutFlag2 = false;
  return earcutOf2(prev);
}
function earcutOf5(prev, prev2) {
  return (
    prev.x - prev2.x ||
    prev.y - prev2.y ||
    (prev.next.y - prev.y) / (prev.next.x - prev.x) - (prev2.next.y - prev2.y) / (prev2.next.x - prev2.x)
  );
}
function earcutOf6(prev, prev2) {
  const prev3 = earcutOf9(prev, prev2);
  if (!prev3) {
    return prev2;
  }
  const prev4 = prevOf2(prev3, prev);
  const next = prev4.next;
  doEarcut4(prev3, next.next);
  earcutOf2(prev4, prev4.next);
  return earcutOf2(prev3, prev3.next);
}
function doEarcut3(e, count) {
  const n = Math.ceil((e + 2 * count) / earcutNumber) + count + 2;
  if (earcutArray.length < n * 4) {
    earcutArray = new Float64Array(n * 4);
  }
  earcutNumber2 = 0;
}
function doEarcut4(prev, prev2) {
  let prev3 = prev;
  do {
    const z = earcutNumber2++;
    earcutList[z] = prev3;
    let x = prev3.x;
    let y = prev3.y;
    let x2 = prev3.x;
    let y2 = prev3.y;
    let s = 0;
    do {
      const next = prev3.next;
      prev3.z = z;
      if (next.x < x) {
        x = next.x;
      }
      if (next.x > x2) {
        x2 = next.x;
      }
      if (next.y < y) {
        y = next.y;
      }
      if (next.y > y2) {
        y2 = next.y;
      }
      prev3 = next;
    } while (++s < earcutNumber && prev3 !== prev2);
    earcutList2[z] = prev3;
    const z2 = z * 4;
    earcutArray[z2] = x;
    earcutArray[z2 + 1] = y;
    earcutArray[z2 + 2] = x2;
    earcutArray[z2 + 3] = y2;
  } while (prev3 !== prev2);
}
function doEarcut5(prev, next) {
  const z = prev.z * 4;
  if (next.x < earcutArray[z]) {
    earcutArray[z] = next.x;
  }
  if (next.y < earcutArray[z + 1]) {
    earcutArray[z + 1] = next.y;
  }
  if (next.x > earcutArray[z + 2]) {
    earcutArray[z + 2] = next.x;
  }
  if (next.y > earcutArray[z + 3]) {
    earcutArray[z + 3] = next.y;
  }
}
function earcutOf7(e) {
  let prev = earcutList2[e];
  while (prev.prev.next !== prev) {
    prev = prev.next;
  }
  earcutList2[e] = prev;
  return prev;
}
function earcutOf8(e) {
  let prev = earcutList[e];
  while (prev.prev.next !== prev) {
    prev = prev.next;
  }
  earcutList[e] = prev;
  return prev;
}
function earcutOf9(prev, t) {
  let prev2 = t;
  const x = prev.x;
  const y = prev.y;
  let x2 = -1 / 0;
  let prev3;
  if (earcutOf16(prev, prev2)) {
    return prev2;
  }
  for (let t = 0, s = 0; t < earcutNumber2; t++, s += 4) {
    if (y < earcutArray[s + 1] || y > earcutArray[s + 3] || earcutArray[s] > x || earcutArray[s + 2] <= x2) {
      continue;
    }
    const c = earcutOf7(t);
    prev2 = earcutOf8(t);
    do {
      if (prev2.prev.next === prev2) {
        if (earcutOf16(prev, prev2.next)) {
          return prev2.next;
        }
        if (y <= prev2.y && y >= prev2.next.y && prev2.next.y !== prev2.y) {
          const x3 = prev2.x + ((y - prev2.y) * (prev2.next.x - prev2.x)) / (prev2.next.y - prev2.y);
          if (x3 <= x && x3 > x2 && ((x2 = x3), (prev3 = prev2.x < prev2.next.x ? prev2 : prev2.next), x3 === x)) {
            return prev3;
          }
        }
      }
      prev2 = prev2.next;
    } while (prev2 !== c);
  }
  if (!prev3) {
    return null;
  }
  const x3 = prev3.x;
  const y2 = prev3.y;
  const y3 = Math.min(y, y2);
  const y4 = Math.max(y, y2);
  let d = Infinity;
  for (let t = 0, f = 0; t < earcutNumber2; t++, f += 4) {
    if (earcutArray[f + 2] < x3 || earcutArray[f] > x || earcutArray[f + 3] < y3 || earcutArray[f + 1] > y4) {
      continue;
    }
    const p = earcutOf7(t);
    prev2 = earcutOf8(t);
    do {
      if (
        prev2.prev.next === prev2 &&
        x >= prev2.x &&
        prev2.x >= x3 &&
        x !== prev2.x &&
        earcutOf13(y < y2 ? x : x2, y, x3, y2, y < y2 ? x2 : x, y, prev2.x, prev2.y)
      ) {
        const t = Math.abs(y - prev2.y) / (x - prev2.x);
        if (
          (earcutOf19(prev2, prev) || (prev2.y === y && prev2.next.y === y && prev2.next.x > x)) &&
          (t < d || (t === d && (prev2.x > prev3.x || (prev2.x === prev3.x && earcutOf10(prev3, prev2)))))
        ) {
          prev3 = prev2;
          d = t;
        }
      }
      prev2 = prev2.next;
    } while (prev2 !== p);
  }
  return prev3;
}
function earcutOf10(prev, prev2) {
  return earcutOf15(prev.prev, prev, prev2.prev) < 0 && earcutOf15(prev2.next, prev, prev.next) < 0;
}
function doEarcut6(prev, t, n, r) {
  let prev2 = prev;
  let a = 0;
  do {
    prev2.z = earcutOf11(prev2.x, prev2.y, t, n, r);
    earcutList3[a++] = prev2;
    prev2 = prev2.next;
  } while (prev2 !== prev);
  doEarcut7(a);
  let prevZ = null;
  for (let i = 0; i < a; i++) {
    const nextZ = earcutList3[i];
    nextZ.prevZ = prevZ;
    if (prevZ) {
      prevZ.nextZ = nextZ;
    }
    prevZ = nextZ;
  }
  prevZ.nextZ = null;
  earcutList3.fill(null, 0, a);
  earcutList4.fill(null, 0, a);
}
function doEarcut7(e) {
  if (e <= 32) {
    for (let i = 1; i < e; i++) {
      const e = earcutList3[i];
      const z = e.z;
      let r = i - 1;
      while (r >= 0 && earcutList3[r].z > z) {
        earcutList3[r + 1] = earcutList3[r];
        r--;
      }
      earcutList3[r + 1] = e;
    }
  } else {
    if (earcutArray2.length < e) {
      earcutArray2 = new Uint32Array(e);
      earcutArray3 = new Uint32Array(e);
      earcutList4 = Array(e);
    }
    for (let i = 0; i < e; i++) {
      earcutArray2[i] = earcutList3[i].z;
    }
    doEarcut8(e, earcutList3, earcutArray2, earcutList4, earcutArray3, 0);
    doEarcut8(e, earcutList4, earcutArray3, earcutList3, earcutArray2, 8);
    doEarcut8(e, earcutList3, earcutArray2, earcutList4, earcutArray3, 16);
    doEarcut8(e, earcutList4, earcutArray3, earcutList3, earcutArray2, 24);
  }
}
function doEarcut8(e, list, list2, list3, list4, a) {
  earcutArray4.fill(0);
  for (let i = 0; i < e; i++) {
    earcutArray4[(list2[i] >>> a) & 255]++;
  }
  let o = 0;
  for (let i = 0; i < 256; i++) {
    const t = earcutArray4[i];
    earcutArray4[i] = o;
    o += t;
  }
  for (let i = 0; i < e; i++) {
    const e = list2[i];
    const s = earcutArray4[(e >>> a) & 255]++;
    list3[s] = list[i];
    list4[s] = e;
  }
}
function earcutOf11(x, y, n, r, i) {
  x = ((x - n) * i) | 0;
  y = ((y - r) * i) | 0;
  x = (x | (x << 8)) & 16711935;
  x = (x | (x << 4)) & 252645135;
  x = (x | (x << 2)) & 858993459;
  x = (x | (x << 1)) & 1431655765;
  y = (y | (y << 8)) & 16711935;
  y = (y | (y << 4)) & 252645135;
  y = (y | (y << 2)) & 858993459;
  y = (y | (y << 1)) & 1431655765;
  return x | (y << 1);
}
function earcutOf12(prev) {
  let prev2 = prev;
  let prev3 = prev;
  do {
    if (prev2.x < prev3.x || (prev2.x === prev3.x && prev2.y < prev3.y)) {
      prev3 = prev2;
    }
    prev2 = prev2.next;
  } while (prev2 !== prev);
  return prev3;
}
function earcutOf13(x, y, x2, y2, x3, y3, x4, y4) {
  return (
    (x3 - x4) * (y - y4) >= (x - x4) * (y3 - y4) &&
    (x - x4) * (y2 - y4) >= (x2 - x4) * (y - y4) &&
    (x2 - x4) * (y3 - y4) >= (x3 - x4) * (y2 - y4)
  );
}
function earcutOf14(prev, prev2) {
  const n =
    earcutOf16(prev, prev2) &&
    earcutOf15(prev.prev, prev, prev.next) > 0 &&
    earcutOf15(prev2.prev, prev2, prev2.next) > 0;
  return (
    prev.next.i !== prev2.i &&
    (n ||
      (earcutOf19(prev, prev2) &&
        earcutOf19(prev2, prev) &&
        (earcutOf15(prev.prev, prev, prev2.prev) !== 0 || earcutOf15(prev, prev2.prev, prev2) !== 0))) &&
    !isEarcut3(prev, prev2) &&
    (n || earcutOf20(prev, prev2))
  );
}
function earcutOf15(prev, prev2, prev3) {
  return (prev2.y - prev.y) * (prev3.x - prev2.x) - (prev2.x - prev.x) * (prev3.y - prev2.y);
}
function earcutOf16(prev, prev2) {
  return prev.x === prev2.x && prev.y === prev2.y;
}
function earcutOf17(prev, prev2, prev3, prev4, i = true) {
  const a = earcutOf15(prev, prev2, prev3);
  const o = earcutOf15(prev, prev2, prev4);
  const s = earcutOf15(prev3, prev4, prev);
  const c = earcutOf15(prev3, prev4, prev2);
  return ((a > 0 && o < 0) || (a < 0 && o > 0)) && ((s > 0 && c < 0) || (s < 0 && c > 0))
    ? true
    : i
      ? !!(
          (a === 0 && earcutOf18(prev, prev3, prev2)) ||
          (o === 0 && earcutOf18(prev, prev4, prev2)) ||
          (s === 0 && earcutOf18(prev3, prev, prev4)) ||
          (c === 0 && earcutOf18(prev3, prev2, prev4))
        )
      : false;
}
function earcutOf18(prev, prev2, prev3) {
  return (
    prev2.x <= Math.max(prev.x, prev3.x) &&
    prev2.x >= Math.min(prev.x, prev3.x) &&
    prev2.y <= Math.max(prev.y, prev3.y) &&
    prev2.y >= Math.min(prev.y, prev3.y)
  );
}
function isEarcut3(prev, prev2) {
  const x = Math.min(prev.x, prev2.x);
  const x2 = Math.max(prev.x, prev2.x);
  const y = Math.min(prev.y, prev2.y);
  const y2 = Math.max(prev.y, prev2.y);
  let prev3 = prev;
  do {
    const next = prev3.next;
    if (
      (prev3.x > x2 && next.x > x2) ||
      (prev3.x < x && next.x < x) ||
      (prev3.y > y2 && next.y > y2) ||
      (prev3.y < y && next.y < y)
    ) {
      prev3 = next;
    } else {
      if (
        prev3.i !== prev.i &&
        next.i !== prev.i &&
        prev3.i !== prev2.i &&
        next.i !== prev2.i &&
        earcutOf17(prev3, next, prev, prev2)
      ) {
        return true;
      }
      prev3 = next;
    }
  } while (prev3 !== prev);
  return false;
}
function earcutOf19(prev, prev2) {
  return earcutOf15(prev.prev, prev, prev.next) < 0
    ? earcutOf15(prev, prev2, prev.next) >= 0 && earcutOf15(prev, prev.prev, prev2) >= 0
    : earcutOf15(prev, prev2, prev.prev) < 0 || earcutOf15(prev, prev.next, prev2) < 0;
}
function earcutOf20(prev, prev2) {
  let prev3 = prev;
  let r = false;
  const i = (prev.x + prev2.x) / 2;
  const a = (prev.y + prev2.y) / 2;
  do {
    const next = prev3.next;
    if (prev3.y > a != next.y > a && i < ((next.x - prev3.x) * (a - prev3.y)) / (next.y - prev3.y) + prev3.x) {
      r = !r;
    }
    prev3 = next;
  } while (prev3 !== prev);
  return r;
}
function prevOf2(prev, changed) {
  const prev2 = makePrev(prev.i, prev.x, prev.y);
  const prev3 = makePrev(changed.i, changed.x, changed.y);
  const next = prev.next;
  const prev4 = changed.prev;
  prev.next = changed;
  changed.prev = prev;
  prev2.next = next;
  next.prev = prev2;
  prev3.next = prev2;
  prev2.prev = prev3;
  prev4.next = prev3;
  prev3.prev = prev4;
  return prev3;
}
function earcutOf21(e, x, y, prev) {
  const prev2 = makePrev(e, x, y);
  if (prev) {
    prev2.next = prev.next;
    prev2.prev = prev;
    prev.next.prev = prev2;
    prev.next = prev2;
  } else {
    prev2.prev = prev2;
    prev2.next = prev2;
  }
  return prev2;
}
function doEarcut9(prev) {
  prev.next.prev = prev.prev;
  prev.prev.next = prev.next;
  if (prev.prevZ) {
    prev.prevZ.nextZ = prev.nextZ;
  }
  if (prev.nextZ) {
    prev.nextZ.prevZ = prev.prevZ;
  }
  if (earcutFlag2) {
    doEarcut5(prev.prev, prev.next);
  }
}
function makePrev(i, x, y) {
  return {
    i,
    x,
    y,
    prev: null,
    next: null,
    z: 0,
    prevZ: null,
    nextZ: null,
  };
}
function earcutOf22(list, t, count, r) {
  let i = 0;
  for (let a = t, count2 = count - r; a < count; a += r) {
    i += (list[count2] - list[a]) * (list[a + 1] + list[count2 + 1]);
    count2 = a;
  }
  return i;
}
