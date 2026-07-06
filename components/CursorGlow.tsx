"use client";

import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useMotionTemplate,
  useReducedMotion,
} from "framer-motion";
import type { ReactNode } from "react";

/**
 * Wraps a section and paints a soft radial gradient that trails the cursor.
 * Pointer tracking is spring-smoothed; disabled for reduced-motion users
 * (they get a static centered glow instead).
 */
export default function CursorGlow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const mx = useMotionValue(50);
  const my = useMotionValue(30);
  const x = useSpring(mx, { stiffness: 120, damping: 25 });
  const y = useSpring(my, { stiffness: 120, damping: 25 });

  const background = useMotionTemplate`radial-gradient(560px circle at ${x}% ${y}%, var(--glow), transparent 70%)`;

  function onMove(e: React.PointerEvent) {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 100);
    my.set(((e.clientY - r.top) / r.height) * 100);
  }

  return (
    <div ref={ref} onPointerMove={onMove} className={`relative ${className ?? ""}`}>
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}
