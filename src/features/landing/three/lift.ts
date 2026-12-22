import { CylinderGeometry, type Group, MeshStandardMaterial, TorusGeometry } from "three";
import { Batch, type Vec3 } from "./batch";
import { hazardStripes } from "./textures";

const POST_X = 2.02;
const POST_HEIGHT = 4.25;

/** Cầu nâng hai trụ: khung cố định và cụm tay nâng chạy theo xe. */
export function buildLift(): { frame: Group; carriage: Group } {
  const steel = new MeshStandardMaterial({ color: "#3a3f44", metalness: 0.55, roughness: 0.4 });
  const inner = new MeshStandardMaterial({ color: "#1a1d1f", metalness: 0.6, roughness: 0.5 });
  const chrome = new MeshStandardMaterial({ color: "#c3c9ce", metalness: 1, roughness: 0.2 });
  const lime = new MeshStandardMaterial({ color: "#a4d015", metalness: 0.15, roughness: 0.36 });
  const rubber = new MeshStandardMaterial({ color: "#0c0d0e", roughness: 0.9 });
  const red = new MeshStandardMaterial({ color: "#b3261b", roughness: 0.4 });
  const stripes = new MeshStandardMaterial({ map: hazardStripes(), roughness: 0.5 });
  const frame = new Batch();
  const carriage = new Batch();

  for (const side of [-1, 1]) {
    const x = side * POST_X;
    const outer = x + side * 0.1;
    // Trụ chữ C mở vào trong, có mép gấp
    frame
      .box(steel, [0.05, POST_HEIGHT, 0.36], [outer, POST_HEIGHT / 2, 0])
      .box(steel, [0.22, POST_HEIGHT, 0.04], [x, POST_HEIGHT / 2, 0.17])
      .box(steel, [0.22, POST_HEIGHT, 0.04], [x, POST_HEIGHT / 2, -0.17])
      .box(steel, [0.03, POST_HEIGHT, 0.07], [x - side * 0.1, POST_HEIGHT / 2, 0.14])
      .box(steel, [0.03, POST_HEIGHT, 0.07], [x - side * 0.1, POST_HEIGHT / 2, -0.14])
      .box(steel, [0.62, 0.035, 0.74], [x, 0.018, 0])
      .box(stripes, [0.224, 0.42, 0.362], [x + side * 0.004, 0.62, 0]);
    // Gân tăng cứng và bu lông neo
    for (const end of [-1, 1]) {
      frame.box(steel, [0.24, 0.2, 0.025], [outer + side * 0.06, 0.13, end * 0.12]);
      for (const dx of [-0.24, 0.24]) {
        const bolt: Vec3 = [x + dx, 0.05, end * 0.3];
        frame.cylinder(chrome, 0.026, 0.035, bolt, undefined, 6).cylinder(chrome, 0.013, 0.09, bolt, undefined, 10);
      }
    }
    // Ty thủy lực, xích và cáp đồng bộ
    frame
      .cylinder(inner, 0.045, 2.2, [x + side * 0.03, 1.15, 0.02])
      .cylinder(chrome, 0.026, 1.8, [x + side * 0.03, 3.1, 0.02])
      .box(inner, [0.03, POST_HEIGHT - 0.2, 0.02], [x + side * 0.02, POST_HEIGHT / 2, -0.075])
      .cylinder(chrome, 0.007, POST_HEIGHT - 0.2, [x, POST_HEIGHT / 2, 0.09], undefined, 8)
      .add(chrome, new CylinderGeometry(0.1, 0.1, 0.035, 26), [x + side * 0.02, POST_HEIGHT - 0.12, 0], [Math.PI / 2, 0, 0]);

    // Bàn trượt
    carriage
      .box(lime, [0.17, 0.78, 0.23], [x - side * 0.03, 0.4, 0])
      .box(inner, [0.1, 0.1, 0.27], [x - side * 0.02, 0.74, 0])
      .box(lime, [0.2, 0.17, 0.34], [x - side * 0.14, 0.02, 0]);

    for (const end of [-1, 1]) {
      const from: Vec3 = [x - side * 0.16, 0.015, end * 0.11];
      const to: Vec3 = [side * 0.8, 0.015, end * 0.92];
      const dx = to[0] - from[0];
      const dz = to[2] - from[2];
      const turn: Vec3 = [0, -Math.atan2(dz, dx), 0];
      const length = Math.hypot(dx, dz);
      const at = (t: number, y = 0.015): Vec3 => [from[0] + dx * t, y, from[2] + dz * t];
      // Tay nâng hai đoạn lồng nhau
      carriage
        .box(lime, [length * 0.62, 0.105, 0.145], at(0.31), turn)
        .box(lime, [length * 0.62, 0.075, 0.105], at(0.69), turn)
        .box(inner, [0.02, 0.112, 0.15], at(0.62), turn)
        // Chốt xoay và vành răng khóa góc
        .cylinder(chrome, 0.045, 0.24, at(0))
        .cylinder(inner, 0.1, 0.03, at(0, 0.095), undefined, 22)
        .cylinder(chrome, 0.017, 0.14, at(0.55, 0.05), undefined, 10)
        // Đế và đệm cao su
        .cylinder(steel, 0.075, 0.1, at(1))
        .cylinder(chrome, 0.034, 0.05, at(1, 0.06))
        .cylinder(rubber, 0.088, 0.032, at(1, 0.088), undefined, 26);
      carriage.add(rubber, new TorusGeometry(0.066, 0.011, 8, 26), at(1, 0.105), [Math.PI / 2, 0, 0]);
    }
  }

  // Xà trên, thanh chặn hành trình
  frame
    .box(steel, [POST_X * 2 + 0.3, 0.13, 0.05], [0, POST_HEIGHT - 0.02, 0.1])
    .box(steel, [POST_X * 2 + 0.3, 0.13, 0.05], [0, POST_HEIGHT - 0.02, -0.1])
    .box(steel, [POST_X * 2 + 0.3, 0.04, 0.24], [0, POST_HEIGHT + 0.06, 0])
    .cylinder(chrome, 0.007, POST_X * 2, [0, POST_HEIGHT - 0.03, 0.03], [0, 0, Math.PI / 2], 8)
    .cylinder(rubber, 0.026, 2.8, [0, POST_HEIGHT - 0.24, 0], [0, 0, Math.PI / 2], 16);

  // Bộ nguồn thủy lực và hộp điều khiển trên trụ phải
  const px = POST_X + 0.25;
  frame
    .box(inner, [0.2, 0.36, 0.22], [px, 1.22, 0])
    .cylinder(steel, 0.095, 0.3, [px, 1.58, 0], undefined, 24)
    .cylinder(inner, 0.1, 0.03, [px, 1.74, 0], undefined, 24)
    .box(inner, [0.05, 0.3, 0.2], [POST_X - 0.02, 1.62, 0.29])
    .cylinder(red, 0.026, 0.03, [POST_X - 0.055, 1.7, 0.29], [0, 0, Math.PI / 2])
    .cylinder(lime, 0.02, 0.03, [POST_X - 0.055, 1.61, 0.29], [0, 0, Math.PI / 2])
    .cylinder(chrome, 0.012, 0.3, [px - 0.05, 1.42, 0.16], [0.7, 0, 0])
    .rod(rubber, 0.012, [px, 1.05, 0.06], [px - 0.1, 0.25, 0.12])
    .rod(rubber, 0.012, [px, 1.76, -0.05], [px - 0.1, POST_HEIGHT, -0.07]);
  return { frame: frame.build(), carriage: carriage.build() };
}
