import {
  ACESFilmicToneMapping,
  BoxGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  type Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Scene,
  WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { clamp01, getLiftPose, getScrollProgress } from "./lift-path";

const MODEL_URL = "/landing/xe-cau-nang.glb";
const POST_X = 1.95;
const POST_HEIGHT = 4.3;
const LIME = "#a9d61c";

type Options = { onFail: () => void };

function box(size: [number, number, number], position: [number, number, number], material: MeshStandardMaterial) {
  const mesh = new Mesh(new BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  return mesh;
}

/** Vệt sáng tròn mờ dần: dùng làm sàn hòa vào nền trang và bóng dưới gầm. */
function radialTexture(inner: string, outer: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const context = canvas.getContext("2d")!;
  const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradient.addColorStop(0, inner);
  gradient.addColorStop(1, outer);
  context.fillStyle = gradient;
  context.fillRect(0, 0, 256, 256);
  return new CanvasTexture(canvas);
}

/** Hai trụ cố định và cụm tay nâng di chuyển theo xe. */
function buildLift() {
  const steel = new MeshStandardMaterial({ color: "#4a5056", metalness: 0.5, roughness: 0.45 });
  const lime = new MeshStandardMaterial({ color: LIME, metalness: 0.2, roughness: 0.4 });
  const rubber = new MeshStandardMaterial({ color: "#0c0d0e", roughness: 0.9 });
  const frame = new Group();
  const carriage = new Group();

  for (const side of [-1, 1]) {
    const x = side * POST_X;
    frame.add(
      box([0.1, POST_HEIGHT, 0.34], [x + side * 0.1, POST_HEIGHT / 2, 0], steel),
      box([0.2, POST_HEIGHT, 0.07], [x, POST_HEIGHT / 2, 0.15], steel),
      box([0.2, POST_HEIGHT, 0.07], [x, POST_HEIGHT / 2, -0.15], steel),
      box([0.6, 0.04, 0.7], [x, 0.02, 0], steel),
    );
    carriage.add(box([0.16, 0.7, 0.22], [x - side * 0.04, 0.32, 0], lime));

    for (const end of [-1, 1]) {
      const from = { x: x - side * 0.1, z: end * 0.08 };
      const to = { x: side * 0.82, z: end * 0.86 };
      const length = Math.hypot(to.x - from.x, to.z - from.z);
      const arm = box([length, 0.09, 0.13], [(from.x + to.x) / 2, 0.02, (from.z + to.z) / 2], lime);
      arm.rotation.y = -Math.atan2(to.z - from.z, to.x - from.x);
      const pad = new Mesh(new CylinderGeometry(0.09, 0.09, 0.07, 20), rubber);
      pad.position.set(to.x, 0.09, to.z);
      carriage.add(arm, pad);
    }
  }
  frame.add(box([POST_X * 2 + 0.4, 0.14, 0.2], [0, POST_HEIGHT, 0], steel));
  return { frame, carriage };
}

function buildTubes(intensity: number) {
  const group = new Group();
  const material = new MeshBasicMaterial({ color: new Color(intensity, intensity, intensity * 1.04) });
  for (const [x, z] of [[-3.1, 0], [3.1, 0], [0, -3.4], [0, 3.4]] as const) {
    const tube = new Mesh(new BoxGeometry(x === 0 ? 3.6 : 0.1, 0.06, x === 0 ? 0.1 : 5), material);
    tube.position.set(x, 4.7, z);
    group.add(tube);
  }
  return group;
}

/** Môi trường phản chiếu trên thân xe: xưởng tối với các dải đèn LED. */
function buildEnvironment(renderer: WebGLRenderer) {
  const room = new Scene();
  room.background = new Color("#0b0c0d");
  const panel = (w: number, h: number, power: number, place: (mesh: Mesh) => void) => {
    const mesh = new Mesh(
      new PlaneGeometry(w, h),
      new MeshBasicMaterial({ color: new Color(power, power, power * 1.05) }),
    );
    place(mesh);
    mesh.lookAt(0, 1, 0);
    room.add(mesh);
  };
  panel(1, 9, 9, (m) => m.position.set(-3, 5.2, 0));
  panel(1, 9, 9, (m) => m.position.set(3, 5.2, 0));
  panel(7, 0.9, 7, (m) => m.position.set(0, 4.6, 5));
  panel(7, 0.9, 7, (m) => m.position.set(0, 4.6, -5));
  panel(10, 2.4, 1.8, (m) => m.position.set(9, 1.4, 0));
  panel(10, 2.4, 1.8, (m) => m.position.set(-9, 1.4, 0));
  panel(10, 2, 1.2, (m) => m.position.set(0, 1.6, 9));
  panel(6, 6, 0.35, (m) => m.position.set(0, -3, 0));

  const generator = new PMREMGenerator(renderer);
  const target = generator.fromScene(room, 0.02);
  generator.dispose();
  disposeTree(room);
  return target;
}

function disposeTree(root: Object3D) {
  root.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    object.geometry.dispose();
    for (const material of [object.material].flat()) {
      material.map?.dispose();
      material.dispose();
    }
  });
}

/** Dựng cảnh, chỉ vẽ khi có chuyển động. Trả về hàm dọn dẹp. */
export async function mountLiftScene(
  section: HTMLElement,
  canvas: HTMLCanvasElement,
  { onFail }: Options,
  signal: AbortSignal,
): Promise<() => void> {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const { scene: car } = await loader.loadAsync(MODEL_URL);
  if (signal.aborted) {
    disposeTree(car);
    return () => {};
  }

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const environment = buildEnvironment(renderer);
  scene.environment = environment.texture;

  car.traverse((object) => {
    if (object instanceof Mesh) object.castShadow = object.receiveShadow = true;
  });
  const { frame, carriage } = buildLift();

  const floor = new Mesh(
    new CircleGeometry(9, 64),
    new MeshStandardMaterial({
      color: "#33373a",
      metalness: 0.35,
      roughness: 0.42,
      transparent: true,
      alphaMap: radialTexture("#ffffff", "#000000"),
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;

  const contact = new Mesh(
    new PlaneGeometry(3.6, 6),
    new MeshBasicMaterial({
      map: radialTexture("rgba(0,0,0,0.95)", "rgba(0,0,0,0)"),
      transparent: true,
      depthWrite: false,
    }),
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = 0.012;

  const key = new DirectionalLight("#f2f7ff", 2.2);
  key.position.set(2.5, 8, 3);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 14 });
  key.shadow.normalBias = 0.03;

  // Đèn soi gầm, sáng dần khi xe lên cao.
  const inspection = new PointLight("#ffe2b8", 0, 7, 1.6);
  inspection.position.set(0, 0.35, -0.4);

  scene.add(car, frame, carriage, floor, contact, buildTubes(3.2), key, inspection);

  const camera = new PerspectiveCamera(34, 1, 0.1, 60);
  let pixelRatio = Math.min(window.devicePixelRatio, 1.75);
  let wide = true;

  const resize = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    wide = width >= 1024;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Chừa chỗ cho chữ: bên trái trên máy tính, bên dưới trên điện thoại.
    if (wide) camera.setViewOffset(width, height, -width * 0.17, 0, width, height);
    else camera.setViewOffset(width, height, 0, height * 0.17, width, height);
    camera.updateProjectionMatrix();
  };

  const readProgress = () => {
    const { top, height } = section.getBoundingClientRect();
    return getScrollProgress(top, height, window.innerHeight);
  };

  // Điện thoại: chữ mờ dần trước khi trôi lên đè vào xe.
  const stage = canvas.parentElement!;
  const steps = [...section.querySelectorAll<HTMLElement>(".lift-step")];
  const fadeSteps = () => {
    const stageTop = stage.getBoundingClientRect().top;
    for (const step of steps) {
      const text = step.firstElementChild!.getBoundingClientRect().top - stageTop;
      const opacity = wide ? 1 : clamp01((text / stage.clientHeight - 0.48) / 0.12);
      step.style.opacity = String(opacity);
    }
  };

  let current = readProgress();
  const draw = () => {
    const pose = getLiftPose(current);
    car.position.y = pose.lift;
    carriage.position.y = pose.lift;
    contact.material.opacity = 1 - pose.lift * 0.32;
    contact.scale.setScalar(1 + pose.lift * 0.12);
    inspection.intensity = pose.lift * 9;

    // Màn hình dọc hẹp hơn nên lùi máy quay để thấy trọn xe.
    const distance = pose.distance * (wide ? 1.12 : Math.max(1, 1.08 / camera.aspect));
    camera.position.set(
      Math.sin(pose.angle) * distance,
      pose.height,
      Math.cos(pose.angle) * distance,
    );
    camera.lookAt(0, pose.target, 0);
    renderer.render(scene, camera);
  };

  let request = 0;
  let last = 0;
  let slowFrames = 0;
  const tick = (now: number) => {
    request = 0;
    const elapsed = last ? now - last : 16;
    last = now;
    // Máy yếu: giảm độ phân giải thay vì để giật.
    slowFrames = elapsed > 34 && elapsed < 500 ? slowFrames + 1 : 0;
    if (slowFrames >= 8 && pixelRatio > 0.75) {
      pixelRatio = Math.max(0.75, pixelRatio * 0.75);
      slowFrames = 0;
      resize();
    }

    const target = readProgress();
    current += (target - current) * (1 - Math.exp(-Math.min(elapsed, 100) / 110));
    const settled = Math.abs(target - current) < 0.0004;
    if (settled) current = target;
    draw();
    fadeSteps();
    if (settled) last = 0;
    else request = requestAnimationFrame(tick);
  };
  const invalidate = () => {
    request ||= requestAnimationFrame(tick);
  };

  let visible = false;
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) invalidate();
  });
  const onScroll = () => {
    if (visible) invalidate();
  };
  const resizer = new ResizeObserver(() => {
    resize();
    invalidate();
  });
  const onLost = (event: Event) => {
    event.preventDefault();
    onFail();
  };

  resize();
  draw();
  fadeSteps();
  visibility.observe(section);
  resizer.observe(canvas);
  window.addEventListener("scroll", onScroll, { passive: true });
  canvas.addEventListener("webglcontextlost", onLost);

  return () => {
    cancelAnimationFrame(request);
    visibility.disconnect();
    resizer.disconnect();
    window.removeEventListener("scroll", onScroll);
    canvas.removeEventListener("webglcontextlost", onLost);
    for (const step of steps) step.style.opacity = "";
    disposeTree(scene);
    environment.dispose();
    renderer.dispose();
  };
}
