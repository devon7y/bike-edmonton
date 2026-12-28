// @ts-nocheck
export const drawListText = 'listed';
export function doDrawList(webGPURenderer) {
  const backend = webGPURenderer.backend;
  const { gl } = backend;
  if (!gl) {
    return;
  }
  const fn = backend.draw.bind(backend);
  const list = [];
  const list2 = [];
  const list3 = [];
  backend.draw = (e, renderer) => {
    fn(e, renderer);
    const userData = e.object.userData[drawListText];
    if (!userData) {
      return;
    }
    const { draws, now, stride } = userData;
    const attributes = e.getAttributes();
    let p = 0;
    let data = null;
    for (let i = 0; i < attributes.length; i++) {
      const attribute = attributes[i];
      if (attribute.isInterleavedBufferAttribute && 'isInstancedInterleavedBuffer' in attribute.data) {
        data = attribute.data;
        list[p] = i;
        list2[p] = attribute.itemSize;
        list3[p++] = attribute.offset * 4;
      }
    }
    const data2 = data && backend.get(data).bufferGPU;
    if (!data2) {
      return;
    }
    const stride2 = stride * 4;
    gl.bindBuffer(gl.ARRAY_BUFFER, data2);
    for (let i = 0; i < now.length; i++) {
      const t = now[i] >> 2;
      const draw = draws[t];
      const draw2 = draws[t + 1];
      const draw3 = draws[t + 4] * stride2;
      if (t) {
        for (let i = 0; i < p; i++) {
          gl.vertexAttribPointer(list[i], list2[i], gl.FLOAT, false, stride2, draw3 + list3[i]);
        }
        gl.drawElementsInstanced(gl.TRIANGLES, draw, gl.UNSIGNED_INT, draws[t + 2] * 4, draw2);
        renderer.render.triangles += (draw / 3) * draw2;
      }
    }
    for (let i = 0; i < p; i++) {
      gl.vertexAttribPointer(list[i], list2[i], gl.FLOAT, false, stride2, list3[i]);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
  };
}
