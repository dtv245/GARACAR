import {
  BoxGeometry,
  type BufferGeometry,
  CylinderGeometry,
  Euler,
  Group,
  type Material,
  Matrix4,
  Mesh,
  Quaternion,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type Vec3 = [number, number, number];

/** Gộp nhiều khối nhỏ cùng vật liệu thành một mesh để giảm số lệnh vẽ. */
export class Batch {
  private readonly parts = new Map<Material, BufferGeometry[]>();

  add(material: Material, geometry: BufferGeometry, position: Vec3 = [0, 0, 0], rotation: Vec3 = [0, 0, 0]) {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry;
    if (flat !== geometry) geometry.dispose();
    flat.applyMatrix4(
      new Matrix4().compose(
        new Vector3(...position),
        new Quaternion().setFromEuler(new Euler(...rotation)),
        new Vector3(1, 1, 1),
      ),
    );
    this.parts.set(material, [...(this.parts.get(material) ?? []), flat]);
    return this;
  }

  box(material: Material, size: Vec3, position: Vec3, rotation?: Vec3) {
    return this.add(material, new BoxGeometry(...size), position, rotation);
  }

  cylinder(material: Material, radius: number, length: number, position: Vec3, rotation?: Vec3, segments = 20) {
    return this.add(material, new CylinderGeometry(radius, radius, length, segments), position, rotation);
  }

  /** Thanh tròn nối hai điểm. */
  rod(material: Material, radius: number, from: Vec3, to: Vec3, segments = 12) {
    const a = new Vector3(...from);
    const direction = new Vector3(...to).sub(a);
    const length = direction.length();
    const geometry = new CylinderGeometry(radius, radius, length, segments);
    geometry.applyQuaternion(
      new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.clone().normalize()),
    );
    const middle = a.addScaledVector(direction, 0.5);
    return this.add(material, geometry, [middle.x, middle.y, middle.z]);
  }

  build({ castShadow = true, receiveShadow = true } = {}) {
    const group = new Group();
    for (const [material, geometries] of this.parts) {
      const mesh = new Mesh(mergeGeometries(geometries), material);
      geometries.forEach((geometry) => geometry.dispose());
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;
      group.add(mesh);
    }
    this.parts.clear();
    return group;
  }
}
