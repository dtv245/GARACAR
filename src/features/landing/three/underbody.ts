import {
  CatmullRomCurve3,
  CapsuleGeometry,
  Curve,
  MeshStandardMaterial,
  TubeGeometry,
  Vector3,
} from "three";
import { Batch, type Vec3 } from "./batch";

class Helix extends Curve<Vector3> {
  constructor(
    private readonly radius: number,
    private readonly height: number,
    private readonly turns: number,
  ) {
    super();
  }

  getPoint(t: number, target = new Vector3()) {
    const angle = t * this.turns * Math.PI * 2;
    return target.set(Math.cos(angle) * this.radius, t * this.height, Math.sin(angle) * this.radius);
  }
}

/** Chi tiết dưới gầm mà mẫu xe gốc không có: ống xả, cácte, giằng, giảm xóc, đường ống. */
export function buildUnderbody() {
  const steel = new MeshStandardMaterial({ color: "#8d9398", metalness: 0.95, roughness: 0.34 });
  const cast = new MeshStandardMaterial({ color: "#5d6266", metalness: 0.7, roughness: 0.55 });
  const black = new MeshStandardMaterial({ color: "#16181a", metalness: 0.3, roughness: 0.6 });
  const copper = new MeshStandardMaterial({ color: "#a86a3d", metalness: 1, roughness: 0.35 });
  const lime = new MeshStandardMaterial({ color: "#a4d015", roughness: 0.36 });
  const batch = new Batch();
  const pipe = (material: MeshStandardMaterial, radius: number, points: Vec3[]) =>
    batch.add(
      material,
      new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), 70, radius, 12),
    );

  // Cácte dầu có gân tản nhiệt và ốc xả
  batch.box(cast, [0.62, 0.06, 0.6], [0, 0.06, 1.12]).box(cast, [0.46, 0.05, 0.42], [0, 0.02, 1.1]);
  for (let i = 0; i < 9; i++) batch.box(cast, [0.012, 0.018, 0.4], [-0.2 + i * 0.05, -0.012, 1.1]);
  batch.cylinder(copper, 0.022, 0.03, [0.15, -0.02, 0.94], undefined, 6);
  batch.add(cast, new CapsuleGeometry(0.1, 0.42, 6, 18), [0, 0.07, 0.55], [Math.PI / 2, 0, 0]);

  // Trục các đăng
  batch.cylinder(steel, 0.036, 1.5, [0, 0.045, -0.4], [Math.PI / 2, 0, 0]);
  for (const z of [0.32, -1.12]) batch.cylinder(cast, 0.06, 0.05, [0, 0.045, z], [Math.PI / 2, 0, 0], 8);
  batch.add(cast, new CapsuleGeometry(0.12, 0.16, 6, 20), [0, 0.09, -1.31], [0, 0, Math.PI / 2]);

  // Ống xả đôi, bầu trung hòa, bầu giảm thanh
  for (const side of [-1, 1]) {
    pipe(steel, 0.03, [
      [side * 0.18, 0.06, 0.95],
      [side * 0.3, 0.045, 0.6],
      [side * 0.3, 0.045, -0.7],
      [side * 0.36, 0.06, -1.05],
      [side * 0.42, 0.06, -1.6],
    ]);
    batch
      .add(steel, new CapsuleGeometry(0.062, 0.3, 6, 18), [side * 0.3, 0.045, 0.2], [Math.PI / 2, 0, 0])
      .add(steel, new CapsuleGeometry(0.1, 0.3, 6, 20), [side * 0.42, 0.075, -1.8], [Math.PI / 2, 0, 0])
      .cylinder(steel, 0.045, 0.3, [side * 0.42, 0.11, -2.16], [Math.PI / 2, 0, 0], 22);
    for (const z of [0.42, -0.1, -0.6]) batch.cylinder(cast, 0.04, 0.025, [side * 0.3, 0.045, z], [Math.PI / 2, 0, 0], 16);

    // Đường ống phanh và nhiên liệu, có kẹp giữ
    for (const [i, material] of [copper, steel, black].entries()) {
      const x = side * (0.52 + i * 0.028);
      pipe(material, 0.007, [
        [x, 0.078, 1.05],
        [x, 0.078, 0.3],
        [x + side * 0.03, 0.078, -0.2],
        [x, 0.078, -1],
      ]);
    }
    for (const z of [0.8, 0.3, -0.25, -0.75]) batch.box(black, [0.12, 0.02, 0.03], [side * 0.55, 0.078, z]);

    // Tấm ốp gầm bắt ốc
    batch.box(black, [0.2, 0.014, 1.5], [side * 0.76, 0.083, -0.05]);
    for (let z = -0.7; z <= 0.65; z += 0.27) {
      for (const dx of [-0.075, 0.075]) batch.cylinder(steel, 0.012, 0.012, [side * 0.76 + dx, 0.073, z], undefined, 6);
    }

    for (const axle of [1.486, -1.314]) {
      const hub: Vec3 = [side * 0.82, 0.2, axle];
      // Càng chữ A, rô tuyn, cao su càng
      for (const dz of [-0.27, 0.24]) {
        batch
          .rod(cast, 0.026, [side * 0.34, 0.09, axle + dz], hub)
          .cylinder(black, 0.042, 0.07, [side * 0.34, 0.09, axle + dz], [Math.PI / 2, 0, 0], 16);
      }
      batch
        .cylinder(steel, 0.04, 0.07, hub)
        .rod(steel, 0.013, [side * 0.3, 0.14, axle - 0.14], [side * 0.82, 0.26, axle - 0.14])
        // Bán trục
        .rod(steel, 0.024, [side * 0.12, 0.12, axle], [side * 0.86, 0.34, axle])
        .cylinder(black, 0.055, 0.1, [side * 0.66, 0.28, axle], [0, 0, side * 1.28], 16)
        // Giảm xóc và lò xo
        .rod(black, 0.036, [side * 0.7, 0.2, axle + 0.1], [side * 0.65, 0.44, axle + 0.1])
        .rod(steel, 0.016, [side * 0.65, 0.44, axle + 0.1], [side * 0.62, 0.66, axle + 0.1])
        .add(lime, new TubeGeometry(new Helix(0.062, 0.36, 7), 150, 0.0105, 8), [side * 0.68, 0.27, axle + 0.1], [0, 0, side * 0.13]);
    }
  }
  // Dầm phụ và thanh cân bằng
  for (const axle of [1.486, -1.314]) {
    batch
      .box(cast, [0.74, 0.045, 0.09], [0, 0.085, axle - 0.24])
      .box(cast, [0.74, 0.045, 0.09], [0, 0.085, axle + 0.22]);
    pipe(steel, 0.013, [
      [-0.78, 0.2, axle + 0.18],
      [-0.5, 0.05, axle + 0.33],
      [0, 0.045, axle + 0.35],
      [0.5, 0.05, axle + 0.33],
      [0.78, 0.2, axle + 0.18],
    ]);
  }
  return batch.build();
}
