"use client";

import { animate } from "motion/react";
import { useEffect, useRef } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const controls = animate(0, value, {
      duration: 0.9,
      ease: EASE,
      onUpdate: (latest) => {
        node.textContent = String(Math.round(latest));
      },
      onComplete: () => {
        node.textContent = String(value);
      },
    });
    return () => controls.stop();
  }, [value]);

  // Server HTML and reduced-motion users get the final number immediately.
  return (
    <span ref={ref} className="tabular-nums">
      {value}
    </span>
  );
}
