import { useEffect, type RefObject } from "react";

function canRun3D() {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (connection?.saveData || !("IntersectionObserver" in window)) return false;
  return Boolean(document.createElement("canvas").getContext("webgl2"));
}

/** Chờ trang tải xong và trình duyệt rảnh, để ảnh và chữ luôn hiện trước. */
async function whenIdle() {
  if (document.readyState !== "complete") {
    await new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));
  }
  await new Promise<void>((resolve) => {
    if ("requestIdleCallback" in window) window.requestIdleCallback(() => resolve(), { timeout: 1500 });
    else setTimeout(resolve, 200);
  });
}

/** Tải Three.js khi phần đầu trang ở gần màn hình; không chạy được thì chuyển sang ảnh tĩnh. */
export function useLiftScene(canvasRef: RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const canvas = canvasRef.current;
    const section = canvas?.closest<HTMLElement>("[data-lift]");
    if (!canvas || !section) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const setState = (state: "loading" | "ready" | "off") => {
      section.dataset.lift = state;
    };
    if (!canRun3D()) {
      setState("off");
      return () => setState("loading");
    }

    const abort = new AbortController();
    let dispose = () => {};
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        try {
          await whenIdle();
          if (abort.signal.aborted) return;
          const { mountLiftScene } = await import("@/features/landing/three/lift-scene");
          if (abort.signal.aborted) return;
          dispose = await mountLiftScene(
            section,
            canvas,
            { onFail: () => setState("off") },
            abort.signal,
          );
          if (abort.signal.aborted) dispose();
          else setState("ready");
        } catch {
          if (!abort.signal.aborted) setState("off");
        }
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(section);

    return () => {
      abort.abort();
      observer.disconnect();
      dispose();
      setState("loading");
    };
  }, [canvasRef]);
}
