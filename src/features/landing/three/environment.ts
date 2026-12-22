import {
  DataTexture,
  DataUtils,
  EquirectangularReflectionMapping,
  HalfFloatType,
  LinearFilter,
  PMREMGenerator,
  RGBAFormat,
  type WebGLRenderer,
  type WebGLRenderTarget,
} from "three";

const ENVIRONMENT_URL = "/landing/anh-sang-xuong.webp";
/** Ảnh lưu căn bậc ba của độ sáng chia cho mức tối đa này, để giữ đèn sáng hơn trắng nhiều lần. */
const MAX_RADIANCE = 24;

/** Ánh sáng chụp trong một xưởng ô tô thật (Poly Haven "autoshop_01", CC0), dùng để soi lên thân xe. */
export async function loadEnvironment(): Promise<DataTexture> {
  const response = await fetch(ENVIRONMENT_URL);
  if (!response.ok) throw new Error(`Không tải được ${ENVIRONMENT_URL}`);
  const bitmap = await createImageBitmap(await response.blob(), { colorSpaceConversion: "none" });
  const { width, height } = bitmap;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(bitmap, 0, 0);
  bitmap.close();
  const bytes = context.getImageData(0, 0, width, height).data;

  const decode = Uint16Array.from({ length: 256 }, (_, value) =>
    DataUtils.toHalfFloat((value / 255) ** 3 * MAX_RADIANCE),
  );
  const pixels = new Uint16Array(bytes.length);
  const opaque = DataUtils.toHalfFloat(1);
  for (let i = 0; i < bytes.length; i += 4) {
    pixels[i] = decode[bytes[i]];
    pixels[i + 1] = decode[bytes[i + 1]];
    pixels[i + 2] = decode[bytes[i + 2]];
    pixels[i + 3] = opaque;
  }
  const texture = new DataTexture(pixels, width, height, RGBAFormat, HalfFloatType);
  texture.mapping = EquirectangularReflectionMapping;
  texture.minFilter = texture.magFilter = LinearFilter;
  texture.flipY = true;
  texture.needsUpdate = true;
  return texture;
}

export function prefilter(renderer: WebGLRenderer, texture: DataTexture): WebGLRenderTarget {
  const generator = new PMREMGenerator(renderer);
  const target = generator.fromEquirectangular(texture);
  generator.dispose();
  texture.dispose();
  return target;
}
