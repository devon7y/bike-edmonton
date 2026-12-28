// @ts-nocheck
import { Matrix4 } from 'three/webgpu';
import {
  code,
  viewShaderNumber10,
  viewShaderNumber11,
  viewShaderNumber9,
  viewShaderOf,
  viewShaderText4,
} from './view-shader.ts';
import { BUFFER_USE } from './space.ts';

const chooserNumber = 5;
export class Chooser {
  options;
  indices;
  draws;
  groups;
  tally;
  shown;
  standing = null;
  moving = null;
  table = null;
  device;
  store;
  view;
  marks;
  sums;
  work;
  blocks;
  mostBlocks;
  pipes = null;
  sets = null;
  points;
  made = -1;
  swapped = 0;
  houses;
  depth;
  walls;
  wallsSent = 0;
  numbers = new ArrayBuffer(800);
  floats = new Float32Array(this.numbers);
  words = new Uint32Array(this.numbers);
  clip = new Matrix4();
  list;
  first = new Uint32Array(161);
  constructor(device, store, size, mostBlocks, i, a, shown, options) {
    this.options = options;
    this.device = device;
    this.store = store;
    this.mostBlocks = mostBlocks;
    const fn = (t, size, r) =>
      device.createBuffer({
        label: 'cull.' + t,
        size,
        usage: r | BUFFER_USE.to | BUFFER_USE.from,
      });
    this.indices = fn('indices', (i + 3) * 4, BUFFER_USE.storage | BUFFER_USE.index);
    this.points = new Uint32Array(800).map((e, index) => [3, 1, i, 0, 0][index % 5]);
    this.draws = fn('draws', a * 20, BUFFER_USE.storage | BUFFER_USE.indirect);
    this.groups = fn('groups', size * 16, BUFFER_USE.storage | BUFFER_USE.vertex);
    this.tally = fn('tally', 16, BUFFER_USE.storage);
    this.view = fn('view', 800, 64);
    this.blocks = fn('blocks', mostBlocks * 16, BUFFER_USE.storage);
    this.marks = fn('marks', mostBlocks * 64 * 4, BUFFER_USE.storage);
    this.sums = fn('sums', (mostBlocks + 1) * 8, BUFFER_USE.storage);
    this.work = fn('work', 16, BUFFER_USE.storage | BUFFER_USE.indirect);
    this.shown = fn('shown', shown * 16, BUFFER_USE.storage);
    this.walls = fn('walls', 4096 * chooserNumber * 4, BUFFER_USE.vertex);
    this.list = new Uint32Array(mostBlocks * 4);
    this.houses = device.createTexture({
      label: 'cull.houses',
      size: [512, 256],
      format: 'r32float',
      mipLevelCount: 9,
      usage: 28,
    });
    this.depth = device.createTexture({
      label: 'cull.depth',
      size: [512, 256],
      format: 'depth32float',
      usage: 16,
    });
    const pipe = this.pipe;
    const module = device.createShaderModule({
      label: 'cull.houses',
      code,
    });
    const all = Promise.all([
      pipe('choose', viewShaderNumber9),
      pipe('add', viewShaderNumber10),
      pipe('list', viewShaderNumber11),
      pipe('farthest', viewShaderText4),
      pipe('write', viewShaderOf(false, options.count)),
      this.roomy ? pipe('write', viewShaderOf(true, options.count)) : null,
    ]);
    const cullHouses = device.createRenderPipelineAsync({
      label: 'cull.houses',
      layout: 'auto',
      primitive: {
        topology: 'triangle-strip',
      },
      depthStencil: {
        format: 'depth32float',
        depthWriteEnabled: true,
        depthCompare: 'greater',
      },
      vertex: {
        module,
        entryPoint: 'corner',
        buffers: [
          {
            arrayStride: 20,
            stepMode: 'instance',
            attributes: [
              {
                shaderLocation: 0,
                offset: 0,
                format: 'float32x4',
              },
              {
                shaderLocation: 1,
                offset: 16,
                format: 'float32',
              },
            ],
          },
        ],
      },
      fragment: {
        module,
        entryPoint: 'metres',
        targets: [
          {
            format: 'r32float',
          },
        ],
      },
    });
    all
      .then(([choose, add, list, farthest, i, a]) => {
        this.writers[0] = i;
        this.writers[1] = a ?? i;
        this.pipes = {
          choose,
          add,
          list,
          farthest,
          houses: null,
        };
        return cullHouses.then((houses) => {
          this.pipes = {
            ...this.pipes,
            houses,
          };
          this.swapped++;
        });
      })
      .catch((error) => {
        console.error('the still city cannot be chosen from', error);
      });
  }
  get roomy() {
    return this.device.limits.maxStorageBuffersPerShaderStage >= (this.options.count ? 10 : 9);
  }
  get ready() {
    return this.pipes !== null;
  }
  pipe = (e, code) =>
    this.device.createComputePipelineAsync({
      label: 'cull.' + e,
      layout: 'auto',
      compute: {
        module: this.device.createShaderModule({
          label: 'cull.' + e,
          code,
        }),
        entryPoint: 'main',
      },
    });
  writers = [];
  writer;
  bind() {
    const { device, store } = this;
    const pipes = this.pipes;
    const made =
      store.triangles.changed + store.clusters.changed + store.vertices.changed + store.shapes.changed + this.swapped;
    if (this.sets && this.made === made) {
      return this.sets;
    }
    this.made = made;
    const fn = (t, n) =>
      device.createBindGroup({
        layout: t.getBindGroupLayout(0),
        entries: Object.entries(n).map(([e, buffer]) => ({
          binding: +e,
          resource:
            'size' in buffer
              ? {
                  buffer,
                }
              : buffer,
        })),
      });
    const { view, blocks, marks, sums, draws, work, shown, groups, indices, houses } = this;
    const standing = this.standing;
    const moving = this.moving;
    const table = this.table;
    const [v] = store.clusters.buffers;
    const [y] = store.triangles.buffers;
    const { count } = this.options;
    const [x] = store.vertices.buffers;
    const roomy = this.roomy && x.size <= device.limits.maxStorageBufferBindingSize;
    this.writer = this.writers[+roomy];
    const fn2 = (baseMipLevel) =>
      houses.createView({
        baseMipLevel,
        mipLevelCount: 1,
      });
    return (this.sets = {
      choose: fn(pipes.choose, {
        0: view,
        1: v,
        2: groups,
        3: blocks,
        4: marks,
        5: sums,
        6: houses.createView(),
        14: standing,
        15: moving,
        17: table,
      }),
      add: fn(pipes.add, {
        0: view,
        5: sums,
        7: draws,
        8: work,
        9: shown,
        11: indices,
      }),
      list: fn(pipes.list, {
        0: view,
        3: blocks,
        4: marks,
        5: sums,
        9: shown,
      }),
      write: fn(this.writer, {
        0: view,
        1: v,
        2: groups,
        9: shown,
        10: y,
        11: indices,
        12: store.shapes.buffers[0],
        14: standing,
        15: moving,
        ...(roomy
          ? {
              16: x,
            }
          : {}),
        ...(count
          ? {
              13: this.tally,
            }
          : {}),
      }),
      houses:
        pipes.houses &&
        fn(pipes.houses, {
          0: view,
        }),
      farthest: Array.from(
        {
          length: 8,
        },
        (_, index) =>
          fn(pipes.farthest, {
            0: fn2(index),
            1: fn2(index + 1),
          }),
      ),
    });
  }
  tables(standing, moving, table) {
    if (standing !== this.standing || moving !== this.moving || table !== this.table) {
      this.standing = standing;
      this.moving = moving;
      this.table = table;
      this.swapped++;
    }
  }
  wall(e, t, wallsSent) {
    const r = wallsSent * chooserNumber * 4;
    if (this.walls.size < r) {
      const walls = this.device.createBuffer({
        label: 'cull.walls',
        size: r * 2,
        usage: BUFFER_USE.vertex | BUFFER_USE.to | BUFFER_USE.from,
      });
      const commandEncoder = this.device.createCommandEncoder();
      commandEncoder.copyBufferToBuffer(this.walls, 0, walls, 0, this.walls.size);
      this.device.queue.submit([commandEncoder.finish()]);
      this.walls.destroy();
      this.walls = walls;
    }
    this.device.queue.writeBuffer(this.walls, t * chooserNumber * 4, e);
    this.wallsSent = wallsSent;
  }
  run(camera, chooser, { x, z, homeX, homeZ, width, height, reach, now }, u, d) {
    const { device, floats, words, first, pipes } = this;
    const elements = camera.matrixWorld.elements;
    const elements2 = camera.projectionMatrix.elements;
    const y = elements2[11] !== 0;
    const first2 = Math.min(first[160], this.mostBlocks);
    if (!first2 || !pipes) {
      device.queue.writeBuffer(this.draws, chooser.draws * 20, d ? this.points : chooserArray);
      return;
    }
    this.clip
      .makeTranslation(x, 0, z)
      .premultiply(matrix4.copy(camera.matrixWorld).invert())
      .premultiply(camera.projectionMatrix);
    floats.set(this.clip.elements, 0);
    floats[16] = elements[12] - x;
    floats[17] = elements[13];
    floats[18] = elements[14] - z;
    floats[19] = (Math.abs(elements2[5]) * height) / 2;
    words[20] = +!!y | (u && y && pipes.houses && this.wallsSent ? 2 : 0) | (this.options.faces ? 4 : 0);
    words[21] = first2;
    words[22] = chooser.most;
    words[23] = d;
    words[24] = chooser.base;
    words[25] = chooser.draws;
    floats[26] = x;
    floats[27] = z;
    floats[28] = width;
    floats[29] = height;
    floats[30] = homeX - x;
    floats[31] = homeZ - z;
    words[32] = chooser.slots;
    floats[33] = reach;
    floats[34] = now;
    words[35] = chooser.room;
    for (let i = 0; i <= 160; i++) {
      words[36 + i] = Math.min(first[i], first2);
    }
    device.queue.writeBuffer(this.view, 0, this.numbers);
    if (first2) {
      device.queue.writeBuffer(this.blocks, 0, this.list, 0, first2 * 4);
    }
    const pipes2 = this.bind();
    const cull = device.createCommandEncoder({
      label: 'cull',
    });
    if (this.options.count && !chooser.draws) {
      cull.clearBuffer(this.tally);
    }
    if (words[20] & 2) {
      const cullHouses = cull.beginRenderPass({
        label: 'cull.houses',
        colorAttachments: [
          {
            view: this.houses.createView({
              baseMipLevel: 0,
              mipLevelCount: 1,
            }),
            loadOp: 'clear',
            storeOp: 'store',
            clearValue: [1000000000, 0, 0, 1],
          },
        ],
        depthStencilAttachment: {
          view: this.depth.createView(),
          depthLoadOp: 'clear',
          depthStoreOp: 'discard',
          depthClearValue: 0,
        },
      });
      cullHouses.setPipeline(pipes.houses);
      cullHouses.setBindGroup(0, pipes2.houses);
      cullHouses.setVertexBuffer(0, this.walls);
      cullHouses.draw(4, this.wallsSent);
      cullHouses.end();
    }
    const { count } = this.options;
    let cull2 = cull.beginComputePass({
      label: 'cull',
    });
    const fn = (e, t, n) => {
      if (count) {
        cull2.end();
        cull2 = cull.beginComputePass({
          label: 'cull.' + e,
        });
      }
      cull2.setPipeline(t);
      cull2.setBindGroup(0, n);
    };
    if (words[20] & 2) {
      for (let i = 0; i < 8; i++) {
        cull2.setPipeline(pipes.farthest);
        cull2.setBindGroup(0, pipes2.farthest[i]);
        cull2.dispatchWorkgroups(Math.ceil((512 >> (i + 1)) / 8), Math.ceil((256 >> (i + 1)) / 8));
      }
    }
    fn('choose', pipes.choose, pipes2.choose);
    cull2.dispatchWorkgroups(first2);
    fn('add', pipes.add, pipes2.add);
    cull2.dispatchWorkgroups(1);
    fn('list', pipes.list, pipes2.list);
    cull2.dispatchWorkgroups(first2);
    fn('write', this.writer, pipes2.write);
    cull2.dispatchWorkgroupsIndirect(this.work, 0);
    cull2.end();
    device.queue.submit([cull.finish()]);
  }
}
const matrix4 = new Matrix4();
const chooserArray = new Uint32Array(800);
