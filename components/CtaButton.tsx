"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

type Ripple = { id: number; x: number; y: number };

/**
 * Shared CTA — flat editorial style with a pressed-print offset shadow.
 * Keeps the press squish and click ripple; hover nudges the button onto
 * its shadow instead of lifting with a glow.
 * Renders an <a> when `href` is given, otherwise a <button>.
 */
export default function CtaButton({
  children,
  href,
  variant = "primary",
  className = "",
  type,
  disabled,
}: {
  children: ReactNode;
  href?: string;
  variant?: "primary" | "ghost";
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const idRef = useRef(0);
  const reduce = useReducedMotion();

  function spawnRipple(e: React.PointerEvent<HTMLElement>) {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    const id = ++idRef.current;
    setRipples((rs) => [...rs, { id, x: e.clientX - r.left, y: e.clientY - r.top }]);
    setTimeout(() => setRipples((rs) => rs.filter((rp) => rp.id !== id)), 650);
  }

  const base =
    "relative inline-flex cursor-pointer appearance-none items-center justify-center gap-2 overflow-hidden rounded-lg px-6 py-3 text-[15px] font-semibold transition-all duration-150 select-none disabled:cursor-not-allowed disabled:opacity-60";
  const look =
    variant === "primary"
      ? "border border-ink bg-accent text-white shadow-press hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
      : "border border-line-strong bg-card text-ink hover:border-ink";

  const inner = (
    <>
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            className="pointer-events-none absolute rounded-full bg-white/25"
            style={{ left: r.x, top: r.y, x: "-50%", y: "-50%" }}
            initial={{ width: 0, height: 0, opacity: 0.6 }}
            animate={{ width: 320, height: 320, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        ))}
      </AnimatePresence>
    </>
  );

  const motionProps = {
    whileTap: reduce ? undefined : { scale: 0.97 },
    transition: { type: "spring" as const, stiffness: 400, damping: 22 },
    onPointerDown: spawnRipple,
    className: `${base} ${look} ${className}`,
  };

  if (href) {
    return (
      <motion.a href={href} {...motionProps}>
        {inner}
      </motion.a>
    );
  }
  return (
    <motion.button type={type ?? "button"} disabled={disabled} {...motionProps}>
      {inner}
    </motion.button>
  );
}
