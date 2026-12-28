// @ts-nocheck
export const gunzipOf = (bytes, t) =>
  new Response(new Response(bytes).body.pipeThrough(new DecompressionStream(t))).arrayBuffer();
export async function gunzipOf2(bytes) {
  const point = new Uint8Array(bytes, 0, 2);
  return point[0] === 31 && point[1] === 139 ? gunzipOf(bytes, 'gzip') : bytes;
}
