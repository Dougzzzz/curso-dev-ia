"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

type ConfettiComponent = typeof import("react-confetti").default;
type ViewportSize = { width: number; height: number };

const SERVER_SIZE: ViewportSize = { width: 0, height: 0 };
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

let cachedSize: ViewportSize = SERVER_SIZE;

function subscribeToResize(onStoreChange: () => void) {
  window.addEventListener("resize", onStoreChange);
  return () => window.removeEventListener("resize", onStoreChange);
}

function getViewportSize(): ViewportSize {
  const width = window.innerWidth;
  const height = window.innerHeight;
  if (cachedSize.width !== width || cachedSize.height !== height) {
    cachedSize = { width, height };
  }
  return cachedSize;
}

function subscribeToReducedMotion(onStoreChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", onStoreChange);
  return () => query.removeEventListener("change", onStoreChange);
}

function getReducedMotion() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getServerReducedMotion() {
  return false;
}

export function ConfettiBurst() {
  const { width, height } = useSyncExternalStore(
    subscribeToResize,
    getViewportSize,
    () => SERVER_SIZE,
  );
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotion,
    getServerReducedMotion,
  );
  const [ConfettiCanvas, setConfettiCanvas] =
    useState<ConfettiComponent | null>(null);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) return;

    let cancelled = false;

    // Load react-confetti after the first paint so it stays off the critical path.
    const load = async () => {
      const { default: ReactConfetti } = await import("react-confetti");
      if (!cancelled) setConfettiCanvas(() => ReactConfetti);
    };

    const idleHandle =
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(() => void load(), { timeout: 2000 })
        : null;
    const timerHandle =
      idleHandle === null ? window.setTimeout(() => void load(), 1) : null;
    const fallbackTimer = window.setTimeout(() => {
      cancelled = true;
      setFinished(true);
    }, 10000);

    return () => {
      cancelled = true;
      if (
        idleHandle !== null &&
        typeof window.cancelIdleCallback === "function"
      ) {
        window.cancelIdleCallback(idleHandle);
      }
      if (timerHandle !== null) window.clearTimeout(timerHandle);
      window.clearTimeout(fallbackTimer);
    };
  }, [prefersReducedMotion]);

  if (finished || prefersReducedMotion || !ConfettiCanvas || width === 0) {
    return null;
  }

  return (
    <ConfettiCanvas
      className="pointer-events-none fixed inset-0 z-10"
      width={width}
      height={height}
      recycle={false}
      numberOfPieces={180}
      frameRate={30}
      gravity={0.15}
      tweenDuration={5000}
      onConfettiComplete={() => setFinished(true)}
      aria-hidden="true"
    />
  );
}
