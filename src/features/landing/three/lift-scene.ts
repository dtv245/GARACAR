import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BoxGeometry,
  Color,
  DirectionalLight,
  Fog,
  Group,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  type Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Raycaster,
  Scene,
  Sprite,
  SpriteMaterial,
  Texture,
  Vector3,
  WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { LIFT_HOTSPOTS } from "@/features/landing/constants";
import { loadEnvironment, prefilter } from "./environment";
import { buildLift } from "./lift";
import { clamp01, getDoorOpening, getLiftPose, getScrollProgress } from "./lift-path";
import { namePlate, radialFade } from "./textures";
import { buildUnderbody } from "./underbody";
import { buildFloorReflection, buildWorkshop } from "./workshop";

const MODEL_URL = "/landing/xe-cau-nang.glb";
const WIDE = 1024;
/** Xoay ánh sáng để dải đèn chạy dọc thân xe. */
const ENVIRONMENT_TURN = 0.6;


type Options = { onFail: () => void };

function disposeTree(root: Object3D) {
  const materials = new Set<Material>();
  root.traverse((object) => {
    if (!(object instanceof Mesh || object instanceof Sprite)) return;
    object.geometry.dispose();
    for (const material of [object.material].flat()) materials.add(material);
    if ("getRenderTarget" in object) (object as unknown as { dispose: () => void }).dispose();
  });
  for (const material of materials) {
    for (const value of Object.values(material)) if (value instanceof Texture) value.dispose();
    material.dispose();
  }
}

/** Tách bánh xe ra trục riêng để quay được khi xe đã nhấc khỏi sàn. */
function rigWheels(car: Group) {
  const wheels: { pivot: Group; axis: Vector3 }[] = [];
  const nodes: Object3D[] = [];
  car.traverse((object) => {
    if (Array.isArray(object.userData.axis)) nodes.push(object);
  });
  car.updateMatrixWorld(true);
  for (const node of nodes) {
    const pivot = new Group();
    pivot.position.fromArray(node.userData.center);
    car.add(pivot);
    pivot.updateMatrixWorld(true);
    pivot.attach(node);
    wheels.push({ pivot, axis: new Vector3().fromArray(node.userData.axis).normalize() });
  }
  return wheels;
}

/** Cửa cắt kéo: xoay quanh bản lề phía trước, đuôi cửa hất lên và hơi chìa ra ngoài. */
function rigDoors(car: Group) {
  const doors = (["L", "R"] as const).flatMap((name) => {
    const door = car.getObjectByName(`door${name}`);
    if (!door) return [];
    const pivot = new Group();
    pivot.position.fromArray(door.userData.hinge);
    pivot.rotation.order = "YXZ";
    car.add(pivot);
    pivot.updateMatrixWorld(true);
    pivot.attach(door);
    return [{ pivot, side: Math.sign(pivot.position.x), x: pivot.position.x }];
  });
  return (opening: number) => {
    for (const { pivot, side, x } of doors) {
      pivot.rotation.set(opening * 1.02, -side * opening * 0.2, 0);
      pivot.position.x = x + side * opening * 0.05;
    }
  };
}

/** Gắn biển tên sát mặt cản trước, dò vị trí bằng tia nên khớp với mọi mẫu xe. */
function buildNamePlate(model: Object3D, font: string) {
  model.updateMatrixWorld(true);
  const surface = (y: number) =>
    new Raycaster(new Vector3(0, y, 6), new Vector3(0, 0, -1)).intersectObject(model, true)[0]?.point.z ?? 2.4;
  const [low, high] = [surface(0.37), surface(0.47)];
  const plate = new Group();
  const holder = new Mesh(
    new BoxGeometry(0.56, 0.135, 0.018),
    new MeshStandardMaterial({ color: "#0c0d0e", roughness: 0.5 }),
  );
  const face = new Mesh(
    new PlaneGeometry(0.535, 0.115),
    new MeshStandardMaterial({ map: namePlate("CƯỜNG ĐẠT", font), roughness: 0.35, metalness: 0.1 }),
  );
  face.position.z = 0.0095;
  plate.add(holder, face);
  plate.position.set(0, 0.42, Math.max(low, high) + 0.012);
  plate.rotation.x = Math.atan2(high - low, 0.1);
  return plate;
}

/** Dựng cảnh, chỉ vẽ khi có chuyển động. Trả về hàm dọn dẹp. */
export async function mountLiftScene(
  section: HTMLElement,
  canvas: HTMLCanvasElement,
  { onFail }: Options,
  signal: AbortSignal,
): Promise<() => void> {
  const signFont = getComputedStyle(canvas).getPropertyValue("--font-display").trim() || "sans-serif";
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const [{ scene: model }, light] = await Promise.all([
    loader.loadAsync(MODEL_URL),
    loadEnvironment(),
    document.fonts.load(`170px ${signFont}`, "CƯỜNG ĐẠT").catch(() => []),
  ]);
  if (signal.aborted) {
    disposeTree(model);
    return () => {};
  }

  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new Scene();
  scene.background = new Color("#0e1011");
  scene.fog = new Fog("#0e1011", 13, 30);
  const environment = prefilter(renderer, light);
  scene.environment = environment.texture;
  scene.environmentRotation.y = ENVIRONMENT_TURN;

  const car = new Group();
  car.add(model);
  const wheels = rigWheels(model);
  const openDoors = rigDoors(model);
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    object.castShadow = object.receiveShadow = true;
    const material = object.material as MeshStandardMaterial;
    if (material.name === "headlight") material.emissiveIntensity = 7;
    for (const texture of [material.map, material.normalMap]) if (texture) texture.anisotropy = 8;
  });
  car.add(buildUnderbody(), buildNamePlate(model, signFont));

  const glow = radialFade("rgba(225,238,255,0.9)", "rgba(225,238,255,0)");
  for (const side of [-1, 1]) {
    const flare = new Sprite(
      new SpriteMaterial({ map: glow, blending: AdditiveBlending, transparent: true, opacity: 0.18, depthWrite: false }),
    );
    flare.position.set(side * 0.62, 0.67, 2.24);
    flare.scale.set(0.75, 0.3, 1);
    car.add(flare);
  }

  // Đèn trần trong xe, sáng theo độ mở cửa
  const cabin = new PointLight("#ffdcae", 0, 2.6, 1.6);
  cabin.position.set(0, 1.02, -0.1);
  car.add(cabin);

  const { frame, carriage } = buildLift();
  const workshop = buildWorkshop(signFont);
  // Tường và đồ đạc chỉ nhận ít ánh sáng môi trường để xe nổi bật.
  workshop.traverse((object) => {
    if (object instanceof Mesh && object.material instanceof MeshStandardMaterial) {
      object.material.envMap = environment.texture;
      object.material.envMapIntensity = object.material.metalness > 0.4 ? 0.55 : 0.3;
    }
  });

  const contact = new Mesh(
    new PlaneGeometry(3.4, 6),
    new MeshBasicMaterial({
      map: radialFade("rgba(0,0,0,0.95)", "rgba(0,0,0,0)"),
      transparent: true,
      depthWrite: false,
    }),
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = 0.006;

  const key = new DirectionalLight("#f2f7ff", 1.7);
  key.position.set(2.2, 9, 2.6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 1, far: 14 });
  key.shadow.normalBias = 0.025;

  // Đèn soi gầm, sáng dần khi xe lên cao.
  const inspection = [
    [-0.9, 0.35, 2.1],
    [0.8, 0.3, -0.6],
  ].map(([x, y, z]) => {
    const light = new PointLight("#ffe6c4", 0, 6, 1.7);
    light.position.set(x, y, z);
    return light;
  });

  scene.add(car, frame, carriage, workshop, contact, key, ...inspection);

  const small = window.matchMedia("(max-width: 1023px)").matches;
  const reflection = small ? null : buildFloorReflection();
  if (reflection) scene.add(reflection);

  const camera = new PerspectiveCamera(36, 1, 0.1, 60);
  // Đang cuộn thì vẽ vừa phải cho mượt; dừng lại thì vẽ dày gấp đôi để xe nét căng.
  const density = window.devicePixelRatio;
  let movingRatio = small ? Math.min(density, 1.5) : Math.min(Math.max(density, 1.25), 1.5);
  let stillRatio = Math.max(movingRatio, 2);
  let pixelRatio = movingRatio;
  let wide = true;
  let width = 0;
  let height = 0;

  const resize = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    wide = width >= WIDE;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = wide ? 36 : 46;
    // Chừa chỗ cho chữ: bên trái trên máy tính, bên dưới trên điện thoại.
    if (wide) camera.setViewOffset(width, height, -width * 0.19, 0, width, height);
    else camera.setViewOffset(width, height, 0, height * 0.19, width, height);
    camera.updateProjectionMatrix();
  };

  const setRatio = (ratio: number) => {
    if (ratio === pixelRatio) return;
    pixelRatio = ratio;
    resize();
  };

  const readProgress = () => {
    const rect = section.getBoundingClientRect();
    return getScrollProgress(rect.top, rect.height, window.innerHeight);
  };

  // Điện thoại: chữ mờ dần trước khi trôi lên đè vào xe.
  const stage = canvas.parentElement!;
  const steps = [...section.querySelectorAll<HTMLElement>(".lift-step")];
  const fadeSteps = () => {
    const { top, height: stageHeight } = stage.getBoundingClientRect();
    for (const step of steps) {
      const bottom = step.lastElementChild!.getBoundingClientRect().bottom - top;
      step.style.opacity = wide ? "" : String(clamp01((bottom / stageHeight - 0.68) / 0.16));
    }
  };

  const tags = [...section.querySelectorAll<HTMLElement>("[data-hotspot]")];
  const point = new Vector3();
  const placeTags = (progress: number, lift: number) => {
    LIFT_HOTSPOTS.forEach(({ position, from, to }, index) => {
      const tag = tags[index];
      if (!tag) return;
      const opacity = clamp01((progress - from) / 0.05) * clamp01((to - progress) / 0.05);
      tag.style.opacity = String(opacity);
      if (!opacity) return;
      point.set(position[0], position[1] + lift, position[2]).project(camera);
      const x = ((point.x + 1) / 2) * width;
      const y = ((1 - point.y) / 2) * height;
      tag.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    });
  };

  let current = readProgress();
  let sway = 0;
  let swayTarget = 0;
  let shadowLift = -1;
  let shadowDoor = -1;
  const draw = () => {
    const pose = getLiftPose(current);
    car.position.y = pose.lift;
    carriage.position.y = pose.lift;
    contact.material.opacity = clamp01(1 - pose.lift * 0.42);
    for (const light of inspection) light.intensity = pose.lift * 5.5;
    // Bánh quay chậm khi đã rời sàn
    const spin = Math.max(0, pose.lift - 0.35) * 2.6;
    for (const { pivot, axis } of wheels) pivot.quaternion.setFromAxisAngle(axis, spin);
    const door = getDoorOpening(current);
    openDoors(door);
    cabin.intensity = door * 2;
    if (pose.lift !== shadowLift || door !== shadowDoor) {
      shadowLift = pose.lift;
      shadowDoor = door;
      renderer.shadowMap.needsUpdate = true;
    }

    // Màn hình dọc hẹp hơn nên lùi máy quay để thấy trọn xe.
    const distance = pose.distance * (wide ? 1.06 : Math.max(1, 0.8 / camera.aspect));
    const angle = pose.angle + sway;
    camera.position.set(Math.sin(angle) * distance, pose.height, Math.cos(angle) * distance);
    camera.lookAt(0, pose.target, 0);
    camera.updateMatrixWorld();
    renderer.render(scene, camera);
    placeTags(current, pose.lift);
  };

  let request = 0;
  let sharpen = 0;
  let last = 0;
  let slowFrames = 0;
  const lowerQuality = () => {
    // Máy yếu: bỏ phản chiếu sàn trước, sau đó giảm độ phân giải.
    if (reflection?.visible) reflection.visible = false;
    else if (movingRatio > 0.7) {
      movingRatio = Math.max(0.7, movingRatio * 0.8);
      stillRatio = Math.max(movingRatio, 1);
      setRatio(movingRatio);
    }
  };
  const refine = () => {
    setRatio(stillRatio);
    draw();
  };
  const tick = (now: number) => {
    request = 0;
    const elapsed = last ? now - last : 16;
    last = now;
    clearTimeout(sharpen);
    setRatio(movingRatio);
    slowFrames = elapsed > 30 && elapsed < 500 ? slowFrames + 1 : 0;
    if (slowFrames >= 8) {
      slowFrames = 0;
      lowerQuality();
    }

    const ease = 1 - Math.exp(-Math.min(elapsed, 100) / 110);
    const target = readProgress();
    current += (target - current) * ease;
    sway += (swayTarget - sway) * ease * 0.5;
    const settled = Math.abs(target - current) < 0.0003 && Math.abs(swayTarget - sway) < 0.0003;
    if (settled) {
      current = target;
      sway = swayTarget;
    }
    draw();
    fadeSteps();
    if (settled) {
      last = 0;
      sharpen = window.setTimeout(refine, 140);
    } else request = requestAnimationFrame(tick);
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
  // Rê chuột thì góc nhìn lệch nhẹ theo.
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !visible) return;
    swayTarget = (event.clientX / window.innerWidth - 0.5) * 0.12;
    invalidate();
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
  await renderer.compileAsync(scene, camera);
  const dispose = () => {
    cancelAnimationFrame(request);
    clearTimeout(sharpen);
    visibility.disconnect();
    resizer.disconnect();
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("pointermove", onPointer);
    canvas.removeEventListener("webglcontextlost", onLost);
    for (const step of steps) step.style.opacity = "";
    for (const tag of tags) tag.style.opacity = "0";
    disposeTree(scene);
    environment.dispose();
    renderer.dispose();
  };
  if (signal.aborted) return dispose;

  draw();
  fadeSteps();
  visibility.observe(section);
  resizer.observe(canvas);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointermove", onPointer, { passive: true });
  canvas.addEventListener("webglcontextlost", onLost);
  return dispose;
}
