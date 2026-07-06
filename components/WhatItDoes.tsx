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
import { Check, Mail, Send } from "lucide-react";
import Reveal from "./Reveal";

/* ---------------------------------------------------------------------------
   "What Relay actually does" — how-it-works and features merged into three
   editorial rows. Each row pairs plain-spoken copy with a demo of the thing
   actually happening, alternating sides down the page.
   --------------------------------------------------------------------------- */

/* ---- 1. Triage: envelopes rain in and sort themselves into categories ----- */

const SLOTS = [
  { label: "Urgent", color: "#b91c1c", x: -110 },
  { label: "Sales", color: "#166e4c", x: 0 },
  { label: "Personal", color: "#b45309", x: 110 },
];

function TriageDemo({ reduce }: { reduce: boolean }) {
  return (
    <div className="relative h-44 overflow-hidden">
      {!reduce &&
        Array.from({ length: 6 }).map((_, i) => {
          const slot = SLOTS[i % 3];
          return (
            <motion.div
              key={i}
              className="absolute left-1/2 top-3 -ml-2"
              style={{ color: slot.color }}
              animate={{
                x: [0, slot.x * 0.3, slot.x],
                y: [0, 48, 92],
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
              <Mail size={18} />
            </motion.div>
          );
        })}
      <div className="absolute inset-x-0 bottom-2 flex justify-center gap-3">
        {SLOTS.map((s) => (
          <div
            key={s.label}
            className="flex items-center gap-1.5 rounded-md border border-line-strong bg-card px-3 py-2 text-[12px] font-semibold text-ink"
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.color }} />
            {s.label}
            {reduce && <Mail size={12} className="opacity-50" />}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---- 2. Drafts: a reply types itself out on loop --------------------------- */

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
    <div className="flex h-44 items-center">
      <div className="w-full rounded-lg border border-line-strong bg-card px-4 py-3.5 text-[14px] leading-relaxed text-ink shadow-press-sm">
        <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-accent">
          Draft ready
        </span>
        {DRAFT.slice(0, Math.min(n, DRAFT.length))}
        {!reduce && (
          <motion.span
            className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 bg-accent"
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 0.9, repeat: Infinity }}
          />
        )}
      </div>
    </div>
  );
}

/* ---- 3. Swipe-reply: a slider you can actually flick ------------------------ */

function SwipeDemo() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [maxDrag, setMaxDrag] = useState(160);
  const [sent, setSent] = useState(false);
  const x = useMotionValue(0);
  const labelOpacity = useTransform(x, [0, maxDrag * 0.6], [1, 0]);

  useEffect(() => {
    const measure = () => {
      if (trackRef.current) setMaxDrag(trackRef.current.offsetWidth - 46);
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
    <div className="flex h-44 flex-col items-center justify-center gap-3">
      <div
        ref={trackRef}
        className="relative h-12 w-full overflow-hidden rounded-full border border-line-strong bg-card"
      >
        {!sent && (
          <motion.div
            style={{ opacity: labelOpacity }}
            className="absolute inset-0 flex items-center justify-center text-[10.5px] font-bold tracking-[0.16em] text-muted"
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
              className="absolute inset-0 flex items-center justify-center gap-1 text-[11.5px] font-bold text-accent"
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
          className={`absolute left-1 top-1 flex h-10 w-10 touch-none items-center justify-center rounded-full border border-ink bg-accent text-white ${
            sent ? "" : "cursor-grab active:cursor-grabbing"
          }`}
        >
          {sent ? <Check size={15} strokeWidth={3} /> : <Send size={14} />}
        </motion.div>
      </div>
      <p className="text-[12px] italic text-muted">Go on — drag it.</p>
    </div>
  );
}

/* ---- Editorial rows --------------------------------------------------------- */

const rows = [
  {
    n: "01",
    title: "It reads your inbox so you don't",
    body: "Connect Gmail once — Google's own secure login, Relay never sees your password. From then on every email that lands gets read and sorted into the categories you chose. The noise is labeled and filed; only the emails you said matter go any further.",
    demo: (reduce: boolean) => <TriageDemo reduce={reduce} />,
  },
  {
    n: "02",
    title: "It writes the reply before you've seen the email",
    body: "For every email that matters, Relay drafts a response in your tone — concrete, polite, ready to go. The draft is saved in Gmail and sent to you on WhatsApp alongside the alert. Nothing is emailed until you approve it.",
    demo: (reduce: boolean) => <DraftsDemo reduce={reduce} />,
  },
  {
    n: "03",
    title: "You answer from WhatsApp, in one swipe",
    body: "Swipe-reply the alert with SEND and the draft goes out as a real email, from your address. Type your own words instead and those are sent verbatim. Either way you never opened your inbox — and it works around the clock, even with your laptop shut.",
    demo: () => <SwipeDemo />,
  },
];

const footnotes = [
  {
    title: "Drafts, not auto-sends",
    body: "Relay never emails anyone on its own. Every reply waits for your explicit OK on WhatsApp.",
  },
  {
    title: "Private by design",
    body: "OAuth-scoped Gmail access, encrypted connections, and you can disconnect in one click.",
  },
  {
    title: "Your rules, changeable anytime",
    body: "Categories are toggles, not code. Flip one off and Relay goes quiet on it immediately.",
  },
  {
    title: "Runs while you sleep",
    body: "It's cloud-side. 3 AM email from a client abroad? Sorted, drafted, and waiting by morning.",
  },
];

export default function WhatItDoes() {
  const reduce = useReducedMotion() ?? false;

  return (
    <section id="how" className="border-b border-line py-20 md:py-28">
      <div className="mx-auto max-w-[1150px] px-5 md:px-6">
        <Reveal>
          <p className="mb-3 text-[13px] font-bold uppercase tracking-[0.14em] text-accent">
            How it works
          </p>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="mb-16 max-w-[620px] font-display text-[34px] font-black leading-[1.1] tracking-tight text-ink md:mb-24 md:text-[48px]">
            What Relay actually does, in the order it does it.
          </h2>
        </Reveal>

        <div className="flex flex-col gap-16 md:gap-24">
          {rows.map((row, i) => (
            <Reveal key={row.n}>
              <div
                className={`grid items-center gap-8 md:grid-cols-2 md:gap-16 ${
                  i % 2 === 1 ? "md:[&>*:first-child]:order-2" : ""
                }`}
              >
                <div>
                  <div className="mb-4 flex items-baseline gap-4">
                    <span className="font-display text-[44px] font-black leading-none text-line-strong md:text-[56px]">
                      {row.n}
                    </span>
                    <div className="h-px flex-1 bg-line" />
                  </div>
                  <h3 className="mb-3 font-display text-[24px] font-bold leading-snug tracking-tight text-ink md:text-[28px]">
                    {row.title}
                  </h3>
                  <p className="max-w-[460px] text-[15.5px] leading-relaxed text-muted">
                    {row.body}
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-bg p-6 md:p-8">
                  {row.demo(reduce)}
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* The fine print that isn't fine print */}
        <Reveal>
          <div className="mt-20 grid gap-x-16 gap-y-8 border-t border-line pt-10 md:mt-28 md:grid-cols-2">
            {footnotes.map((f) => (
              <div key={f.title} className="flex gap-4">
                <Check size={18} strokeWidth={3} className="mt-0.5 shrink-0 text-accent" />
                <p className="text-[14.5px] leading-relaxed text-muted">
                  <span className="font-semibold text-ink">{f.title}.</span> {f.body}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
