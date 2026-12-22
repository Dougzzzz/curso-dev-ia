"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

type ConfettiComponent = typeof import("react-confetti").default;

function subscribeToResize(onStoreChange: () => void) {
  window.addEventListener("resize", onStoreChange);
  return () => window.removeEventListener("resize", onStoreChange);
}

function getWindowWidth() {
  return window.innerWidth;
}

function getWindowHeight() {
  return window.innerHeight;
}

function getServerSize() {
  return 0;
}

export function ConfettiBurst() {
  const width = useSyncExternalStore(
    subscribeToResize,
    getWindowWidth,
    getServerSize,
  );
  const height = useSyncExternalStore(
    subscribeToResize,
    getWindowHeight,
    getServerSize,
  );
  const [ConfettiCanvas, setConfettiCanvas] =
    useState<ConfettiComponent | null>(null);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let cancelled = false;

    // Load react-confetti after the first paint so it stays off the critical path.
    const load = async () => {
      const { default: ReactConfetti } = await import("react-confetti");
      if (!cancelled) setConfettiCanvas(() => ReactConfetti);
    };

    const idleHandle =
      "requestIdleCallback" in window
        ? window.requestIdleCallback(() => void load())
        : null;
    const timerHandle = idleHandle === null ? window.setTimeout(() => void load(), 0) : null;
    const fallbackTimer = window.setTimeout(() => setFinished(true), 10000);

    return () => {
      cancelled = true;
      if (idleHandle !== null) window.cancelIdleCallback(idleHandle);
      if (timerHandle !== null) window.clearTimeout(timerHandle);
      window.clearTimeout(fallbackTimer);
    };
  }, []);

  if (
    finished ||
    !ConfettiCanvas ||
    width === 0 ||
    height === 0 ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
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
