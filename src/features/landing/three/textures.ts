import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";

/** Ngẫu nhiên có hạt giống, để mỗi lần tải trang cho cùng một hình. */
export function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function paint(width: number, height: number, draw: (context: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

function asColor(texture: CanvasTexture) {
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** Tường gạch block sơn tối: một ảnh màu và một ảnh độ nổi. */
export function blockWall() {
  const size = 512;
  const rows = 8;
  const columns = 4;
  const draw = (relief: boolean) => (context: CanvasRenderingContext2D) => {
    const random = createRandom(7);
    context.fillStyle = relief ? "#000" : "#17191b";
    context.fillRect(0, 0, size, size);
    const w = size / columns;
    const h = size / rows;
    for (let row = 0; row < rows; row++) {
      for (let column = -1; column < columns; column++) {
        const tone = Math.round((relief ? 190 : 42) + random() * (relief ? 50 : 9));
        context.fillStyle = `rgb(${tone} ${tone + (relief ? 0 : 2)} ${tone + (relief ? 0 : 4)})`;
        context.fillRect(column * w + (row % 2 ? w / 2 : 0) + 2, row * h + 2, w - 4, h - 4);
      }
    }
    for (let i = 0; i < 2600; i++) {
      context.fillStyle = `rgb(${random() > 0.5 ? "255 255 255" : "0 0 0"} / ${random() * 0.09})`;
      context.fillRect(random() * size, random() * size, 1 + random() * 3, 1 + random() * 3);
    }
  };
  return { map: asColor(paint(size, size, draw(false))), bump: paint(size, size, draw(true)) };
}

/** Sàn bê tông mài: loang màu, xước và vết nứt nhỏ. */
export function concrete() {
  return asColor(
    paint(1024, 1024, (context) => {
      const random = createRandom(21);
      context.fillStyle = "#56595c";
      context.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 260; i++) {
        const x = random() * 1024;
        const y = random() * 1024;
        const radius = 40 + random() * 150;
        const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
        const tone = random() > 0.5 ? "120 124 128" : "26 28 30";
        gradient.addColorStop(0, `rgb(${tone} / ${0.05 + random() * 0.12})`);
        gradient.addColorStop(1, `rgb(${tone} / 0)`);
        context.fillStyle = gradient;
        context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      }
      for (let i = 0; i < 9000; i++) {
        context.fillStyle = `rgb(${random() > 0.5 ? "200 204 208" : "10 11 12"} / ${random() * 0.14})`;
        context.fillRect(random() * 1024, random() * 1024, 1.5, 1.5);
      }
      context.lineWidth = 1;
      for (let i = 0; i < 26; i++) {
        let x = random() * 1024;
        let y = random() * 1024;
        context.strokeStyle = `rgb(14 15 16 / ${0.15 + random() * 0.3})`;
        context.beginPath();
        context.moveTo(x, y);
        for (let j = 0; j < 7; j++) context.lineTo((x += random() * 60 - 30), (y += random() * 60 - 20));
        context.stroke();
      }
    }),
  );
}

/** Tôn mái: gợn dọc, dùng làm độ nổi. */
export function corrugated() {
  return paint(128, 16, (context) => {
    for (let x = 0; x < 128; x++) {
      const tone = Math.round(128 + 120 * Math.sin((x / 128) * Math.PI * 8));
      context.fillStyle = `rgb(${tone} ${tone} ${tone})`;
      context.fillRect(x, 0, 1, 16);
    }
  });
}

/** Cây cối ngoài cửa sổ. */
export function foliage() {
  return asColor(
    paint(256, 128, (context) => {
      const random = createRandom(5);
      const sky = context.createLinearGradient(0, 0, 0, 128);
      sky.addColorStop(0, "#b9c6cc");
      sky.addColorStop(1, "#7c8782");
      context.fillStyle = sky;
      context.fillRect(0, 0, 256, 128);
      for (let i = 0; i < 420; i++) {
        const y = 20 + random() * 108;
        const green = 70 + random() * 80;
        context.fillStyle = `rgb(${green * 0.72} ${green * 0.86} ${green * 0.66} / 0.5)`;
        context.beginPath();
        context.arc(random() * 256, y, 3 + random() * 9, 0, Math.PI * 2);
        context.fill();
      }
    }),
  );
}

/** Vạch cảnh báo chéo trên trụ cầu. */
export function hazardStripes() {
  return asColor(
    paint(64, 64, (context) => {
      context.fillStyle = "#b7e02a";
      context.fillRect(0, 0, 64, 64);
      context.fillStyle = "#111315";
      for (const x of [-64, 0, 64]) {
        context.beginPath();
        context.moveTo(x, 64);
        context.lineTo(x + 32, 64);
        context.lineTo(x + 96, 0);
        context.lineTo(x + 64, 0);
        context.fill();
      }
    }),
  );
}

/** Tên xưởng sơn trên tường. */
export function wallSign(text: string, fontFamily: string) {
  return asColor(
    paint(1024, 256, (context) => {
      context.font = `170px ${fontFamily}`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillStyle = "#fff";
      context.fillText(text, 512, 140, 1000);
    }),
  );
}

/** Biển tên xưởng gắn trên xe (không phải biển số). */
export function namePlate(text: string, fontFamily: string) {
  return asColor(
    paint(512, 112, (context) => {
      context.fillStyle = "#e9ebec";
      context.fillRect(0, 0, 512, 112);
      context.strokeStyle = "#1a1c1e";
      context.lineWidth = 5;
      context.strokeRect(8, 8, 496, 96);
      context.font = `68px ${fontFamily}`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillStyle = "#15171a";
      context.fillText(text, 256, 62, 440);
    }),
  );
}

/** Vệt tròn mờ dần: bóng dưới gầm và quầng đèn pha. */
export function radialFade(inner: string, outer: string) {
  return asColor(
    paint(256, 256, (context) => {
      const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
      gradient.addColorStop(0, inner);
      gradient.addColorStop(1, outer);
      context.fillStyle = gradient;
      context.fillRect(0, 0, 256, 256);
    }),
  );
}
