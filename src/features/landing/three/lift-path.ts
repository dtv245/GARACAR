/** Đường đi của máy quay và cầu nâng theo tiến độ cuộn (0 → 1). Hàm thuần, không phụ thuộc Three.js. */
export type LiftPose = {
  /** Độ cao xe so với sàn (m). */
  lift: number;
  /** Góc máy quay quanh xe (rad), 0 là nhìn thẳng đầu xe. */
  angle: number;
  /** Khoảng cách và độ cao máy quay, độ cao điểm nhìn (m). */
  distance: number;
  height: number;
  target: number;
};

type Keyframe = LiftPose & { at: number };

export const LIFT_KEYFRAMES: readonly Keyframe[] = [
  // Toàn cảnh xưởng
  { at: 0, lift: 0, angle: 0.74, distance: 7.3, height: 1.5, target: 1 },
  { at: 0.08, lift: 0, angle: 0.72, distance: 7.1, height: 1.45, target: 0.95 },
  // Cận tay nâng chạm sườn xe
  { at: 0.3, lift: 0.12, angle: 0.95, distance: 6.8, height: 0.7, target: 0.7 },
  // Cửa đóng xong mới nâng
  { at: 0.44, lift: 0.12, angle: 0.74, distance: 7, height: 1, target: 0.95 },
  // Đi vòng qua đầu xe để trụ cầu không che thân xe
  { at: 0.63, lift: 1.65, angle: 0.16, distance: 7.1, height: 1.5, target: 1.85 },
  // Chui xuống nhìn gầm
  { at: 0.95, lift: 1.85, angle: -0.5, distance: 6.2, height: 0.42, target: 1.85 },
  { at: 1, lift: 1.85, angle: -0.54, distance: 6.2, height: 0.42, target: 1.85 },
];

const smooth = (t: number) => t * t * (3 - 2 * t);
export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export function getLiftPose(progress: number): LiftPose {
  const p = clamp01(progress);
  const next = Math.max(
    1,
    LIFT_KEYFRAMES.findIndex((frame) => frame.at >= p),
  );
  const a = LIFT_KEYFRAMES[next - 1];
  const b = LIFT_KEYFRAMES[next];
  const t = smooth((p - a.at) / (b.at - a.at));
  const mix = (key: keyof LiftPose) => a[key] + (b[key] - a[key]) * t;
  return {
    lift: mix("lift"),
    angle: mix("angle"),
    distance: mix("distance"),
    height: mix("height"),
    target: mix("target"),
  };
}

/** Độ mở cửa (0 đóng, 1 mở hết): mở khi xe còn dưới sàn, đóng xong trước khi nâng. */
export function getDoorOpening(progress: number): number {
  return smooth(clamp01((progress - 0.07) / 0.17)) * (1 - smooth(clamp01((progress - 0.34) / 0.1)));
}

/** Tiến độ cuộn của một khối cao hơn màn hình, tính từ lúc nó chạm mép trên. */
export function getScrollProgress(top: number, height: number, viewport: number): number {
  const distance = height - viewport;
  return distance > 0 ? clamp01(-top / distance) : 0;
}
