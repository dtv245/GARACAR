"use client";

import { useRef } from "react";
import { useLiftScene } from "@/features/landing/hooks/useLiftScene";

export function LiftCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useLiftScene(canvasRef);
  return <canvas ref={canvasRef} className="lift-canvas" aria-hidden />;
}
