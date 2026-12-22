"use client";

import { useRef } from "react";
import { useLandingAnimations } from "@/features/landing/hooks/useLandingAnimations";

/** Gắn hiệu ứng vào `.landing` bao ngoài, để LandingPage vẫn là Server Component. */
export function LandingAnimations() {
  const anchorRef = useRef<HTMLSpanElement>(null);
  useLandingAnimations(anchorRef);
  return <span ref={anchorRef} hidden />;
}
