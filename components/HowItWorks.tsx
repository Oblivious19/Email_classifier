"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Inbox, SlidersHorizontal, MessageSquareReply } from "lucide-react";
import Reveal from "./Reveal";

const steps = [
  {
    n: "01",
    icon: Inbox,
    title: "Connect your inbox",
    desc: "One secure Google login. Relay never sees your password and only reads what it needs.",
  },
  {
    n: "02",
    icon: SlidersHorizontal,
    title: "Pick what matters",
    desc: "Flip on the categories you care about — urgent, sales, personal, and more. Ignore the noise.",
  },
  {
    n: "03",
    icon: MessageSquareReply,
    title: "Reply from WhatsApp",
    desc: "Get a ping with a ready draft. Swipe-reply SEND, or type your own. It's emailed for you.",
  },
];

/* Winding road through the three milestones (viewBox 1100 × 460).
   Node coordinates: (176,170) · (550,290) · (924,170). */
const ROAD =
  "M -30 230 C 80 230 60 170 176 170 C 300 170 420 290 550 290 C 680 290 800 170 924 170 C 1020 170 1040 230 1130 230";

// Milestone positions as % of the container (must match ROAD coordinates).
const NODES = [
  { left: "16%", top: 170 },
  { left: "50%", top: 290 },
  { left: "84%", top: 170 },
];

function StepCard({ step, className }: { step: (typeof steps)[0]; className?: string }) {
  return (
    <div
      className={`rounded-3xl border border-line bg-card p-6 shadow-[0_8px_30px_rgba(0,0,0,0.25)] transition-shadow hover:shadow-[0_20px_50px_rgba(99,102,241,0.15)] ${className ?? ""}`}
    >
      <div className="mb-3.5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-glass text-brand">
          <step.icon size={18} />
        </div>
        <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
          Stop {step.n}
        </span>
      </div>
      <h3 className="mb-2 text-lg font-bold tracking-tight text-ink">{step.title}</h3>
      <p className="text-[14px] leading-relaxed text-muted">{step.desc}</p>
    </div>
  );
}

function MilestoneBadge({ n }: { n: string }) {
  return (
    <div className="glow-brand relative flex h-12 w-12 items-center justify-center rounded-full border-4 border-bg bg-gradient-to-br from-brand to-brand2 text-[15px] font-black text-white">
      {n}
    </div>
  );
}

/** Desktop: zig-zag road with milestones, marching lane markings, and a
    traveling envelope. Card entrances are sequenced with the road drawing. */
function RoadmapDesktop({ inView, reduce }: { inView: boolean; reduce: boolean }) {
  return (
    <div className="relative hidden h-[460px] md:block">
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1100 460"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden
      >
        {/* Road bed — draws itself left to right */}
        <motion.path
          d={ROAD}
          stroke="rgba(99,102,241,0.16)"
          strokeWidth={26}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: reduce ? 1 : 0 }}
          animate={inView ? { pathLength: 1 } : {}}
          transition={{ duration: 1.6, ease: "easeInOut" }}
        />
        {/* Center lane markings — fade in after the road, then march forward */}
        <motion.path
          d={ROAD}
          stroke="var(--muted)"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeDasharray="10 14"
          vectorEffect="non-scaling-stroke"
          initial={{ opacity: 0 }}
          animate={
            inView
              ? reduce
                ? { opacity: 0.8 }
                : { opacity: 0.8, strokeDashoffset: [0, -48] }
              : {}
          }
          transition={{
            opacity: { delay: 1.2, duration: 0.5 },
            strokeDashoffset: { delay: 1.2, duration: 1.6, repeat: Infinity, ease: "linear" },
          }}
        />
        {/* Envelope commuting along the route */}
        {inView && !reduce && (
          <g>
            <text fontSize="22" x="-11" y="8">
              ✉️
              <animateMotion dur="7s" repeatCount="indefinite" path={ROAD} begin="1.8s" />
            </text>
          </g>
        )}
      </svg>

      {/* Milestone badges pinned to the road */}
      {NODES.map((node, i) => (
        <motion.div
          key={steps[i].n}
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: node.left, top: node.top }}
          initial={reduce ? false : { scale: 0, opacity: 0 }}
          animate={inView ? { scale: 1, opacity: 1 } : {}}
          transition={{ type: "spring", stiffness: 400, damping: 16, delay: 0.35 + i * 0.5 }}
        >
          <MilestoneBadge n={steps[i].n} />
        </motion.div>
      ))}

      {/* Finish flag past the last stop */}
      <motion.div
        className="absolute text-2xl"
        style={{ left: "95.5%", top: 196 }}
        initial={reduce ? false : { scale: 0, rotate: -30, opacity: 0 }}
        animate={inView ? { scale: 1, rotate: 0, opacity: 1 } : {}}
        transition={{ type: "spring", stiffness: 300, damping: 12, delay: 1.9 }}
        aria-hidden
      >
        🏁
      </motion.div>

      {/* Cards zig-zag above and below the road */}
      {steps.map((s, i) => {
        const positions = [
          "left-[2.5%] top-[218px]",
          "left-[36%] top-[42px]",
          "left-[69.5%] top-[218px]",
        ];
        return (
          <motion.div
            key={s.n}
            className={`absolute w-[28%] ${positions[i]}`}
            initial={reduce ? false : { opacity: 0, y: i === 1 ? -28 : 28 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.55, delay: 0.5 + i * 0.5, ease: [0.21, 0.65, 0.32, 1] }}
            whileHover={reduce ? undefined : { y: -5 }}
          >
            <StepCard step={s} />
          </motion.div>
        );
      })}
    </div>
  );
}

/** Mobile: the same journey, laid out as a vertical roadmap. */
function RoadmapMobile({ reduce }: { reduce: boolean }) {
  return (
    <div className="relative md:hidden">
      {/* Vertical dashed route */}
      <div
        className="absolute bottom-6 left-[23px] top-2 w-0 border-l-2 border-dashed border-brand/40"
        aria-hidden
      />
      <div className="flex flex-col gap-8">
        {steps.map((s, i) => (
          <motion.div
            key={s.n}
            className="relative flex gap-5"
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55, delay: i * 0.12, ease: [0.21, 0.65, 0.32, 1] }}
          >
            <div className="shrink-0">
              <MilestoneBadge n={s.n} />
            </div>
            <StepCard step={s} className="flex-1" />
          </motion.div>
        ))}
        <div className="pl-1.5 text-2xl" aria-hidden>
          🏁
        </div>
      </div>
    </div>
  );
}

export default function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  const reduce = useReducedMotion() ?? false;

  return (
    <section id="how" className="py-24 md:py-28">
      <div className="mx-auto max-w-[1150px] px-5 md:px-6">
        <Reveal className="mb-3 text-center text-[13px] font-bold uppercase tracking-[0.12em] text-brand">
          How it works
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="mb-4 text-center text-[32px] font-extrabold leading-tight tracking-tight text-ink md:text-[44px]">
            Three steps. Then never miss a thing.
          </h2>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="mx-auto mb-10 max-w-[600px] text-center text-lg text-muted md:mb-6">
            No dashboards to babysit. Connect once and Relay works quietly in the background.
          </p>
        </Reveal>

        <div ref={ref}>
          <RoadmapDesktop inView={inView} reduce={reduce} />
          <RoadmapMobile reduce={reduce} />
        </div>
      </div>
    </section>
  );
}
