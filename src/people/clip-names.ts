// @ts-nocheck
import { Vector3 } from 'three/webgpu';

export function makeClipNames(ctx, stage, option) {
  const keys = Object.keys(stage.cast.clips);
  const i = option.startsWith('all:') ? Number(option.slice(4)) : -1;
  const list = ctx.options.get('who')?.split(',').map(Number) ?? stage.cast.members.map((member, index) => index);
  const count = i >= 0 ? keys.length : list.length;
  const fn = (t, n) => Number(ctx.options.get(t) ?? n);
  const from = Array.from(
    {
      length: count,
    },
    () => stage.actor(),
  );
  const vector3 = new Vector3();
  const u = (fn('turn', 180) * Math.PI) / 180;
  const d = fn('away', 5);
  return () => {
    ctx.camera.getWorldDirection(vector3);
    const distance = Math.hypot(vector3.x, vector3.z);
    const x = vector3.x / distance;
    const z = vector3.z / distance;
    const count2 = i >= 0 ? 13 : count;
    from.forEach((actor, index) => {
      const f = (index % count2) - (Math.min(count2, count) - 1) / 2;
      const g = Math.floor(index / count2);
      const _ = d + g * 1.6;
      actor.here = true;
      actor.indoors = fn('indoors', 0) > 0;
      actor.member = i >= 0 ? i : list[index];
      actor.look = (fn('look', 0) + index * 3) % 32;
      actor.x = ctx.camera.position.x + x * _ - z * f * 0.85;
      actor.z = ctx.camera.position.z + z * _ + x * f * 0.85;
      actor.y = ctx.world.groundY(actor.x, actor.z) + 0.16;
      actor.yaw = Math.atan2(x, -z) + u;
      const key = i >= 0 ? keys[index] : option === 'line' ? 'stand.neutral' : option;
      const row = actor.row;
      actor.row = stage.row(key, fn('at', 0.1) + ctx.clock.now / (stage.clip(key).seconds ?? 1.3));
      actor.rate = Math.min(1, Math.max(0, actor.row - row));
    });
  };
}
