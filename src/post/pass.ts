// @ts-nocheck
import { NodeMaterial, QuadMesh } from 'three/webgpu';

export const same = (value) => value;
export const same2 = (value) => value;
export const same3 = (value) => value;
export const same4 = (value) => value;
export class Pass {
  quad;
  material = new NodeMaterial();
  target;
  onto;
  constructor(name, fragmentNode, target = null, onto = false) {
    this.target = target;
    this.onto = onto;
    this.material.name = name;
    this.material.depthTest = this.material.depthWrite = false;
    this.material.fragmentNode = fragmentNode;
    if (onto) {
      this.material.transparent = true;
      this.material.blending = 5;
      this.material.blendSrc = 200;
      this.material.blendDst = 202;
    }
    const i = 'pass ' + this.material.uuid;
    this.material.customProgramCacheKey = () => i;
    this.quad = new QuadMesh(this.material);
    this.quad.name = name;
    this.quad.userData.waits = true;
  }
  make(renderer) {
    const renderTarget = renderer.getRenderTarget();
    let { vertexNode } = this.material;
    this.quad.render({
      render: () => {
        vertexNode = this.material.vertexNode;
      },
    });
    this.material.vertexNode = vertexNode;
    renderer.setRenderTarget(this.target);
    const { depth } = renderer;
    renderer.depth = this.target?.depthBuffer ?? depth;
    const compileAsync = renderer.compileAsync(this.quad, this.quad.camera);
    renderer.depth = depth;
    renderer.setRenderTarget(renderTarget);
    return compileAsync;
  }
  draw(renderer, t = this.target) {
    renderer.setRenderTarget(t);
    const autoClear = renderer.autoClear;
    renderer.autoClear = !this.onto;
    this.quad.render(renderer);
    renderer.autoClear = autoClear;
  }
}
