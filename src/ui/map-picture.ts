// @ts-nocheck
import { RoadClass } from '../world/schema.ts';
import { makeButton, makeElement } from './elements.ts';

const mapPictureNumber = 330;
const mapPictureNumber2 = 130;
const mapPictureNumber3 = 0.42;
const fillStyle = '#31383d';
const mapPictureText = '#16262f';
const fillStyle2 = '#33493a';
const mapPictureText2 = '#8a949b';
const mapPictureText3 = '#c3cacf';
const mapPictureText4 = '#5d6f61';
const fillStyle3 = '#8fd0ff';
const mapPictureText5 =
  '<svg viewBox="0 0 18 20" aria-hidden="true"><path d="M9 1 16.5 18.5 9 14.6 1.5 18.5z" fill="#fff" stroke="#11161a" stroke-width="1.4" stroke-linejoin="round"/></svg>';
function mapPictureOf(point, ring, rows, xz, path2D) {
  for (let ring2 = ring; ring2 < rows; ring2++) {
    for (let point2 = point[ring2]; point2 < point[ring2 + 1]; point2++) {
      const n = xz[2 * point2] / 100;
      const o = xz[2 * point2 + 1] / 100;
      if (point2 === point[ring2]) {
        path2D.moveTo(n, o);
      } else {
        path2D.lineTo(n, o);
      }
    }
    path2D.closePath();
  }
  return path2D;
}
function makeMapPicture({ city }) {
  const { coast, coastPoints, hoods, hoodRings, hoodPoints } = city.t;
  const land = mapPictureOf(coast.point, 0, coast.rows, coastPoints.xz, new Path2D());
  const path2D = new Path2D();
  for (let i = 0; i < hoods.rows; i++) {
    if (/\bPark$/.test(city.strings[hoods.name[i]])) {
      mapPictureOf(hoodRings.point, hoods.ring[i], hoods.ring[i + 1], hoodPoints.xz, path2D);
    }
  }
  return {
    land,
    parks: path2D,
    island: coast.rows > 0,
  };
}
export function makeMapPicture2(ctx, close) {
  const n = makeElement('canvas', '');
  const buildings = makeElement('i', '', 'N');
  const buildings2 = makeElement('div', 'north', buildings);
  const box = makeButton('dial', close, makeElement('div', 'disc', n), buildings2);
  box.setAttribute('aria-label', 'Open the city map');
  box.insertAdjacentHTML('beforeend', mapPictureText5);
  const o = Math.min(2, devicePixelRatio || 1);
  const height = Math.round(2 * mapPictureNumber * mapPictureNumber3 * o);
  const context = n.getContext('2d');
  n.width = n.height = height;
  n.style.width = n.style.height = '277.2px';
  const { graph, stations, data } = ctx.world;
  const list = [];
  let p = null;
  let m = NaN;
  let h = NaN;
  let x = NaN;
  let z = NaN;
  let yaw = NaN;
  function fn(e, strokeStyle, n, fn) {
    context.strokeStyle = strokeStyle;
    for (const t of e) {
      const edge = graph.edges[t];
      if (edge.tunnel || !fn(edge.cls)) {
        continue;
      }
      const points = edge.points;
      context.lineWidth = Math.max(n, edge.width * 0.85);
      context.beginPath();
      for (let i = 0; i < points.length; i += 3) {
        context.lineTo(points[i], points[i + 2]);
      }
      context.stroke();
    }
  }
  function fn2(e, t) {
    m = e;
    h = t;
    p ??= makeMapPicture(data);
    const n = mapPictureNumber3 * o;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = p.island ? mapPictureText : fillStyle;
    context.fillRect(0, 0, height, height);
    context.setTransform(n, 0, 0, n, height / 2 - e * n, height / 2 - t * n);
    context.fillStyle = fillStyle;
    context.fill(p.land, 'evenodd');
    context.fillStyle = fillStyle2;
    context.fill(p.parks);
    context.lineCap = context.lineJoin = 'round';
    list.length = 0;
    const within = graph.within(e, t, mapPictureNumber * 1.42, list);
    const i = list.slice(0, within);
    const fn2 = (e) => e <= RoadClass.Service || e === RoadClass.Pedestrian;
    fn(i, mapPictureText4, 3, (e) => e === RoadClass.Path || e === RoadClass.Cycleway || e === RoadClass.Steps);
    fn(i, mapPictureText2, 5, (e) => (fn2(e) && e > RoadClass.Secondary) || e === RoadClass.ParkDrive);
    fn(i, mapPictureText3, 9, (e) => e <= RoadClass.Secondary);
    context.fillStyle = fillStyle3;
    context.strokeStyle = '#10161a';
    context.lineWidth = 2.4;
    const fn3 = (n, r) => {
      if (Math.abs(n.x - e) < mapPictureNumber && Math.abs(n.z - t) < mapPictureNumber) {
        context.beginPath();
        context.arc(n.x, n.z, r, 0, 7);
        context.stroke();
        context.fill();
      }
    };
    for (const station of stations) {
      fn3(station, 8);
    }
  }
  return {
    box,
    update() {
      const { at, yaw: yaw2 } = ctx.rider;
      if (!(Math.max(Math.abs(at.x - m), Math.abs(at.z - h)) < mapPictureNumber2)) {
        fn2(at.x, at.z);
      } else if (Math.abs(at.x - x) + Math.abs(at.z - z) < 0.05 && Math.abs(yaw2 - yaw) < 0.002) {
        return;
      }
      x = at.x;
      z = at.z;
      yaw = yaw2;
      const o = (mapPictureNumber + at.x - m) * mapPictureNumber3;
      const s = (mapPictureNumber + at.z - h) * mapPictureNumber3;
      n.style.transform = `rotate(${(-yaw2).toFixed(4)}rad) translate(${(-o).toFixed(2)}px,${(-s).toFixed(2)}px)`;
      buildings2.style.transform = `rotate(${(-yaw2).toFixed(3)}rad)`;
      buildings.style.transform = `rotate(${yaw2.toFixed(3)}rad)`;
    },
  };
}
