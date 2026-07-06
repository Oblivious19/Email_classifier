"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Moon, Sun } from "lucide-react";

/** Light/dark switch. Persists to localStorage; dark is the default theme. */
export default function ThemeToggle() {
  const [light, setLight] = useState<boolean | null>(null);

  useEffect(() => {
    setLight(document.documentElement.classList.contains("light"));
  }, []);

  function toggle() {
    const next = !light;
    setLight(next);
    document.documentElement.classList.toggle("light", next);
    try {
      localStorage.setItem("relay-theme", next ? "light" : "dark");
    } catch {}
  }

  return (
    <motion.button
      onClick={toggle}
      aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
      whileTap={{ scale: 0.9 }}
      className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-line bg-glass text-muted transition-colors hover:text-ink"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={light ? "sun" : "moon"}
          initial={{ rotate: -60, opacity: 0, scale: 0.6 }}
          animate={{ rotate: 0, opacity: 1, scale: 1 }}
          exit={{ rotate: 60, opacity: 0, scale: 0.6 }}
          transition={{ duration: 0.2 }}
        >
          {light ? <Sun size={17} /> : <Moon size={17} />}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
