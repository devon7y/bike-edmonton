// @ts-nocheck
import { Euler, Quaternion, Vector3 } from 'three/webgpu';

export const makeView = () => ({
  at: new Vector3(),
  turn: new Quaternion(),
  fov: 58,
});
const euler = new Euler(0, 0, 0, 'YXZ');
export const viewOf = (turn, heading, pitch, lean) => turn.setFromEuler(euler.set(pitch, -heading, -lean));
export function viewOf2(view, t) {
  view.at.copy(t.at);
  view.turn.copy(t.turn);
  view.fov = t.fov;
  return view;
}
export function viewOf3(turn, at, aim, lean = 0) {
  const x = aim.x - at.x;
  const y = aim.y - at.y;
  const z = aim.z - at.z;
  return viewOf(turn, Math.atan2(x, -z), Math.atan2(y, Math.hypot(x, z)), lean);
}
