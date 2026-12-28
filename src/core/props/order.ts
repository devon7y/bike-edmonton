// @ts-nocheck
import { BufferAttribute } from 'three/webgpu';

const orderNumber = 1;
const orderNumber2 = 2;
export class Order {
  kind;
  index;
  attribute;
  gl;
  buffer;
  each;
  size = 0;
  constructor(renderer, kind, itemSize, normalized, index = false) {
    this.kind = kind;
    this.index = index;
    const { _attributes: stream, backend } = renderer;
    const array = new kind(itemSize);
    this.attribute = new BufferAttribute(array, itemSize, normalized);
    stream.update(this.attribute, index ? orderNumber2 : orderNumber);
    this.gl = backend.gl;
    this.buffer = backend.get(this.attribute).bufferGPU;
    this.each = array.BYTES_PER_ELEMENT * itemSize;
  }
  widen(count) {
    const { gl, buffer, each } = this;
    const size = this.size * each;
    if (!(count <= this.size)) {
      gl.bindBuffer(gl.COPY_READ_BUFFER, buffer);
      if (!size) {
        gl.bufferData(gl.COPY_READ_BUFFER, count * each, gl.STATIC_DRAW);
      } else {
        const aside = this.aside();
        gl.bindBuffer(gl.COPY_WRITE_BUFFER, aside);
        gl.bufferData(gl.COPY_WRITE_BUFFER, size, gl.STREAM_COPY);
        gl.copyBufferSubData(gl.COPY_READ_BUFFER, gl.COPY_WRITE_BUFFER, 0, 0, size);
        gl.bufferData(gl.COPY_READ_BUFFER, count * each, gl.STATIC_DRAW);
        gl.copyBufferSubData(gl.COPY_WRITE_BUFFER, gl.COPY_READ_BUFFER, 0, 0, size);
        gl.bindBuffer(gl.COPY_WRITE_BUFFER, null);
        gl.deleteBuffer(aside);
      }
      gl.bindBuffer(gl.COPY_READ_BUFFER, null);
      this.size = this.attribute.count = count;
    }
  }
  aside() {
    const { gl } = this;
    const elementArrayBuffer = this.index ? gl.ELEMENT_ARRAY_BUFFER : gl.ARRAY_BUFFER;
    const parameter = gl.getParameter(gl.VERTEX_ARRAY_BINDING);
    const buffer = gl.createBuffer();
    gl.bindVertexArray(null);
    gl.bindBuffer(elementArrayBuffer, buffer);
    gl.bindBuffer(elementArrayBuffer, null);
    gl.bindVertexArray(parameter);
    return buffer;
  }
  put(e, t) {
    const { gl } = this;
    const from = t instanceof this.kind ? t : this.kind.from(t);
    const aside = this.aside();
    gl.bindBuffer(gl.COPY_READ_BUFFER, aside);
    gl.bindBuffer(gl.COPY_WRITE_BUFFER, this.buffer);
    gl.bufferData(gl.COPY_READ_BUFFER, from, gl.STREAM_COPY);
    gl.copyBufferSubData(gl.COPY_READ_BUFFER, gl.COPY_WRITE_BUFFER, 0, e * this.each, from.byteLength);
    gl.bindBuffer(gl.COPY_READ_BUFFER, null);
    gl.bindBuffer(gl.COPY_WRITE_BUFFER, null);
    gl.deleteBuffer(aside);
  }
}
