// @ts-nocheck
import { Control } from '../world/schema.ts';

const signalsNumber = (Math.PI * 2) / 65536;
const signalsNumber2 = 45;
const signalsNumber3 = 3.5;
const signalsNumber4 = signalsNumber2 - signalsNumber3 - 2;
const signalsNumber5 = 15;
export function makeSignals(city, graph, fn) {
  const { flags, phase, axis } = city.t.nodes;
  const fn2 = (e) => (flags[e] & Control.Signal) !== 0;
  function fn3(e, n) {
    const edge = graph.edges[n];
    const i = n * 2 + +(edge.to === e);
    if (list[i] >= 0) {
      return list[i];
    }
    const points = edge.points;
    const s = edge.to === e ? points.length - 6 : 0;
    const angle = Math.atan2(points[s + 3] - points[s], -(points[s + 5] - points[s + 2]));
    return (list[i] = Math.abs(Math.cos(angle - axis[e] * signalsNumber)) >= Math.SQRT1_2 ? 0 : 1);
  }
  const list = new Int8Array(graph.edges.length * 2).fill(-1);
  const fn4 = (e, t, n) => {
    const r = (n - phase[e] - t * signalsNumber2) % 90;
    return r < 0 ? r + 90 : r;
  };
  const byKey = new Map();
  function fn5(e, t) {
    const seat = byKey.get(e);
    return seat === undefined ? null : t <= seat.until ? seat : (byKey.delete(e), null);
  }
  return {
    cars(at, index) {
      if (!fn2(at)) {
        return 'go';
      }
      const r = fn3(at, index);
      const i = fn();
      const unit = fn5(at, i);
      const c = fn4(at, r, i);
      return unit
        ? r === unit.group
          ? 'go'
          : i - unit.since < signalsNumber3 && c < signalsNumber4 + signalsNumber3
            ? 'amber'
            : 'stop'
        : c < signalsNumber4
          ? 'go'
          : c < signalsNumber4 + signalsNumber3
            ? 'amber'
            : 'stop';
    },
    walk(e, t) {
      if (!fn2(e)) {
        return 'go';
      }
      const r = fn3(e, t);
      const i = fn();
      const unit = fn5(e, i);
      const c = fn4(e, 1 - r, i);
      return unit
        ? r === unit.group
          ? i - unit.since < signalsNumber3 && c < signalsNumber4 + signalsNumber3
            ? 'amber'
            : 'stop'
          : 'go'
        : c < signalsNumber4 - signalsNumber5
          ? 'go'
          : c < signalsNumber4 + signalsNumber3
            ? 'amber'
            : 'stop';
    },
    left(e, t) {
      if (!fn2(e)) {
        return Infinity;
      }
      const r = fn3(e, t);
      const i = fn();
      const walker = fn5(e, i);
      const c = fn4(e, 1 - r, i);
      return walker
        ? r === walker.group
          ? Math.max(0, Math.min(signalsNumber3 - i + walker.since, signalsNumber4 + signalsNumber3 - c))
          : walker.until - i
        : Math.max(0, signalsNumber4 + signalsNumber3 - c);
    },
    hold(e, t, until) {
      if (!fn2(e)) {
        return;
      }
      const group = fn3(e, t);
      const seat = byKey.get(e);
      if (seat && seat.group === group) {
        seat.until = Math.max(seat.until, until);
      } else {
        byKey.set(e, {
          group,
          since: fn(),
          until,
        });
      }
    },
  };
}
