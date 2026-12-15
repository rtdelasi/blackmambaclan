"use client";

import { useEffect, useRef } from "react";

export interface SnakeBackgroundProps {
  opacity?: number;
  segmentCount?: number;
  speed?: number;
  followPointer?: boolean;
}

export function SnakeBackground({
  opacity = 0.08,
  segmentCount = 40,
  speed = 0.45,
  followPointer = true,
}: SnakeBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const observedRegionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const observedRegion = observedRegionRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !observedRegion || !context) return;

    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    let reducedMotion = motionPreference.matches;
    let visible = false;
    let pageVisible = document.visibilityState === "visible";
    let frameId = 0;
    let frameTimer = 0;
    let resizeTimer = 0;
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let pointerX: number | null = null;
    let pointerY: number | null = null;
    let easedPointerX = 0;
    let easedPointerY = 0;

    const rootStyle = getComputedStyle(document.documentElement);
    const silver = rootStyle.getPropertyValue("--silver").trim();
    const white = rootStyle.getPropertyValue("--white").trim();

    const clamp = (value: number, min: number, max: number) =>
      Math.min(max, Math.max(min, value));

    const draw = (time: number) => {
      if (!width || !height || !silver || !white) return;
      context.clearRect(0, 0, width, height);

      const phase = reducedMotion ? 0 : (time / 1000) * speed;
      const amplitude = Math.min(height * 0.12, 72);
      const centerX = width * (0.9 + Math.sin(phase * 0.18) * 0.025);
      const centerY = height * (0.5 + Math.sin(phase * 0.3) * 0.11);
      const pointerTargetX =
        followPointer && pointerX !== null
          ? clamp(pointerX - centerX, -width * 0.12, width * 0.12)
          : 0;
      const pointerTargetY =
        followPointer && pointerY !== null
          ? clamp(pointerY - centerY, -height * 0.1, height * 0.1)
          : 0;

      if (reducedMotion) {
        easedPointerX = 0;
        easedPointerY = 0;
      } else {
        easedPointerX += (pointerTargetX - easedPointerX) * 0.035;
        easedPointerY += (pointerTargetY - easedPointerY) * 0.035;
      }

      const headX = centerX + easedPointerX;
      const headY = centerY + easedPointerY;
      const count = Math.max(
        8,
        Math.round(clamp(segmentCount, 8, 80) * (width < 768 ? 0.5 : 1)),
      );
      const bodyLength = width * 0.82;
      const points = Array.from({ length: count }, (_, index) => {
        const progress = index / (count - 1);
        const tailFade = progress * progress;
        return {
          x: headX - bodyLength * progress,
          y:
            headY +
            Math.sin(phase * 1.1 + progress * Math.PI * 3.4) *
              amplitude *
              (0.2 + (1 - tailFade) * 0.8) +
            Math.sin(phase * 0.7 + progress * Math.PI * 6) * amplitude * 0.12,
        };
      });

      const edges = points.map((point, index) => {
        const previous = points[Math.max(0, index - 1)];
        const next = points[Math.min(points.length - 1, index + 1)];
        const tangentX = next.x - previous.x;
        const tangentY = next.y - previous.y;
        const tangentLength = Math.hypot(tangentX, tangentY) || 1;
        const progress = index / (points.length - 1);
        const radius = 2.2 * (1 - progress) ** 0.7 + 0.35;
        const normalX = -tangentY / tangentLength;
        const normalY = tangentX / tangentLength;
        return {
          left: {
            x: point.x + normalX * radius,
            y: point.y + normalY * radius,
          },
          right: {
            x: point.x - normalX * radius,
            y: point.y - normalY * radius,
          },
        };
      });

      context.beginPath();
      context.moveTo(edges[0].left.x, edges[0].left.y);
      for (const edge of edges.slice(1)) {
        context.lineTo(edge.left.x, edge.left.y);
      }
      for (let index = edges.length - 1; index >= 0; index -= 1) {
        const edge = edges[index];
        context.lineTo(edge.right.x, edge.right.y);
      }
      context.closePath();
      context.strokeStyle = silver;
      context.shadowColor = white;
      context.shadowBlur = 5;
      context.globalAlpha = clamp(opacity, 0, 0.25) * 0.72;
      context.fillStyle = silver;
      context.fill();
      context.shadowBlur = 0;

      context.globalAlpha = clamp(opacity, 0, 0.25) * 0.9;
      context.fillStyle = white;
      context.beginPath();
      context.arc(headX, headY, 2.2, 0, Math.PI * 2);
      context.fill();
      context.globalAlpha = 1;
      context.shadowBlur = 0;
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      draw(performance.now());
    };

    const animate = (time: number) => {
      frameId = 0;
      if (reducedMotion || !visible || !pageVisible) return;

      draw(time);
      frameTimer = window.setTimeout(() => {
        frameTimer = 0;
        if (!reducedMotion && visible && pageVisible) {
          frameId = requestAnimationFrame(animate);
        }
      }, 1000 / 24);
    };

    const startAnimation = () => {
      if (
        reducedMotion ||
        !visible ||
        !pageVisible ||
        frameId !== 0 ||
        frameTimer !== 0
      ) {
        return;
      }
      frameId = requestAnimationFrame(animate);
    };

    const stopAnimation = () => {
      if (frameId !== 0) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
      window.clearTimeout(frameTimer);
      frameTimer = 0;
    };

    const handleResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        startAnimation();
      }, 120);
    };

    const handleVisibilityChange = () => {
      pageVisible = document.visibilityState === "visible";
      if (pageVisible) startAnimation();
      else stopAnimation();
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      if (reducedMotion) {
        stopAnimation();
        draw(0);
      } else {
        startAnimation();
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
    };

    const handlePointerLeave = () => {
      pointerX = null;
      pointerY = null;
    };

    resize();
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible) startAnimation();
            else stopAnimation();
          });
    observer?.observe(observedRegion);
    if (!observer) visible = true;

    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    motionPreference.addEventListener("change", handleMotionChange);
    if (followPointer) {
      window.addEventListener("pointermove", handlePointerMove, {
        passive: true,
      });
      window.addEventListener("pointerleave", handlePointerLeave);
    }

    startAnimation();
    return () => {
      stopAnimation();
      window.clearTimeout(resizeTimer);
      observer?.disconnect();
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      motionPreference.removeEventListener("change", handleMotionChange);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [followPointer, opacity, segmentCount, speed]);

  return (
    <>
      <div
        ref={observedRegionRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-1/2 z-0 h-52 w-screen -translate-y-1/2 sm:h-60"
      />
    </>
  );
}
