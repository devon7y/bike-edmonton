// @ts-nocheck
import { pace } from './pace.ts';
import { notes } from './late.ts';

const longFramesNumber = 20000;
const longFramesTable = {
  begin() {},
  end() {},
  done() {},
  skip() {},
};
const longFramesOf = (e, t) => {
  const [n, r = 1, i = 1] = Symbol.iterator in t ? [...t] : [t.width, t.height, t.depthOrArrayLayers];
  return (e.bytesPerRow ?? n * 4) * (e.rowsPerImage ?? r) * i;
};
export function longFramesOf2(e, meter, device, renderer) {
  if (!e) {
    return longFramesTable;
  }
  notes.on = true;
  const rows = [];
  const list = [];
  let keys = [];
  let accounts = new Float64Array();
  let row = null;
  let now = 0;
  let now2 = performance.now();
  let now3 = 0;
  const parcel = {
    sent: 0,
    made: 0,
    pipelines: 0,
  };
  if (device) {
    doLongFrames(device, parcel);
  }
  const fn = makeLongFrames(renderer);
  try {
    new PerformanceObserver((e) => {
      for (const entry of e.getEntries()) {
        const { renderStart = 0, styleAndLayoutStart = 0 } = entry;
        if (entry.duration > 60) {
          list.push({
            at: entry.startTime,
            ms: Math.round(entry.duration),
            by:
              'whole frame: draws from ' +
              Math.round(renderStart - entry.startTime) +
              ', page laid out from ' +
              Math.round(styleAndLayoutStart - entry.startTime),
          });
        }
        for (const script of entry.scripts ?? []) {
          if (script.duration > 5) {
            list.push({
              at: script.startTime,
              ms: Math.round(script.duration),
              by:
                script.invoker +
                ' ' +
                script.sourceFunctionName +
                (script.sourceCharPosition > 0
                  ? ' @' + (script.sourceURL.split('/').at(-1) ?? '') + ':' + script.sourceCharPosition
                  : '') +
                (script.forcedStyleAndLayoutDuration > 2
                  ? ' layout ' + Math.round(script.forcedStyleAndLayoutDuration)
                  : ''),
            });
          }
        }
      }
    }).observe({
      type: 'long-animation-frame',
    });
  } catch {}
  const list2 = [];
  let now4 = performance.now();
  const messageChannel = new MessageChannel();
  messageChannel.port1.onmessage = () => {
    const now = performance.now();
    if (now - now4 > 40) {
      list2.push({
        at: now4,
        ms: Math.round(now - now4),
        who: 'page',
      });
    }
    now4 = now;
    setTimeout(() => messageChannel.port2.postMessage(0), 4);
  };
  messageChannel.port2.postMessage(0);
  try {
    const worker = new Worker(
      URL.createObjectURL(
        new Blob([
          'let a=performance.now();setInterval(()=>{const t=performance.now();if(t-a>40)postMessage([performance.timeOrigin+a,t-a]);a=t},4)',
        ]),
      ),
    );
    worker.onmessage = (pen) => {
      list2.push({
        at: pen.data[0] - performance.timeOrigin,
        ms: Math.round(pen.data[1]),
        who: 'beside',
      });
    };
  } catch {}
  new MutationObserver((e) => {
    const seen = new Set();
    for (const event of e) {
      const target = event.target;
      const className =
        (target.className || target.id || target.nodeName) +
        (event.type === 'childList'
          ? ' gets ' + [...event.addedNodes].map((target) => target.className || target.nodeName).join()
          : ' ' + event.attributeName);
      if (!seen.has(className) && seen.size < 6) {
        seen.add(className);
        notes.list.push('page: ' + className.slice(0, 50));
      }
    }
  }).observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['class', 'hidden'],
  });
  const fn2 = () => (performance.memory?.usedJSHeapSize ?? 0) / 1000000;
  const fn3 = () => {
    const read = meter.read();
    const keys2 = Object.keys(read);
    if (keys2.length !== keys.length) {
      const byKey = new Map(keys.map((key, index) => [key, accounts[index]]));
      keys = keys2;
      accounts = Float64Array.from(keys2, (n) => byKey.get(n) ?? (byKey.size ? 0 : read[n]));
    }
    return Float64Array.from(keys, (t) => read[t]);
  };
  globalThis.__pace = {
    rows,
    start() {
      rows.length = list.length = list2.length = 0;
      now2 = performance.now();
    },
    report(e = 60) {
      const rows2 = rows.filter((row) => row.gap > 0);
      if (!rows2.length) {
        return null;
      }
      const fn = (e) => rows2.map(e).sort((a, b) => a - b);
      const fn2 = (list, t) => +list[Math.min(list.length - 1, Math.floor(t * list.length))].toFixed(2);
      const fn3 = (e) => {
        const t = fn(e);
        return [fn2(t, 0.5), fn2(t, 0.95), fn2(t, 0.99), fn2(t, 1)];
      };
      const c = fn((row) => row.gap);
      const beat = pace.beat;
      const list3 = rows2.map((row) => Math.max(1, Math.round(row.gap / beat)));
      const beats = {};
      let changes = 0;
      list3.forEach((e, index) => {
        beats[e] = (beats[e] ?? 0) + 1;
        if (index && e !== list3[index - 1]) {
          changes++;
        }
      });
      const h = fn2(c, 0.5);
      const accounts = {};
      keys.forEach((key, index) => {
        const n = fn3((e) => e.accounts[index] ?? 0);
        if (n[3] > 0.3) {
          accounts[key] = n;
        }
      });
      const list4 = keys.map((key, index) =>
        fn2(
          fn((e) => e.accounts[index] ?? 0),
          0.5,
        ),
      );
      const rows3 = rows2.filter((row) => row.gap > Math.max(h * 1.4, 25)).sort((a, b) => b.gap - a.gap);
      const y = (row) => ({
        s: +((row.at - now2) / 1000).toFixed(2),
        gap: +row.gap.toFixed(1),
        page: +row.page.toFixed(1),
        card: +row.card.toFixed(1),
        waiting: row.waiting,
        skipped: row.skipped,
        most: keys
          .map((key, index) => [key, +((row.accounts[index] ?? 0) - list4[index]).toFixed(1)])
          .filter((point) => point[1] > 0.7)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map((list) => list.join(' ')),
        sentKB: Math.round(row.sent / 1000),
        madeKB: Math.round(row.made / 1000),
        pipelines: row.pipelines,
        heap: Math.round(row.heap),
        notes: row.notes,
        scripts: list
          .filter((out) => out.at > row.at - 1 && out.at < row.at + row.gap)
          .map((egg) => egg.ms + ' ' + egg.by),
        still: list2
          .filter((out) => out.at + out.ms > row.at && out.at < row.at + row.gap)
          .map((walker) => walker.who + ' ' + walker.ms),
      });
      return {
        seconds: +((rows2.at(-1).at - rows2[0].at) / 1000).toFixed(1),
        frames: rows2.length,
        perSecond: +((1000 * rows2.length) / (rows2.at(-1).at - rows2[0].at + rows2.at(-1).gap)).toFixed(1),
        worlds: +(
          (1000 * rows2.filter((row) => row.world).length) /
          (rows2.at(-1).at - rows2[0].at + rows2.at(-1).gap)
        ).toFixed(1),
        beat: +beat.toFixed(2),
        gap: fn3((row) => row.gap),
        page: fn3((detail) => detail.page),
        card: fn3((colour) => colour.card),
        beats,
        changes,
        over25: rows2.filter((row) => row.gap > 25).length,
        over40: rows2.filter((row) => row.gap > 40).length,
        over60: rows2.filter((row) => row.gap > 60).length,
        share: pace.share,
        shown: pace.shown,
        held_beats: pace.beats,
        sentKB: fn3((row) => row.sent / 1000),
        garbagePerSecondMB: +(
          rows2.reduce((sum, row) => sum + Math.max(0, row.heap), 0) /
          ((rows2.at(-1).at - rows2[0].at) / 1000)
        ).toFixed(1),
        collections: rows2.filter((row) => row.heap < -3).length,
        accounts,
        long: rows3.slice(0, e).map(y),
        sends: rows2
          .filter((row) => row.sent > 2000000)
          .sort((a, b) => b.sent - a.sent)
          .slice(0, 12)
          .map(y),
      };
    },
  };
  let y = fn2();
  let count = 0;
  return {
    begin(at) {
      if (row) {
        row.gap = at - row.at;
        const t = fn2();
        row.heap = t - y;
        y = t;
        if (rows.length < longFramesNumber) {
          rows.push(row);
        }
      }
      row = {
        at,
        gap: 0,
        page: 0,
        card: 0,
        waiting: 0,
        sent: 0,
        made: 0,
        pipelines: 0,
        heap: 0,
        accounts,
        notes: [],
        skipped: 0,
        world: true,
      };
      parcel.sent = parcel.made = parcel.pipelines = 0;
      rows.at(-1)?.notes.push(...notes.list.slice(count));
      notes.list.length = count = 0;
      fn3();
      now = performance.now();
    },
    end(waiting, world = true) {
      if (!row) {
        return;
      }
      row.world = world;
      row.page = performance.now() - now;
      row.waiting = waiting;
      const list = fn3();
      row.accounts = list.map((e, index) => e - accounts[index]);
      accounts = list;
      row.sent = parcel.sent;
      row.made = parcel.made;
      row.pipelines = parcel.pipelines;
      row.notes = [...fn(), ...notes.list];
      count = notes.list.length;
    },
    done(e) {
      const now = performance.now();
      for (let count = rows.length - 1, r = 0; r < 6; count--, r++) {
        const row2 = count === rows.length - 1 && r === 0 && row && row.at <= e ? row : rows[count];
        if (!row2) {
          break;
        }
        if (row2.at <= e) {
          row2.card = now - Math.max(e, now3);
          break;
        }
      }
      now3 = now;
    },
    skip() {
      if (row) {
        row.skipped++;
      }
    },
  };
}
function makeLongFrames(renderer) {
  const renderer2 = renderer;
  const byKey = new Map();
  const r = [];
  const fn = (e, i, a) => {
    const list = renderer2[e];
    const generateNodeType = list?.[i];
    if (!generateNodeType) {
      return;
    }
    const c = {
      n: 0,
      ms: 0,
    };
    byKey.set(a, c);
    list[i] = function (...e) {
      const now = performance.now();
      r.push(0);
      try {
        return generateNodeType.apply(this, e);
      } finally {
        const now2 = performance.now() - now;
        const now3 = now2 - r.pop();
        c.n++;
        c.ms += now3;
        if (now3 > 12 && a === 'shaders written') {
          notes.list.push('the text of ' + (e[0].material?.name ?? '') + ' took ' + Math.round(now3));
        }
        if (r.length) {
          r[r.length - 1] += now2;
        }
      }
    };
  };
  fn('_objects', 'createRenderObject', 'new things');
  fn('_nodes', '_createNodeBuilder', 'shader begun');
  fn('_nodes', 'getForRender', 'shaders written');
  fn('_bindings', '_createBindings', 'bindings made');
  fn('_bindings', '_init', 'bindings begun');
  fn('_pipelines', 'getForRender', 'pipelines found');
  fn('_textures', 'updateTexture', 'pictures');
  fn('_geometries', 'updateForRender', 'geometry');
  return () => {
    const list = [];
    for (const [t, r] of byKey) {
      if (r.ms > 1.5) {
        list.push(t + ' ' + r.n + ' in ' + r.ms.toFixed(1) + ' ms');
      }
      r.n = r.ms = 0;
    }
    return list;
  };
}
function doLongFrames(device, parcel) {
  const queue = device.queue;
  const fn = queue.writeBuffer.bind(queue);
  const fn2 = queue.writeTexture.bind(queue);
  const fn3 = queue.copyExternalImageToTexture.bind(queue);
  const fn4 = device.createBuffer.bind(device);
  const fn5 = device.createTexture.bind(device);
  const fn6 = device.createRenderPipeline.bind(device);
  const fn7 = device.createComputePipeline.bind(device);
  const fn8 = (e, n, r) => {
    parcel.sent += r;
    if (r > 1000000) {
      notes.list.push(e + ' ' + n + ' ' + Math.round(r / 100000) / 10 + ' MB');
    }
  };
  queue.writeBuffer = (start, t, array, i, a) => {
    fn8(
      'buffer',
      start.label,
      a === undefined ? array.byteLength : a * ('BYTES_PER_ELEMENT' in array ? array.BYTES_PER_ELEMENT : 1),
    );
    fn(start, t, array, i, a);
  };
  queue.writeTexture = (colour, t, n, r) => {
    fn8(
      'picture',
      colour.texture.label +
        ' ' +
        colour.texture.width +
        'x' +
        colour.texture.height +
        'x' +
        colour.texture.depthOrArrayLayers,
      longFramesOf(n, r),
    );
    fn2(colour, t, n, r);
  };
  queue.copyExternalImageToTexture = (e, colour, n) => {
    const r = n;
    fn8(
      'copy',
      colour.texture.label +
        ' ' +
        colour.texture.width +
        'x' +
        colour.texture.height +
        'x' +
        colour.texture.depthOrArrayLayers,
      (r.width ?? r[0] ?? 1) * (r.height ?? r[1] ?? 1) * 4,
    );
    fn3(e, colour, n);
  };
  for (const e of [GPUBuffer, GPUTexture]) {
    const destroy = e.prototype.destroy;
    e.prototype.destroy = function () {
      const size = this.size ?? (this.width ?? 0) * (this.height ?? 0) * (this.depthOrArrayLayers ?? 1) * 4;
      if (size > 500000) {
        notes.list.push('thrown away ' + (this.label ?? '') + ' ' + Math.round(size / 100000) / 10 + ' MB');
      }
      destroy.call(this);
    };
  }
  device.createBuffer = (e) => {
    parcel.made += e.size;
    return fn4(e);
  };
  device.createTexture = (start) => {
    const n = fn5(start);
    parcel.made += n.width * n.height * n.depthOrArrayLayers * 4;
    if (n.width > 256) {
      notes.list.push('texture ' + (start.label ?? '') + ' ' + n.width + 'x' + n.height);
    }
    return n;
  };
  device.createRenderPipeline = (start) => {
    const now = performance.now();
    const r = fn6(start);
    parcel.pipelines++;
    notes.list.push('pipeline ' + (start.label ?? '') + ' ' + Math.round(performance.now() - now) + ' ms');
    return r;
  };
  const fn9 = device.createShaderModule.bind(device);
  const fn10 = device.createRenderPipelineAsync.bind(device);
  device.createShaderModule = (event) => {
    notes.list.push('shader of ' + Math.round(event.code.length / 1000) + ' K');
    return fn9(event);
  };
  device.createRenderPipelineAsync = (start) => {
    const label = start.label ?? '';
    const now = performance.now();
    const promise = fn10(start);
    promise.then(
      () => {
        notes.list.push(
          'done ' + label.replace('renderPipeline_', '') + ' after ' + Math.round(performance.now() - now),
        );
      },
      () => {},
    );
    return promise;
  };
  device.createComputePipeline = (e) => {
    parcel.pipelines++;
    return fn7(e);
  };
}
