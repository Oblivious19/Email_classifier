"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  animate,
  useReducedMotion,
} from "framer-motion";
import {
  BrainCircuit,
  PenLine,
  Pointer,
  MoonStar,
  SlidersHorizontal,
  Lock,
  Mail,
  Send,
  Check,
} from "lucide-react";
import Reveal from "./Reveal";

/* ---------------------------------------------------------------------------
   "An assistant that actually acts" — bento grid where every tile *shows*
   its feature working instead of describing it next to a static icon.
   --------------------------------------------------------------------------- */

/* ---- 1. AI triage: envelopes rain in and sort themselves into categories -- */

const SLOTS = [
  { label: "Urgent", color: "#f87171", x: -110 },
  { label: "Sales", color: "#818cf8", x: 0 },
  { label: "Personal", color: "#34d399", x: 110 },
];

function TriageDemo({ reduce }: { reduce: boolean }) {
  if (reduce) {
    return (
      <div className="flex h-32 items-end justify-center gap-3 pb-1">
        {SLOTS.map((s) => (
          <div
            key={s.label}
            className="flex items-center gap-1.5 rounded-lg border border-line bg-glass px-3 py-2 text-[11px] font-semibold text-muted"
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.color }} />
            {s.label}
            <Mail size={12} className="opacity-60" />
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="relative h-32 overflow-hidden">
      {/* Envelopes fall from the top and steer into their category slot */}
      {Array.from({ length: 6 }).map((_, i) => {
        const slot = SLOTS[i % 3];
        return (
          <motion.div
            key={i}
            className="absolute left-1/2 top-1 -ml-2"
            style={{ color: slot.color }}
            animate={{
              x: [0, slot.x * 0.3, slot.x],
              y: [0, 34, 66],
              opacity: [0, 1, 0],
              scale: [0.85, 1, 0.7],
            }}
            transition={{
              duration: 2.2,
              delay: i * 1.05,
              repeat: Infinity,
              repeatDelay: 4.1,
              ease: "easeInOut",
              times: [0, 0.5, 1],
            }}
          >
            <Mail size={16} />
          </motion.div>
        );
      })}
      {/* Category slots */}
      <div className="absolute inset-x-0 bottom-1 flex justify-center gap-3">
        {SLOTS.map((s) => (
          <div
            key={s.label}
            className="flex items-center gap-1.5 rounded-lg border border-line bg-glass px-3 py-2 text-[11px] font-semibold text-muted"
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.color }} />
            {s.label}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---- 2. Drafts: a reply types itself out on loop ------------------------- */

const DRAFT = "Hi Priya, reviewing now — I'll have it signed within the hour.";

function DraftsDemo({ reduce }: { reduce: boolean }) {
  const [n, setN] = useState(reduce ? DRAFT.length : 0);

  useEffect(() => {
    if (reduce) return;
    // Types forward, then holds at the end (the +22 overshoot) before looping.
    const int = setInterval(() => {
      setN((v) => (v >= DRAFT.length + 22 ? 0 : v + 1));
    }, 55);
    return () => clearInterval(int);
  }, [reduce]);

  return (
    <div className="flex h-32 items-center">
      <div className="w-full rounded-2xl rounded-tl-sm border border-line bg-glass px-3.5 py-3 text-[12.5px] leading-relaxed text-ink">
        <span className="mb-1 block text-[9.5px] font-bold uppercase tracking-wider text-wa">
          Draft ready
        </span>
        {DRAFT.slice(0, Math.min(n, DRAFT.length))}
        {!reduce && (
          <motion.span
            className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-0.5 bg-brand"
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 0.9, repeat: Infinity }}
          />
        )}
      </div>
    </div>
  );
}

/* ---- 3. Swipe-reply: a mini slider you can actually flick ----------------- */

function SwipeDemo() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [maxDrag, setMaxDrag] = useState(160);
  const [sent, setSent] = useState(false);
  const x = useMotionValue(0);
  const labelOpacity = useTransform(x, [0, maxDrag * 0.6], [1, 0]);

  useEffect(() => {
    const measure = () => {
      if (trackRef.current) setMaxDrag(trackRef.current.offsetWidth - 42);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  function onDragEnd() {
    if (x.get() > maxDrag * 0.8) {
      animate(x, maxDrag, { type: "spring", stiffness: 400, damping: 30 });
      setSent(true);
      setTimeout(() => {
        setSent(false);
        animate(x, 0, { type: "spring", stiffness: 260, damping: 24 });
      }, 1400);
    } else {
      animate(x, 0, { type: "spring", stiffness: 400, damping: 26 });
    }
  }

  return (
    <div className="flex h-32 items-center">
      <div
        ref={trackRef}
        className="relative h-11 w-full overflow-hidden rounded-full border border-line bg-glass"
      >
        {!sent && (
          <motion.div
            style={{ opacity: labelOpacity }}
            className="absolute inset-0 flex items-center justify-center text-[10px] font-bold tracking-[0.16em] text-muted"
          >
            SWIPE TO SEND
          </motion.div>
        )}
        <AnimatePresence>
          {sent && (
            <motion.div
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center gap-1 text-[11px] font-bold text-wa"
            >
              <Check size={13} strokeWidth={3} /> SENT
            </motion.div>
          )}
        </AnimatePresence>
        <motion.div
          drag={sent ? false : "x"}
          dragConstraints={{ left: 0, right: maxDrag }}
          dragElastic={0.02}
          dragMomentum={false}
          onDragEnd={onDragEnd}
          style={{ x }}
          whileTap={{ scale: 1.08 }}
          className={`absolute left-1 top-1 flex h-9 w-9 touch-none items-center justify-center rounded-full bg-wa text-[#05060f] shadow-[0_3px_12px_rgba(37,211,102,0.4)] ${
            sent ? "" : "cursor-grab active:cursor-grabbing"
          }`}
        >
          {sent ? <Check size={15} strokeWidth={3} /> : <Send size={14} />}
        </motion.div>
      </div>
    </div>
  );
}

/* ---- 4. Works while you sleep: twinkling night sky + activity ticker ------ */

const STARS = [
  { left: "8%", top: "18%", d: 0 },
  { left: "22%", top: "55%", d: 0.9 },
  { left: "38%", top: "22%", d: 1.7 },
  { left: "55%", top: "60%", d: 0.4 },
  { left: "70%", top: "15%", d: 1.2 },
  { left: "84%", top: "45%", d: 2.1 },
  { left: "93%", top: "70%", d: 0.6 },
];

function SleepDemo({ reduce }: { reduce: boolean }) {
  return (
    <div className="relative h-32 overflow-hidden rounded-2xl border border-line bg-[#070a1c]">
      {STARS.map((s, i) => (
        <motion.span
          key={i}
          className="absolute h-[3px] w-[3px] rounded-full bg-white"
          style={{ left: s.left, top: s.top }}
          animate={reduce ? { opacity: 0.7 } : { opacity: [0.15, 0.9, 0.15], scale: [1, 1.3, 1] }}
          transition={{ duration: 2.4, delay: s.d, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
      {/* Drifting z z z */}
      {!reduce &&
        [0, 1].map((i) => (
          <motion.span
            key={i}
            className="absolute right-[18%] top-[46%] text-[13px] font-bold text-indigo-300/70"
            animate={{ y: [-2, -26], x: [0, 10], opacity: [0, 1, 0], scale: [0.8, 1.15] }}
            transition={{ duration: 3, delay: i * 1.5, repeat: Infinity, ease: "easeOut" }}
          >
            z
          </motion.span>
        ))}
      <MoonStar size={22} className="absolute left-4 top-4 text-indigo-300" />
      <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 rounded-lg border border-white/8 bg-white/4 px-2.5 py-1.5 text-[10.5px] font-medium text-white/60">
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute h-full w-full animate-ping rounded-full bg-wa opacity-70" />
          <span className="relative h-1.5 w-1.5 rounded-full bg-wa" />
        </span>
        3:04 AM — 12 emails triaged, 2 drafts ready
      </div>
    </div>
  );
}

/* ---- 5. Private by design: lock with a pulsing shield ring ---------------- */

function PrivateDemo({ reduce }: { reduce: boolean }) {
  return (
    <div className="relative flex h-32 items-center justify-center">
      {!reduce &&
        [0, 1].map((i) => (
          <motion.span
            key={i}
            className="absolute h-16 w-16 rounded-full border border-brand/50"
            animate={{ scale: [1, 1.9], opacity: [0.5, 0] }}
            transition={{ duration: 2.6, delay: i * 1.3, repeat: Infinity, ease: "easeOut" }}
          />
        ))}
      <motion.div
        animate={reduce ? undefined : { rotate: [0, 0, -7, 7, 0, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        className="glow-brand flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-brand2 text-white"
      >
        <Lock size={24} />
      </motion.div>
    </div>
  );
}

/* ---- 6. Your rules: real toggles you can flip ----------------------------- */

function RuleToggle({ label, initial }: { label: string; initial: boolean }) {
  const [on, setOn] = useState(initial);
  return (
    <button
      onClick={() => setOn(!on)}
      aria-pressed={on}
      className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-glass px-3.5 py-2.5 transition-colors hover:border-brand/40"
    >
      <span
        className={`relative h-5 w-9 shrink-0 rounded-full p-0.5 transition-colors duration-300 ${
          on ? "bg-gradient-to-r from-brand to-brand2" : "bg-line"
        }`}
      >
        <motion.span
          className="block h-4 w-4 rounded-full bg-white shadow"
          animate={{ x: on ? 16 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 28 }}
        />
      </span>
      <span className={`text-[13px] font-semibold ${on ? "text-ink" : "text-muted"}`}>
        {label}
      </span>
    </button>
  );
}

function RulesDemo() {
  return (
    <div className="flex h-32 flex-wrap content-center gap-2.5">
      <RuleToggle label="⚡ Urgent" initial />
      <RuleToggle label="💼 Sales" initial />
      <RuleToggle label="📅 Meetings" initial={false} />
      <RuleToggle label="📰 Newsletters" initial={false} />
    </div>
  );
}

/* ---- Bento shell ----------------------------------------------------------- */

function BentoCard({
  icon: Icon,
  title,
  desc,
  demo,
  className = "",
  delay = 0,
}: {
  icon: React.ElementType;
  title: string;
  desc: string;
  demo: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <Reveal delay={delay} className={className}>
      <motion.div
        whileHover={reduce ? undefined : { y: -5 }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        className="group flex h-full flex-col rounded-3xl border border-line bg-card p-6 transition-colors hover:border-brand/40"
      >
        {demo}
        <div className="mt-4 flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-glass text-brand">
            <Icon size={15} />
          </span>
          <h3 className="text-[16px] font-bold tracking-tight text-ink">{title}</h3>
        </div>
        <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{desc}</p>
      </motion.div>
    </Reveal>
  );
}

export default function Features() {
  const reduce = useReducedMotion() ?? false;

  return (
    <section id="features" className="bg-bg2/50 py-24 md:py-28">
      <div className="mx-auto max-w-[1150px] px-5 md:px-6">
        <Reveal className="mb-3 text-center text-[13px] font-bold uppercase tracking-[0.12em] text-brand">
          Why Relay
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="mb-4 text-center text-[32px] font-extrabold leading-tight tracking-tight text-ink md:text-[44px]">
            An assistant that actually acts
          </h2>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="mx-auto mb-16 max-w-[600px] text-center text-lg text-muted">
            Not another notification app. Watch it work — every tile below is Relay doing
            its job.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <BentoCard
            icon={BrainCircuit}
            title="AI triage"
            desc="Every email sorted into the categories you choose, the moment it lands."
            demo={<TriageDemo reduce={reduce} />}
            className="sm:col-span-2"
          />
          <BentoCard
            icon={PenLine}
            title="Drafts written for you"
            desc="A tailored, ready-to-send reply arrives with every alert."
            demo={<DraftsDemo reduce={reduce} />}
            delay={0.1}
          />
          <BentoCard
            icon={Pointer}
            title="Swipe-reply to send"
            desc="Swipe the draft like any WhatsApp message and the actual email goes out."
            demo={<SwipeDemo />}
            delay={0.05}
          />
          <BentoCard
            icon={MoonStar}
            title="Works while you sleep"
            desc="Runs in the cloud around the clock — even when your devices are off."
            demo={<SleepDemo reduce={reduce} />}
            delay={0.15}
          />
          <BentoCard
            icon={Lock}
            title="Private by design"
            desc="Bank-grade secure connections. Nothing sent without your OK."
            demo={<PrivateDemo reduce={reduce} />}
            delay={0.25}
          />
          <BentoCard
            icon={SlidersHorizontal}
            title="Your rules"
            desc="Flip categories on and off anytime — go ahead, try the switches."
            demo={<RulesDemo />}
            className="sm:col-span-2 lg:col-span-3"
            delay={0.1}
          />
        </div>
      </div>
    </section>
  );
}
