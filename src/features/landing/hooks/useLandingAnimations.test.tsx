import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LandingPage } from "@/features/landing/components/LandingPage";

type Callback = (entries: { target: Element; isIntersecting: boolean }[]) => void;
let notify: Callback;
const observe = vi.fn();
const unobserve = vi.fn();
const disconnect = vi.fn();

beforeEach(() => {
  vi.stubGlobal("requestAnimationFrame", (callback: () => void) => {
    queueMicrotask(callback);
    return 1;
  });
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe = observe;
      unobserve = unobserve;
      disconnect = disconnect;
      constructor(callback: Callback) {
        notify = callback;
      }
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  window.scrollY = 0;
});

describe("useLandingAnimations", () => {
  it("hiện phần tử một lần rồi ngừng theo dõi", () => {
    const { container, unmount } = render(<LandingPage />);
    const items = container.querySelectorAll("[data-reveal]");
    expect(observe).toHaveBeenCalledTimes(items.length);

    notify([{ target: items[0], isIntersecting: false }]);
    expect(items[0]).not.toHaveClass("is-visible");
    notify([{ target: items[0], isIntersecting: true }]);
    expect(items[0]).toHaveClass("is-visible");
    expect(unobserve).toHaveBeenCalledExactlyOnceWith(items[0]);

    unmount();
    expect(disconnect).toHaveBeenCalled();
  });

  it("không ẩn nội dung khi trình duyệt thiếu IntersectionObserver", () => {
    vi.unstubAllGlobals();
    const { container } = render(<LandingPage />);
    expect(container.querySelector(".landing")).not.toHaveAttribute("data-motion");
  });

  it("đổi nền thanh điều hướng khi cuộn quá 50px và đánh dấu mục được bấm", async () => {
    const { container } = render(<LandingPage />);
    const nav = container.querySelector("[data-nav]");
    const scrollTo = (y: number) =>
      act(async () => {
        window.scrollY = y;
        window.dispatchEvent(new Event("scroll"));
      });

    await scrollTo(50);
    expect(nav).not.toHaveAttribute("data-scrolled");
    await scrollTo(51);
    expect(nav).toHaveAttribute("data-scrolled");

    const link = screen.getByRole("link", { name: "Giờ mở cửa" });
    await act(async () => link.click());
    expect(link).toHaveAttribute("aria-current", "location");
    expect(container.querySelectorAll("[aria-current]")).toHaveLength(1);
  });
});
