"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { BellRing, BellOff, Zap } from "lucide-react";
import Reveal from "./Reveal";

/* ---------------------------------------------------------------------------
   "Choose exactly what pings you" — a full-bleed control room. Chips on the
   left; a live WhatsApp notification preview on the right that reacts to
   every toggle, plus a running signal-vs-noise stat.
   --------------------------------------------------------------------------- */

const CATEGORIES = [
  { ic: "⚡", name: "Urgent", on: true, ping: "Priya · contract needs sign-off today" },
  { ic: "💼", name: "Sales", on: true, ping: "New lead replied — draft ready to send" },
  { ic: "🛠️", name: "Support", on: false, ping: "Ticket #91 escalated by Acme" },
  { ic: "👋", name: "Personal", on: true, ping: "Mom: “Call me tonight?”" },
  { ic: "🧾", name: "Finance", on: false, ping: "Invoice #482 due tomorrow" },
  { ic: "📅", name: "Meetings", on: true, ping: "Standup moved to 10:30 — accept?" },
  { ic: "🧑‍💼", name: "Recruiting", on: false, ping: "Candidate accepted your offer 🎉" },
  { ic: "📜", name: "Legal", on: false, ping: "NDA redlines are back from counsel" },
  { ic: "✈️", name: "Travel", on: false, ping: "Flight BLR→DEL delayed 40 min" },
  { ic: "📦", name: "Orders", on: false, ping: "Your package is out for delivery" },
  { ic: "📰", name: "Newsletters", on: false, ping: "TLDR: 5 stories worth a skim" },
];

const EMAILS_PER_DAY = 87;

function Chip({
  ic,
  name,
  on,
  onToggle,
}: {
  ic: string;
  name: string;
  on: boolean;
  onToggle: () => void;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      onClick={onToggle}
      aria-pressed={on}
      whileTap={reduce ? undefined : { scale: 0.9 }}
      // Low damping makes the spring overshoot past 1 — a satisfying pop on toggle.
      animate={reduce ? undefined : on ? { scale: [0.85, 1] } : { scale: 1 }}
      transition={{ type: "spring", stiffness: 550, damping: 12 }}
      className={`flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2.5 text-[14px] font-semibold transition-colors duration-300 ${
        on
          ? "border-brand/60 bg-gradient-to-br from-brand/25 to-brand2/25 text-white shadow-[0_0_20px_rgba(99,102,241,0.4),inset_0_1px_0_rgba(255,255,255,0.1)]"
          : "border-white/10 bg-white/4 text-white/45 hover:bg-white/8 hover:text-white/70"
      }`}
    >
      <span className={on ? "" : "grayscale opacity-60"}>{ic}</span>
      {name}
      <span
        className={`h-1.5 w-1.5 rounded-full transition-colors ${
          on ? "bg-wa shadow-[0_0_8px_rgba(37,211,102,0.8)]" : "bg-white/20"
        }`}
      />
    </motion.button>
  );
}

function PingRow({ cat }: { cat: (typeof CATEGORIES)[0] }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 56, scale: 0.92 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 56, scale: 0.92 }}
      transition={{ type: "spring", stiffness: 380, damping: 28 }}
      className="flex items-start gap-2.5 rounded-2xl border border-white/8 bg-[#1f2c33] px-3 py-2.5 shadow-md"
    >
      <div className="glow-brand mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand2 text-white">
        <Zap size={12} fill="currentColor" />
      </div>
      <div className="min-w-0">
        <div className="text-[11.5px] font-bold text-[#e9edef]">
          Relay <span className="font-medium text-white/40">· {cat.name}</span>
        </div>
        <div className="truncate text-[11.5px] text-white/60">
          {cat.ic} {cat.ping}
        </div>
      </div>
      <span className="ml-auto shrink-0 text-[9.5px] font-medium text-wa">now</span>
    </motion.div>
  );
}

/** WhatsApp lock-screen preview that reacts to the toggles in real time. */
function PhonePreview({ enabled }: { enabled: Set<string> }) {
  const active = CATEGORIES.filter((c) => enabled.has(c.name));
  const shown = active.slice(0, 5);
  const pings = active.length;
  const muted = EMAILS_PER_DAY - pings * 3;

  return (
    <div className="rounded-[28px] border border-white/12 bg-[#0b141a]/90 p-4 shadow-[0_40px_80px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl">
      <div className="mb-3 flex items-center justify-between px-1">
        <span className="text-[11px] font-bold uppercase tracking-wider text-white/45">
          Your WhatsApp today
        </span>
        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-wa">
          <BellRing size={11} />
          <motion.span
            key={pings}
            initial={{ scale: 1.5, color: "#25d366" }}
            animate={{ scale: 1 }}
            className="tabular-nums"
          >
            {pings}
          </motion.span>
          ping{pings === 1 ? "" : "s"}
        </span>
      </div>

      <div className="flex min-h-[268px] flex-col gap-2">
        <AnimatePresence mode="popLayout">
          {shown.map((c) => (
            <PingRow key={c.name} cat={c} />
          ))}
          {active.length > 5 && (
            <motion.div
              layout
              key="more"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center text-[11px] font-medium text-white/35"
            >
              +{active.length - 5} more
            </motion.div>
          )}
          {active.length === 0 && (
            <motion.div
              key="silent"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-1 flex-col items-center justify-center gap-2 text-white/35"
            >
              <BellOff size={22} />
              <span className="text-[12px] font-medium">Blissful silence. Flip one on →</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-3 flex items-center gap-2 rounded-xl border border-white/8 bg-white/4 px-3 py-2 text-[11px] font-medium text-white/50">
        <BellOff size={12} className="shrink-0 text-white/35" />
        <span>
          {Math.max(muted, 0)} other emails handled silently — read, sorted, drafted.
        </span>
      </div>
    </div>
  );
}

export default function Categories() {
  const reduce = useReducedMotion();
  const [enabled, setEnabled] = useState<Set<string>>(
    () => new Set(CATEGORIES.filter((c) => c.on).map((c) => c.name)),
  );

  function toggle(name: string) {
    setEnabled((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  }

  const pings = enabled.size;

  return (
    /* Full-bleed dark band — a deliberate scene change from the card sections */
    <section id="categories" className="relative overflow-hidden border-y border-white/10 bg-[#07091a] py-24 md:py-28">
      {/* Drifting aurora blobs */}
      <motion.div
        aria-hidden
        className="absolute -left-40 -top-40 h-[560px] w-[560px] rounded-full bg-brand/20 blur-3xl"
        animate={reduce ? undefined : { x: [0, 90, 0], y: [0, 50, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden
        className="absolute -bottom-48 -right-32 h-[520px] w-[520px] rounded-full bg-brand2/20 blur-3xl"
        animate={reduce ? undefined : { x: [0, -80, 0], y: [0, -40, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative mx-auto grid max-w-[1150px] items-center gap-12 px-5 md:grid-cols-[1.15fr_0.85fr] md:gap-14 md:px-6">
        <div>
          <Reveal className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-[0.12em] text-brand2">
            <BellRing size={13} /> Built for everyone
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="text-[32px] font-extrabold leading-tight tracking-tight text-white md:text-[44px]">
              Choose exactly what pings you
            </h2>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mt-3 max-w-[480px] text-[16px] text-white/55">
              Flip a category and watch the phone react. Relay only interrupts you for
              what&apos;s on — everything else is handled quietly.
            </p>
          </Reveal>

          <Reveal delay={0.22}>
            <div className="mt-8 flex flex-wrap gap-2.5">
              {CATEGORIES.map((c) => (
                <Chip
                  key={c.name}
                  ic={c.ic}
                  name={c.name}
                  on={enabled.has(c.name)}
                  onToggle={() => toggle(c.name)}
                />
              ))}
            </div>
          </Reveal>

          {/* Signal vs noise stat, updates live with the toggles */}
          <Reveal delay={0.3}>
            <div className="mt-8 flex items-baseline gap-2.5 text-white/45">
              <span className="text-[15px] font-medium line-through decoration-red-400/60">
                {EMAILS_PER_DAY} emails a day
              </span>
              <span className="text-[15px]">→</span>
              <motion.span
                key={pings}
                initial={reduce ? false : { scale: 1.35 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 400, damping: 15 }}
                className="text-gradient text-[22px] font-black tabular-nums"
              >
                {pings}
              </motion.span>
              <span className="text-[15px] font-semibold text-white">
                ping{pings === 1 ? "" : "s"} that matter
              </span>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.2} y={40}>
          <PhonePreview enabled={enabled} />
        </Reveal>
      </div>
    </section>
  );
}
