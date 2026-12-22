import {
  AdditiveBlending,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  PointLight,
  TorusGeometry,
} from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { Batch } from "./batch";
import { blockWall, concrete, corrugated, createRandom, foliage, wallSign } from "./textures";

const HALF_WIDTH = 8.6;
const BACK = -7;
const FRONT = 9;
const HEIGHT = 5.6;
const LIME = "#b7e02a";

function buildShell(signFont: string) {
  const group = new Group();
  const plane = (
    material: MeshStandardMaterial | MeshBasicMaterial,
    size: [number, number],
    place: (mesh: Mesh) => void,
  ) => {
    const mesh = new Mesh(new PlaneGeometry(...size), material);
    mesh.receiveShadow = true;
    place(mesh);
    group.add(mesh);
    return mesh;
  };

  const wall = (length: number) => {
    const { map, bump } = blockWall();
    for (const texture of [map, bump]) texture.repeat.set(length / 1.7, HEIGHT / 1.7);
    return new MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 1.6, roughness: 0.72 });
  };
  const depth = FRONT - BACK;
  const middle = (FRONT + BACK) / 2;
  plane(wall(HALF_WIDTH * 2), [HALF_WIDTH * 2, HEIGHT], (m) => m.position.set(0, HEIGHT / 2, BACK));
  for (const side of [-1, 1]) {
    plane(wall(depth), [depth, HEIGHT], (m) => {
      m.position.set(side * HALF_WIDTH, HEIGHT / 2, middle);
      m.rotation.y = (-side * Math.PI) / 2;
    });
  }

  const roofBump = corrugated();
  roofBump.repeat.set(14, 1);
  plane(
    new MeshStandardMaterial({ color: "#3b4044", metalness: 0.5, roughness: 0.5, bumpMap: roofBump, bumpScale: 4 }),
    [HALF_WIDTH * 2, depth],
    (m) => {
      m.position.set(0, HEIGHT, middle);
      m.rotation.x = Math.PI / 2;
    },
  );

  const ground = concrete();
  ground.repeat.set(3, 3);
  plane(
    new MeshStandardMaterial({ map: ground, metalness: 0.15, roughness: 0.5, bumpMap: ground, bumpScale: 0.6 }),
    [HALF_WIDTH * 2, depth],
    (m) => {
      m.position.set(0, 0, middle);
      m.rotation.x = -Math.PI / 2;
    },
  );

  // Vạch sơn quanh vị trí cầu nâng
  const line = new MeshStandardMaterial({ color: LIME, roughness: 0.6 });
  for (const x of [-2.75, 2.75]) {
    plane(line, [0.07, 6.4], (m) => {
      m.position.set(x, 0.004, 0);
      m.rotation.x = -Math.PI / 2;
    });
  }
  for (const z of [-3.2, 3.2]) {
    plane(line, [5.57, 0.07], (m) => {
      m.position.set(0, 0.004, z);
      m.rotation.x = -Math.PI / 2;
    });
  }

  plane(
    new MeshBasicMaterial({ map: wallSign("CƯỜNG ĐẠT", signFont), color: "#7f8a4a", transparent: true, depthWrite: false }),
    [5.6, 1.4],
    (m) => m.position.set(0, 1.2, BACK + 0.02),
  );

  // Cửa sổ cao sát mái
  const glass = new MeshBasicMaterial({ map: foliage(), color: "#8d9693" });
  const frame = new MeshStandardMaterial({ color: "#0e1011", roughness: 0.6 });
  const trim = new Batch();
  const addWindow = (x: number, z: number, turned: number) => {
    plane(glass, [2.3, 0.95], (m) => {
      m.position.set(x, 4.35, z);
      m.rotation.y = turned;
    });
    const flat = turned === 0;
    for (const offset of [-1.17, -0.39, 0.39, 1.17]) {
      trim.box(frame, flat ? [0.06, 1.05, 0.1] : [0.1, 1.05, 0.06], flat ? [x + offset, 4.35, z] : [x, 4.35, z + offset]);
    }
    for (const y of [3.85, 4.35, 4.85]) {
      trim.box(frame, flat ? [2.4, 0.06, 0.1] : [0.1, 0.06, 2.4], [x, y, z]);
    }
  };
  addWindow(5.6, BACK + 0.03, 0);
  addWindow(-5.6, BACK + 0.03, 0);
  for (const z of [-4.2, -0.6]) {
    addWindow(HALF_WIDTH - 0.03, z, -Math.PI / 2);
    addWindow(-HALF_WIDTH + 0.03, z, Math.PI / 2);
  }
  group.add(trim.build({ castShadow: false }));
  return group;
}

function buildStructure() {
  const steel = new MeshStandardMaterial({ color: "#23272a", metalness: 0.45, roughness: 0.5 });
  const housing = new MeshStandardMaterial({ color: "#8b9196", metalness: 0.6, roughness: 0.4 });
  const cable = new MeshStandardMaterial({ color: "#0b0c0d", roughness: 0.9 });
  const tube = new MeshBasicMaterial({ color: new Color(3.4, 3.5, 3.7) });
  const batch = new Batch();

  // Dầm chữ I ngang và xà gồ dọc
  for (const z of [-6, -3, 0, 3, 6]) {
    batch
      .box(steel, [HALF_WIDTH * 2, 0.05, 0.24], [0, HEIGHT - 0.12, z])
      .box(steel, [HALF_WIDTH * 2, 0.3, 0.04], [0, HEIGHT - 0.28, z])
      .box(steel, [HALF_WIDTH * 2, 0.05, 0.24], [0, HEIGHT - 0.44, z]);
  }
  for (const x of [-6.4, -3.2, 0, 3.2, 6.4]) batch.box(steel, [0.09, 0.14, FRONT - BACK], [x, HEIGHT - 0.06, 1]);
  // Cột sát tường
  for (const x of [-HALF_WIDTH + 0.15, -3.9, 3.9, HALF_WIDTH - 0.15]) {
    batch.box(steel, [0.3, HEIGHT, 0.26], [x, HEIGHT / 2, BACK + 0.14]);
  }
  for (const side of [-1, 1]) {
    for (const z of [-3, 0, 3]) batch.box(steel, [0.26, HEIGHT, 0.3], [side * (HALF_WIDTH - 0.13), HEIGHT / 2, z]);
  }
  // Ống gió
  batch.cylinder(housing, 0.16, FRONT - BACK, [6.9, 4.95, 1], [Math.PI / 2, 0, 0], 24);
  for (let z = -6.5; z < 8; z += 1.1) batch.cylinder(steel, 0.172, 0.04, [6.9, 4.95, z], [Math.PI / 2, 0, 0], 24);

  // Đèn LED treo
  for (const [x, z, length, along] of [
    [-3.3, -0.4, 3.4, "z"],
    [3.3, -0.4, 3.4, "z"],
    [0, -3.7, 3.4, "x"],
    [0, 3.9, 3.4, "x"],
    [-6, -3.2, 2.4, "z"],
    [6, -3.2, 2.4, "z"],
  ] as const) {
    const alongX = along === "x";
    batch
      .box(housing, alongX ? [length, 0.07, 0.17] : [0.17, 0.07, length], [x, 4.67, z])
      .box(tube, alongX ? [length - 0.08, 0.035, 0.1] : [0.1, 0.035, length - 0.08], [x, 4.62, z]);
    for (const end of [-1, 1]) {
      const shift = (end * length) / 2.6;
      batch.cylinder(cable, 0.008, HEIGHT - 4.7, [x + (alongX ? shift : 0), (HEIGHT + 4.7) / 2, z + (alongX ? 0 : shift)], undefined, 6);
    }
  }
  return batch.build({ castShadow: false });
}

function buildFurniture() {
  const cabinet = new MeshStandardMaterial({ color: "#1c1f22", metalness: 0.5, roughness: 0.42 });
  const drawer = new MeshStandardMaterial({ color: "#2b2f33", metalness: 0.5, roughness: 0.38 });
  const chrome = new MeshStandardMaterial({ color: "#b9bfc4", metalness: 1, roughness: 0.24 });
  const wood = new MeshStandardMaterial({ color: "#6b4f34", roughness: 0.6 });
  const board = new MeshStandardMaterial({ color: "#15181a", roughness: 0.8 });
  const rubber = new MeshStandardMaterial({ color: "#0d0e0f", roughness: 0.85 });
  const lime = new MeshStandardMaterial({ color: LIME, roughness: 0.42 });
  const red = new MeshStandardMaterial({ color: "#8f1f18", roughness: 0.4, metalness: 0.2 });
  const warm = new MeshBasicMaterial({ color: new Color(3, 2.3, 1.45) });
  const batch = new Batch();
  const random = createRandom(11);

  const chest = (x: number, z: number, drawers: number, width = 0.9) => {
    batch.box(cabinet, [width, 0.82, 0.55], [x, 0.51, z]).box(wood, [width + 0.03, 0.03, 0.58], [x, 0.935, z]);
    const height = 0.74 / drawers;
    for (let i = 0; i < drawers; i++) {
      const y = 0.15 + height * (i + 0.5);
      batch
        .box(drawer, [width - 0.06, height - 0.02, 0.02], [x, y, z + 0.28])
        .box(chrome, [width - 0.2, 0.014, 0.024], [x, y + height * 0.27, z + 0.3]);
    }
    for (const dx of [-1, 1]) {
      for (const dz of [-1, 1]) {
        batch.cylinder(rubber, 0.05, 0.035, [x + dx * (width / 2 - 0.08), 0.05, z + dz * 0.2], [0, 0, Math.PI / 2], 14);
      }
    }
  };

  // Dãy bàn thợ sát tường sau, có đèn ấm và bảng treo đồ nghề
  for (const side of [-1, 1]) {
    const center = side * 5.9;
    for (let i = -1.5; i <= 1.5; i++) chest(center + i * 0.96, BACK + 0.45, i % 1 === 0 ? 4 : 5, 0.92);
    batch
      .box(board, [3.8, 1.15, 0.03], [center, 1.65, BACK + 0.09])
      .box(cabinet, [3.8, 0.55, 0.36], [center, 2.62, BACK + 0.26])
      .box(warm, [3.4, 0.02, 0.05], [center, 2.33, BACK + 0.36]);
    for (let i = 1; i < 4; i++) batch.box(chrome, [0.012, 0.5, 0.01], [center - 1.9 + i * 0.95, 2.62, BACK + 0.445]);

    // Cờ lê, tua vít, búa
    for (let i = 0; i < 13; i++) {
      const x = center - 1.7 + i * 0.28;
      const length = 0.22 + (i % 5) * 0.05;
      batch.box(chrome, [0.022, length, 0.012], [x, 1.85 - length / 2, BACK + 0.12]);
      if (i % 3 === 0) batch.add(chrome, new TorusGeometry(0.03, 0.011, 8, 16), [x, 1.87, BACK + 0.12]);
      else if (i % 3 === 1) batch.cylinder(i % 2 ? lime : red, 0.02, 0.11, [x, 1.88, BACK + 0.13], undefined, 10);
      else batch.box(rubber, [0.11, 0.045, 0.04], [x, 1.87, BACK + 0.13]);
    }
    // Chai lọ trên mặt bàn
    for (let i = 0; i < 12; i++) {
      const height = 0.12 + random() * 0.14;
      const material = [lime, chrome, red, rubber][Math.floor(random() * 4)];
      const x = center - 1.75 + i * 0.31;
      batch
        .cylinder(material, 0.034 + random() * 0.02, height, [x, 0.95 + height / 2, BACK + 0.36], undefined, 14)
        .cylinder(rubber, 0.018, 0.035, [x, 0.965 + height, BACK + 0.36], undefined, 10);
    }
  }

  // Xe đẩy đồ nghề gần cầu
  chest(4.5, -2.3, 6);
  chest(-4.6, -2.7, 6);
  batch.box(lime, [0.34, 0.09, 0.2], [4.35, 1, -2.3]).box(red, [0.42, 0.18, 0.22], [-4.55, 1.04, -2.7]);

  // Chồng lốp và thùng dầu
  const tire = (x: number, y: number, z: number) =>
    batch
      .add(rubber, new TorusGeometry(0.27, 0.105, 14, 30), [x, y, z], [Math.PI / 2, 0, 0])
      .add(rubber, new CylinderGeometry(0.36, 0.36, 0.13, 30, 1, true), [x, y, z]);
  for (let i = 0; i < 4; i++) tire(-7.4 + (i % 2) * 0.03, 0.11 + i * 0.212, -4.4);
  for (let i = 0; i < 3; i++) tire(-7.35, 0.11 + i * 0.212, -3.5);
  for (const [x, z, material] of [[7.6, -4.6, lime], [7.5, -3.9, cabinet]] as const) {
    batch.cylinder(material, 0.29, 0.86, [x, 0.43, z], undefined, 28);
    for (const y of [0.02, 0.29, 0.57, 0.85]) {
      batch.add(material, new TorusGeometry(0.292, 0.012, 8, 28), [x, y, z], [Math.PI / 2, 0, 0]);
    }
  }
  return batch.build();
}

const FLOOR_SHADER = {
  name: "PolishedFloor",
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec3 vWorld;
    void main() {
      vUv = textureMatrix * vec4(position, 1.0);
      vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  // Cộng ảnh phản chiếu đã làm nhòe lên sàn; nhìn càng xiên càng bóng.
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    varying vec4 vUv;
    varying vec3 vWorld;
    void main() {
      vec2 uv = vUv.xy / vUv.w;
      vec3 sum = vec3(0.0);
      // Lệch mẫu ngẫu nhiên theo điểm ảnh để vệt nhòe không thành sọc
      float noise = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
      vec2 jitter = vec2(noise, fract(noise * 7.13)) - 0.5;
      for (int x = -2; x <= 2; x++)
        for (int y = -2; y <= 2; y++)
          sum += min(texture2D(tDiffuse, uv + (vec2(float(x), float(y)) + jitter) * vec2(0.0018, 0.0034)).rgb, vec3(1.3));
      float slant = 1.0 - max(dot(normalize(cameraPosition - vWorld), vec3(0.0, 1.0, 0.0)), 0.0);
      gl_FragColor = vec4(sum / 25.0 * (0.05 + 0.42 * pow(slant, 3.0)), 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export function buildFloorReflection() {
  const reflector = new Reflector(new PlaneGeometry(HALF_WIDTH * 2, FRONT - BACK), {
    textureWidth: 1280,
    textureHeight: 720,
    clipBias: 0.002,
    multisample: 4,
    shader: FLOOR_SHADER,
  });
  Object.assign(reflector.material, { transparent: true, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });
  reflector.rotation.x = -Math.PI / 2;
  reflector.position.set(0, 0.008, (FRONT + BACK) / 2);
  return reflector;
}

/** Không gian xưởng: tường, mái, đèn, bàn thợ, đồ nghề. */
export function buildWorkshop(signFont: string) {
  const group = new Group();
  group.add(buildShell(signFont), buildStructure(), buildFurniture());
  for (const x of [-5.9, 5.9]) {
    const lamp = new PointLight("#ffd19a", 9, 5, 1.8);
    lamp.position.set(x, 2.1, BACK + 0.9);
    group.add(lamp);
  }
  const wash = new PointLight("#dfeaff", 26, 12, 1.6);
  wash.position.set(0, 4.3, -4.4);
  group.add(wash);
  return group;
}
