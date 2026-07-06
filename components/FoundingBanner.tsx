"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion, animate } from "framer-motion";
import { Gift } from "lucide-react";

const TOTAL_SPOTS = 50;
const SPOTS_TAKEN = 37;

/** Counts up from 0 to `to` when scrolled into view. */
function Counter({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [value, setValue] = useState(reduce ? to : 0);

  useEffect(() => {
    if (!inView || reduce) return;
    const controls = animate(0, to, {
      duration: 1.4,
      ease: "easeOut",
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, to, reduce]);

  return (
    <span ref={ref} className="tabular-nums">
      {value}
    </span>
  );
}

export default function FoundingBanner() {
  return (
    <div className="border-y border-line bg-bg2/60">
      <div className="mx-auto flex max-w-[1150px] flex-wrap items-center justify-center gap-x-3 gap-y-2 px-5 py-3.5 text-center text-sm font-semibold text-ink md:px-6">
        {/* Pulsing urgency badge */}
        <motion.span
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-brand to-brand2 px-3 py-1 text-[12px] font-bold text-white glow-brand"
        >
          <Gift size={12} />
          <Counter to={SPOTS_TAKEN} />/{TOTAL_SPOTS} claimed
        </motion.span>
        <span>
          First {TOTAL_SPOTS} signups get{" "}
          <span className="text-gradient font-bold">Pro free for 3 months</span>.
        </span>
        <a
          href="#waitlist"
          className="font-bold text-brand underline decoration-brand/40 underline-offset-4 transition-colors hover:decoration-brand"
        >
          Claim your spot
        </a>
      </div>
    </div>
  );
}
