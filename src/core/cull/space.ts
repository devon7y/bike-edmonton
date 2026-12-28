// @ts-nocheck
import { formatsValue, formatsValue2 } from './formats.ts';
import './view-shader.ts';
import { isPhone } from '../quality.ts';

export class Space {
  holes;
  size;
  used = 0;
  constructor(size) {
    this.size = size;
    this.holes = [
      {
        at: 0,
        n: size,
      },
    ];
  }
  get free() {
    return this.size - this.used;
  }
  take(e) {
    if (!e) {
      return 0;
    }
    for (let i = 0; i < this.holes.length; i++) {
      const hole = this.holes[i];
      if (hole.n < e) {
        continue;
      }
      const at = hole.at;
      hole.at += e;
      hole.n -= e;
      this.used += e;
      if (!hole.n) {
        this.holes.splice(i, 1);
      }
      return at;
    }
    return -1;
  }
  give(at, n) {
    if (!n) {
      return;
    }
    this.used -= n;
    const { holes } = this;
    let r = 0;
    while (r < holes.length && holes[r].at < at) {
      r++;
    }
    const hole = holes[r - 1];
    const hole2 = holes[r];
    if (hole && hole.at + hole.n === at) {
      hole.n += n;
      if (hole2 && hole.at + hole.n === hole2.at) {
        hole.n += hole2.n;
        holes.splice(r, 1);
      }
    } else if (hole2 && at + n === hole2.at) {
      hole2.at = at;
      hole2.n += n;
    } else {
      holes.splice(r, 0, {
        at,
        n,
      });
    }
  }
  grow(size) {
    const size2 = this.size;
    this.size = size;
    this.used += size - size2;
    this.give(size2, size - size2);
  }
}
export const BUFFER_USE = {
  index: 16,
  vertex: 32,
  storage: 128,
  indirect: 256,
  from: 4,
  to: 8,
};
class Vertices {
  space;
  buffers = [];
  device;
  columns;
  changed = 0;
  constructor(device, columns, vertices) {
    this.device = device;
    this.columns = columns;
    this.space = new Space(vertices);
    this.buffers = this.make(vertices);
  }
  make(e) {
    return this.columns.map((column) =>
      this.device.createBuffer({
        label: 'city.' + column.name,
        size: e * column.bytes,
        usage: column.use | BUFFER_USE.from | BUFFER_USE.to,
      }),
    );
  }
  take(e, t = true) {
    const take = this.space.take(e);
    if (take >= 0 || !t) {
      return take;
    }
    const size = this.space.size;
    const size2 = size + e;
    const a = Math.max(
      ...this.columns.map((column) =>
        column.use & BUFFER_USE.storage && !(column.use & BUFFER_USE.vertex) ? column.bytes : 0,
      ),
    );
    const o = a ? Math.floor(this.device.limits.maxStorageBufferBindingSize / a) : Infinity;
    const s = Math.ceil(Math.max(size2, Math.min(size * (isPhone() ? 1.15 : 1.5), o)) / 4) * 4;
    const buffers = this.make(s);
    const commandEncoder = this.device.createCommandEncoder();
    this.buffers.forEach((buffer, index) => {
      commandEncoder.copyBufferToBuffer(buffer, 0, buffers[index], 0, buffer.size);
    });
    this.device.queue.submit([commandEncoder.finish()]);
    for (const buffer of this.buffers) {
      buffer.destroy();
    }
    this.buffers = buffers;
    this.changed++;
    this.space.grow(s);
    return this.take(e);
  }
  write(e, t, array, r, i) {
    const { bytes } = this.columns[e];
    const bytes2 = bytes / array.BYTES_PER_ELEMENT;
    if (i) {
      this.device.queue.writeBuffer(this.buffers[e], t * bytes, array, r * bytes2, i * bytes2);
    }
  }
}
const spaceNumber = 16384;
const spaceNumber2 = 98304;
const spaceValue = isPhone() ? 12 : 20;
export class Store {
  vertices;
  looks;
  triangles;
  clusters;
  shapes;
  words;
  standing;
  kept;
  constructor(device, { vertices, triangles, shapes, words, standing, kept }) {
    this.kept = kept;
    this.vertices = new Vertices(
      device,
      isPhone()
        ? [
            {
              name: 'corners',
              bytes: 12,
              use: BUFFER_USE.storage,
            },
          ]
        : [
            {
              name: 'place',
              bytes: 8,
              use: BUFFER_USE.vertex | BUFFER_USE.storage,
            },
            {
              name: 'uv',
              bytes: 8,
              use: BUFFER_USE.vertex,
            },
            {
              name: 'key',
              bytes: 4,
              use: BUFFER_USE.vertex,
            },
          ],
      vertices,
    );
    this.looks = new Vertices(
      device,
      [
        {
          name: 'looks',
          bytes: 16,
          use: BUFFER_USE.storage,
        },
      ],
      Math.floor(vertices / (isPhone() ? 6 : 8)),
    );
    this.shapes = new Vertices(
      device,
      [
        {
          name: 'shapes',
          bytes: formatsValue2 * 4,
          use: BUFFER_USE.storage,
        },
      ],
      shapes,
    );
    this.words = new Vertices(
      device,
      [
        {
          name: 'words',
          bytes: 4,
          use: BUFFER_USE.storage,
        },
      ],
      words,
    );
    this.standing = new Vertices(
      device,
      [
        {
          name: 'standing',
          bytes: 32,
          use: BUFFER_USE.storage,
        },
      ],
      standing,
    );
    this.triangles = new Vertices(
      device,
      [
        {
          name: 'triangles',
          bytes: 4,
          use: BUFFER_USE.storage,
        },
      ],
      triangles,
    );
    this.clusters = new Vertices(
      device,
      [
        {
          name: 'clusters',
          bytes: formatsValue * 4,
          use: BUFFER_USE.storage,
        },
      ],
      Math.ceil(triangles / (isPhone() ? 40 : 64) / 1024) * 1024,
    );
  }
  fits({ vertices, triangles, clusters }) {
    return (
      this.vertices.space.free >= vertices &&
      this.triangles.space.free > triangles + this.kept &&
      this.clusters.space.free > clusters + this.kept / 50
    );
  }
  parcel(pack) {
    const refused = makeRefused(pack);
    const { vertices, rows, triangles, clusters } = refused;
    const clusters2 = pack.clusters;
    const places = [];
    const lists = [];
    const row = this.looks.take(rows, false);
    const cluster = this.fits(refused) ? this.clusters.take(clusters, false) : -1;
    const d = {
      pack,
      vertices,
      rows,
      triangles,
      clusters,
      row,
      cluster,
      places,
      lists,
      listed: 0,
      sent: 0,
    };
    if (!(
      row >= 0 &&
      cluster >= 0 &&
      this.stretch(this.vertices, clusters2, 3, vertices, spaceNumber * 2, places) &&
      this.stretch(this.triangles, clusters2, 7, triangles, spaceNumber2, lists)
    )) {
      this.free(d);
      return null;
    }
    for (let i = 0, t = 0, n = 0; i < clusters2.length; i += formatsValue) {
      while (t + 1 < places.length && places[t + 1].from <= clusters2[i + 3]) {
        t++;
      }
      while (n + 1 < lists.length && lists[n + 1].from <= clusters2[i + 7]) {
        n++;
      }
      clusters2[i + 3] += places[t].at - places[t].from;
      clusters2[i + 7] += lists[n].at - lists[n].from;
    }
    return d;
  }
  stretch(room, list, n, r, i, list2) {
    for (let o = n, from = 0; from < r;) {
      let n = o;
      let from2 = from;
      for (; n < list.length; n += formatsValue) {
        const e = n + formatsValue < list.length ? list[n + formatsValue] : r;
        if (e - from > i) {
          break;
        }
        from2 = e;
      }
      const at = from2 > from ? room.take(from2 - from, false) : -1;
      if (at < 0) {
        if ((i /= 2) < 1024) {
          return false;
        }
      } else {
        list2.push({
          at,
          from,
          n: from2 - from,
        });
        o = n;
        from = from2;
      }
    }
    return true;
  }
  send(parcel) {
    const { pack } = parcel;
    if (parcel.listed < parcel.triangles) {
      const list = parcel.lists.find((list) => list.from === parcel.listed);
      this.triangles.write(0, list.at, pack.triangles, list.from, list.n);
      parcel.listed += list.n;
      if (parcel.listed < parcel.triangles) {
        return list.n * 4;
      }
      this.clusters.write(0, parcel.cluster, pack.clusters, 0, parcel.clusters);
      this.looks.write(0, parcel.row, pack.looks, 0, parcel.rows);
      return list.n * 4 + pack.clusters.byteLength + pack.looks.byteLength;
    }
    const place = parcel.places.find((place) => place.from + place.n > parcel.sent);
    const r = Math.min(spaceNumber, place.from + place.n - parcel.sent);
    const i = place.at + parcel.sent - place.from;
    const a = r * spaceValue;
    (pack.corners ? [pack.corners] : [pack.place, pack.uv, pack.key]).forEach((t, index) => {
      this.vertices.write(index, i, t, parcel.sent, r);
    });
    parcel.sent += r;
    return a;
  }
  free(parcel) {
    for (const place of parcel.places) {
      this.vertices.space.give(place.at, place.n);
    }
    for (const list of parcel.lists) {
      this.triangles.space.give(list.at, list.n);
    }
    if (parcel.row >= 0) {
      this.looks.space.give(parcel.row, parcel.rows);
    }
    if (parcel.cluster >= 0) {
      this.clusters.space.give(parcel.cluster, parcel.clusters);
    }
  }
}
export const makeRefused = (pack) => ({
  vertices: pack.corners ? pack.corners.length / 3 : pack.key.length,
  rows: pack.looks.length / 4,
  triangles: pack.triangles.length,
  clusters: pack.clusters.length / formatsValue,
});
export const bytesOf = (pack) =>
  (pack.corners?.byteLength ?? 0) +
  pack.place.byteLength +
  pack.uv.byteLength +
  pack.key.byteLength +
  pack.looks.byteLength +
  pack.triangles.byteLength +
  pack.clusters.byteLength;
