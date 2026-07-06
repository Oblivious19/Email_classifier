"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowUp } from "lucide-react";

/** Floating back-to-top arrow, visible once the user scrolls past the hero. */
export default function BackToTop() {
  const reduce = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          key="back-to-top"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.8 }}
          animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.8 }}
          transition={{ type: "spring", stiffness: 320, damping: 24 }}
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.9 }}
          onClick={() =>
            window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })
          }
          aria-label="Back to top"
          className="glow-brand fixed bottom-6 right-6 z-50 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-gradient-to-br from-brand to-brand2 text-white shadow-[0_10px_30px_rgba(0,0,0,0.35)] backdrop-blur-md md:bottom-8 md:right-8"
        >
          <ArrowUp size={19} strokeWidth={2.5} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
