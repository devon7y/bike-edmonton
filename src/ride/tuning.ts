// @ts-nocheck
export const tuningList = [];
export const tuningOf = (e, x, z) => (x - e.x) * Math.sin(e.yaw) - (z - e.z) * Math.cos(e.yaw);
export const tuningOf2 = (e, x, z) => (x - e.x) * Math.cos(e.yaw) + (z - e.z) * Math.sin(e.yaw);
