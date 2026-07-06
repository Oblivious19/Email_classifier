"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  animate,
  useInView,
  useReducedMotion,
} from "framer-motion";
import { Check, ChevronsRight, Send, Ticket, Zap } from "lucide-react";
import Reveal from "./Reveal";

/* ---------------------------------------------------------------------------
   Waitlist as a WhatsApp conversation. Relay asks for your name, email, and
   number one message at a time — validation happens conversationally — and
   you confirm with the same swipe gesture used everywhere else on the page.
   --------------------------------------------------------------------------- */

const FORMSPREE_ID = process.env.NEXT_PUBLIC_FORMSPREE_ID;
const SPOTS_TAKEN = 37;
const TOTAL_SPOTS = 50;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[\d\s()-]{8,16}$/;

type Stage = "greeting" | "name" | "email" | "whatsapp" | "confirm" | "submitting" | "done";
type Msg = { id: number; side: "bot" | "me"; content: React.ReactNode };

function Bubble({ side, children }: { side: "bot" | "me"; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className={
        side === "bot"
          ? "max-w-[85%] self-start rounded-2xl rounded-tl-sm bg-[#1f2c33] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[#e9edef] shadow-md"
          : "max-w-[85%] self-end rounded-2xl rounded-tr-sm bg-[#005c4b] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[#e9edef] shadow-md"
      }
    >
      {children}
    </motion.div>
  );
}

function TypingDots() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="flex gap-1 self-start rounded-2xl rounded-tl-sm bg-[#1f2c33] px-4 py-3.5 shadow-md"
    >
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-white/50"
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 0.7, delay: i * 0.15, repeat: Infinity }}
        />
      ))}
    </motion.div>
  );
}

/** Final confirmation: swipe to lock in the spot. */
function SwipeConfirm({ onConfirm }: { onConfirm: () => void }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [maxDrag, setMaxDrag] = useState(200);
  const [done, setDone] = useState(false);
  const x = useMotionValue(0);
  const labelOpacity = useTransform(x, [0, maxDrag * 0.6], [1, 0]);

  useEffect(() => {
    const measure = () => {
      if (trackRef.current) setMaxDrag(trackRef.current.offsetWidth - 50);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  function onDragEnd() {
    if (x.get() > maxDrag * 0.8 && !done) {
      setDone(true);
      animate(x, maxDrag, { type: "spring", stiffness: 400, damping: 30 });
      onConfirm();
    } else {
      animate(x, 0, { type: "spring", stiffness: 400, damping: 26 });
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-[85%] self-end"
    >
      <div
        ref={trackRef}
        className="relative h-[50px] overflow-hidden rounded-full border border-wa/30 bg-[#005c4b]/40"
      >
        <motion.div
          style={{ opacity: labelOpacity }}
          className="absolute inset-0 flex items-center justify-center gap-1 text-[10.5px] font-bold tracking-[0.16em] text-white/60"
        >
          SWIPE TO LOCK YOUR SPOT
          <ChevronsRight size={13} className="animate-pulse" />
        </motion.div>
        <motion.div
          drag={done ? false : "x"}
          dragConstraints={{ left: 0, right: maxDrag }}
          dragElastic={0.02}
          dragMomentum={false}
          onDragEnd={onDragEnd}
          style={{ x }}
          whileTap={{ scale: 1.06 }}
          className={`absolute left-1 top-1 flex h-[42px] w-[42px] touch-none items-center justify-center rounded-full bg-wa text-[#05060f] shadow-[0_4px_16px_rgba(37,211,102,0.45)] ${
            done ? "" : "cursor-grab active:cursor-grabbing"
          }`}
        >
          {done ? <Check size={17} strokeWidth={3} /> : <Send size={15} />}
        </motion.div>
      </div>
    </motion.div>
  );
}

/** Confetti burst overlaid on the chat when the spot is locked in. */
function Confetti() {
  const particles = Array.from({ length: 18 }, (_, i) => ({
    angle: (i / 18) * Math.PI * 2,
    dist: 70 + (i % 4) * 30,
    color: ["#6366f1", "#a855f7", "#25d366", "#f59e0b"][i % 4],
  }));
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      {particles.map((p, i) => (
        <motion.span
          key={i}
          className="absolute h-2 w-2 rounded-sm"
          style={{ background: p.color }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{
            x: Math.cos(p.angle) * p.dist,
            y: Math.sin(p.angle) * p.dist,
            opacity: 0,
            rotate: 220,
          }}
          transition={{ duration: 1.1, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}

export default function Waitlist() {
  const reduce = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inView = useInView(panelRef, { once: true, margin: "-100px" });

  const idRef = useRef(0);
  const startedRef = useRef(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [stage, setStage] = useState<Stage>("greeting");
  const [input, setInput] = useState("");
  const [fields, setFields] = useState({ name: "", email: "", whatsapp: "" });
  const [celebrate, setCelebrate] = useState(false);

  const push = (side: "bot" | "me", content: React.ReactNode) =>
    setMessages((m) => [...m, { id: ++idRef.current, side, content }]);

  function botSay(content: React.ReactNode, after?: () => void, delay = 850) {
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      push("bot", content);
      after?.();
    }, reduce ? 100 : delay);
  }

  // Kick off the conversation when the chat scrolls into view.
  useEffect(() => {
    if (!inView || startedRef.current) return;
    startedRef.current = true;
    botSay(
      <>
        Hey, I&apos;m Relay 👋 I can get you in early — {TOTAL_SPOTS - SPOTS_TAKEN} founding
        spots left. What should I call you?
      </>,
      () => setStage("name"),
    );
  }, [inView]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep the newest message in view.
  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing, stage]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const val = input.trim();
    if (!val || typing) return;

    if (stage === "name") {
      push("me", val);
      setFields((f) => ({ ...f, name: val }));
      setInput("");
      botSay(
        <>
          Nice to meet you, <b className="text-white">{val.split(" ")[0]}</b>! Where should
          I email your invite?
        </>,
        () => setStage("email"),
      );
    } else if (stage === "email") {
      push("me", val);
      setInput("");
      if (!EMAIL_RE.test(val)) {
        botSay(<>Hmm, that doesn&apos;t look like an email 😅 — mind trying again?</>);
        return;
      }
      setFields((f) => ({ ...f, email: val }));
      botSay(
        <>Got it. Last one — your WhatsApp number, so I can ping you when it&apos;s your turn?</>,
        () => setStage("whatsapp"),
      );
    } else if (stage === "whatsapp") {
      push("me", val);
      setInput("");
      if (!PHONE_RE.test(val)) {
        botSay(<>That number doesn&apos;t look right — something like +91 98xxx xxxxx?</>);
        return;
      }
      setFields((f) => ({ ...f, whatsapp: val }));
      botSay(<>Perfect — swipe below to lock in your spot 🎉</>, () => setStage("confirm"));
    }
  }

  async function confirm() {
    setStage("submitting");
    try {
      if (FORMSPREE_ID) {
        const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(fields),
        });
        if (!res.ok) throw new Error("submit failed");
      } else {
        // Placeholder endpoint — simulate network latency.
        await new Promise((r) => setTimeout(r, 700));
      }
      botSay(
        <div>
          You&apos;re in! 🎉 Keep an eye on WhatsApp for your invite.
          {/* Founding member ticket */}
          <div className="glow-brand mt-2.5 flex items-center gap-3 rounded-xl bg-gradient-to-br from-brand to-brand2 px-3.5 py-3 text-white">
            <Ticket size={22} className="shrink-0" />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/75">
                Founding member
              </div>
              <div className="text-[14px] font-black">
                #{SPOTS_TAKEN + 1} of {TOTAL_SPOTS} · Pro free for 3 months
              </div>
            </div>
          </div>
        </div>,
        () => {
          setStage("done");
          setCelebrate(true);
          setTimeout(() => setCelebrate(false), 1300);
        },
        1100,
      );
    } catch {
      botSay(<>Ugh, something glitched on my end 😓 — swipe once more?</>, () =>
        setStage("confirm"),
      );
    }
  }

  const placeholders: Partial<Record<Stage, string>> = {
    name: "Type your name…",
    email: "you@company.com",
    whatsapp: "+91 98xxx xxxxx",
  };
  const inputActive = stage === "name" || stage === "email" || stage === "whatsapp";

  useEffect(() => {
    if (inputActive) inputRef.current?.focus({ preventScroll: true });
  }, [inputActive, stage]);

  return (
    <section id="waitlist" className="bg-bg2/50 py-24 md:py-28">
      <div className="mx-auto max-w-[1150px] px-5 md:px-6">
        <Reveal className="mb-3 text-center text-[13px] font-bold uppercase tracking-[0.12em] text-brand">
          Waitlist
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="mb-4 text-center text-[32px] font-extrabold leading-tight tracking-tight text-ink md:text-[44px]">
            Be first in line
          </h2>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="mx-auto mb-12 max-w-[560px] text-center text-lg text-muted">
            No boring forms. Just tell Relay directly — it&apos;s kind of its whole thing.
          </p>
        </Reveal>

        <Reveal delay={0.2}>
          <div
            ref={panelRef}
            className="relative mx-auto max-w-[460px] overflow-hidden rounded-[28px] border border-white/12 bg-[#0b141a]/95 shadow-[0_30px_70px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl"
          >
            {/* WhatsApp-style header */}
            <div className="flex items-center gap-2.5 border-b border-white/6 bg-[#1f2c33] px-4 py-3">
              <div className="glow-brand flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand2 text-white">
                <Zap size={15} fill="currentColor" />
              </div>
              <div className="flex-1">
                <div className="text-[14px] font-semibold text-[#e9edef]">Relay</div>
                <div className="flex items-center gap-1 text-[10.5px] text-[#8696a0]">
                  {typing ? (
                    "typing…"
                  ) : (
                    <>
                      <span className="h-1.5 w-1.5 rounded-full bg-wa" /> online
                    </>
                  )}
                </div>
              </div>
              <div className="text-[10px] font-medium tracking-wide text-[#8696a0]">WhatsApp</div>
            </div>

            {/* Conversation */}
            <div
              ref={chatRef}
              className="flex h-[380px] flex-col gap-2 overflow-y-auto px-3.5 py-4 [scrollbar-width:none]"
            >
              <div className="self-center rounded-md bg-[#182229] px-2.5 py-1 text-[10px] font-medium text-white/45">
                Today
              </div>
              {messages.map((m) => (
                <Bubble key={m.id} side={m.side}>
                  {m.content}
                </Bubble>
              ))}
              <AnimatePresence>{typing && <TypingDots key="typing" />}</AnimatePresence>
              {stage === "confirm" && <SwipeConfirm onConfirm={confirm} />}
            </div>

            {celebrate && <Confetti />}

            {/* Input bar */}
            {/* noValidate: Relay validates conversationally in the chat instead
                of the browser's native tooltip blocking submission. */}
            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex items-center gap-2 border-t border-white/6 bg-[#1f2c33] px-3 py-2.5"
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={!inputActive}
                type={stage === "email" ? "email" : stage === "whatsapp" ? "tel" : "text"}
                placeholder={
                  placeholders[stage] ??
                  (stage === "done" ? "See you on WhatsApp ✌️" : "Relay is typing…")
                }
                aria-label="Chat message"
                className="min-w-0 flex-1 rounded-full bg-[#2a3942] px-4 py-2.5 text-[13.5px] text-[#e9edef] outline-none placeholder:text-white/35 disabled:opacity-60"
              />
              <motion.button
                type="submit"
                disabled={!inputActive || !input.trim()}
                whileTap={{ scale: 0.88 }}
                aria-label="Send"
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-wa text-[#05060f] shadow-[0_3px_12px_rgba(37,211,102,0.4)] transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send size={16} />
              </motion.button>
            </form>
          </div>
        </Reveal>

        <Reveal delay={0.3}>
          <p className="mt-6 text-center text-xs text-muted">
            No spam. Just one WhatsApp message when it&apos;s your turn.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
