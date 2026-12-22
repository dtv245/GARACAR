import { describe, expect, it } from "vitest";
import { getDoorOpening, getLiftPose, getScrollProgress, LIFT_KEYFRAMES } from "./lift-path";

describe("getLiftPose", () => {
  it("đi đúng qua từng mốc", () => {
    for (const { at, ...pose } of LIFT_KEYFRAMES) {
      for (const [key, value] of Object.entries(pose)) {
        expect(getLiftPose(at)[key as keyof typeof pose]).toBeCloseTo(value);
      }
    }
  });

  it("xe chỉ đi lên và không vượt giới hạn khi cuộn quá", () => {
    let previous = -1;
    for (let p = -0.2; p <= 1.2; p += 0.02) {
      const { lift } = getLiftPose(p);
      expect(lift).toBeGreaterThanOrEqual(previous);
      previous = lift;
    }
    expect(getLiftPose(-1).lift).toBe(0);
    expect(getLiftPose(2)).toEqual(getLiftPose(1));
  });
});

describe("getDoorOpening", () => {
  it("mở hết ở bước đưa xe lên cầu và đóng kín trước khi xe được nâng", () => {
    expect(getDoorOpening(0)).toBe(0);
    expect(getDoorOpening(0.3)).toBe(1);
    const resting = getLiftPose(0.3).lift;
    for (let p = 0; p <= 1; p += 0.01) {
      if (getLiftPose(p).lift > resting + 0.001) expect(getDoorOpening(p)).toBe(0);
    }
  });
});

describe("getScrollProgress", () => {
  it("chạy từ 0 đến 1 trong khối và không chia cho 0", () => {
    expect(getScrollProgress(200, 3000, 1000)).toBe(0);
    expect(getScrollProgress(-1000, 3000, 1000)).toBe(0.5);
    expect(getScrollProgress(-5000, 3000, 1000)).toBe(1);
    expect(getScrollProgress(-10, 800, 1000)).toBe(0);
  });
});
