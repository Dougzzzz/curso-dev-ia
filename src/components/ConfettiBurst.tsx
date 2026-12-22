"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import ReactConfetti from "react-confetti";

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
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setFinished(true), 10000);
    return () => window.clearTimeout(timer);
  }, []);

  const prefersReducedMotion =
    width > 0 &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (finished || width === 0 || height === 0 || prefersReducedMotion) {
    return null;
  }

  return (
    <ReactConfetti
      className="pointer-events-none fixed inset-0 z-10"
      width={width}
      height={height}
      recycle={false}
      numberOfPieces={250}
      gravity={0.15}
      tweenDuration={5000}
      onConfettiComplete={() => setFinished(true)}
      aria-hidden="true"
    />
  );
}
