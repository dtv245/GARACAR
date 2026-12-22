import { useEffect, type RefObject } from "react";

const SCROLLED_OFFSET = 50;
/** Mục đang xem là mục gần nhất đã vượt qua vạch này (tỷ lệ chiều cao màn hình). */
const SPY_LINE = 0.35;

function setupReveal(root: HTMLElement) {
  // Trình duyệt không hỗ trợ thì giữ nguyên nội dung, không ẩn.
  if (!("IntersectionObserver" in window)) return () => {};

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.15 },
  );
  root.querySelectorAll("[data-reveal]").forEach((element) => observer.observe(element));
  root.dataset.motion = "ready";

  return () => {
    observer.disconnect();
    delete root.dataset.motion;
  };
}

function setupNavbar(root: HTMLElement) {
  const nav = root.querySelector<HTMLElement>("[data-nav]");
  const links = [...root.querySelectorAll<HTMLAnchorElement>("[data-nav-link]")];
  const sections = [...root.querySelectorAll<HTMLElement>("[data-spy]")];
  let frame = 0;
  // Giữ mục vừa bấm, vì mục cuối trang có thể không cuộn tới được vạch.
  let pinned: string | null = null;

  const setActive = (id: string | null) => {
    for (const link of links) {
      if (link.hash === `#${id}`) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  };

  const update = () => {
    frame = 0;
    nav?.toggleAttribute("data-scrolled", window.scrollY > SCROLLED_OFFSET);

    let active = pinned;
    if (!active) {
      const line = window.innerHeight * SPY_LINE;
      let nearest = -Infinity;
      for (const section of sections) {
        const { top } = section.getBoundingClientRect();
        if (top <= line && top > nearest) {
          nearest = top;
          active = section.dataset.spy ?? null;
        }
      }
    }
    setActive(active);
  };

  const requestUpdate = () => {
    frame ||= requestAnimationFrame(update);
  };
  const release = () => {
    pinned = null;
  };
  const onClick = (event: Event) => {
    pinned = (event.currentTarget as HTMLAnchorElement).hash.slice(1);
    requestUpdate();
  };

  const events = new AbortController();
  const passive = { passive: true, signal: events.signal };
  window.addEventListener("scroll", requestUpdate, passive);
  window.addEventListener("resize", requestUpdate, passive);
  // Người dùng tự cuộn (chuột, chạm, bàn phím, thanh cuộn) thì bỏ giữ.
  for (const type of ["wheel", "touchmove", "keydown", "pointerdown"]) {
    window.addEventListener(type, release, passive);
  }
  links.forEach((link) => link.addEventListener("click", onClick, { signal: events.signal }));
  requestUpdate();

  return () => {
    events.abort();
    cancelAnimationFrame(frame);
  };
}

export function useLandingAnimations(anchorRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = anchorRef.current?.closest<HTMLElement>(".landing");
    if (!root) return;

    const cleanups = [setupReveal(root), setupNavbar(root)];
    return () => cleanups.forEach((cleanup) => cleanup());
  }, [anchorRef]);
}
