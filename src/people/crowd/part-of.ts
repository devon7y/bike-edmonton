// @ts-nocheck
import {
  BoxGeometry,
  CapsuleGeometry,
  Color,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
} from 'three/webgpu';

export function makePartOf(ctx, crowd) {
  const count = crowd.walkers.length;
  const mesh = new InstancedMesh(
    new CapsuleGeometry(0.2, 1.3, 3, 8).translate(0, 0.85, 0),
    new MeshStandardMaterial(),
    count,
  );
  const mesh2 = new InstancedMesh(
    new BoxGeometry(0.08, 0.08, 0.3).translate(0, 1.55, -0.2),
    new MeshStandardMaterial(),
    count,
  );
  const matrix4 = new Matrix4();
  const quaternion = new Quaternion();
  const vector3 = new Vector3();
  const vector3_2 = new Vector3();
  const vector3_3 = new Vector3(0, 1, 0);
  const color = new Color();
  mesh.frustumCulled = mesh2.frustumCulled = false;
  mesh.castShadow = true;
  ctx.scene.add(mesh, mesh2);
  return () => {
    for (const walker of crowd.walkers) {
      const blend = crowd.blend(walker);
      const height = walker.seat ? 0.75 : walker.mover.height / 1.75;
      vector3.set(
        walker.px + (walker.x - walker.px) * blend,
        walker.py + (walker.y - walker.py) * blend,
        walker.pz + (walker.z - walker.pz) * blend,
      );
      vector3_2.set(1, height, 1).multiplyScalar(walker.here ? walker.shown : 0);
      mesh.setMatrixAt(
        walker.row,
        matrix4.compose(vector3, quaternion.setFromAxisAngle(vector3_3, -walker.yaw), vector3_2),
      );
      mesh2.setMatrixAt(
        walker.row,
        matrix4.compose(vector3, quaternion.setFromAxisAngle(vector3_3, -walker.yaw - walker.look), vector3_2),
      );
      mesh.setColorAt(walker.row, color.setHSL((walker.seed % 360) / 360, 0.35, 0.35));
    }
    mesh.instanceMatrix.needsUpdate = mesh2.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  };
}
