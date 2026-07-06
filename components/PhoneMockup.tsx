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
import { Check, ChevronsRight, Reply, Send } from "lucide-react";

/* ---------------------------------------------------------------------------
   Looping chat scene modelled on WhatsApp's swipe-to-reply gesture:
   email alert → draft arrives → draft bubble swipes right (reply gesture)
   → quoted "SEND" reply → confirmation.

   Two ways for visitors to play: drag the draft bubble itself (the real
   WhatsApp gesture), or pull the swipe-to-send slider below the chat.
   Both fire the same SEND reply in the conversation.

   Steps: 0 email · 1 draft · 2 auto swipe demo · 3 SEND reply · 4 done
   --------------------------------------------------------------------------- */

const STEP_DELAYS = [900, 1500, 1800, 1400, 2800];
const DRAFT_TEXT = "Hi Priya, reviewing now — you'll have my signature within the hour.";

function ChatBubble({
  side,
  children,
  delay = 0,
}: {
  side: "bot" | "me";
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      transition={{ type: "spring", stiffness: 320, damping: 26, delay }}
      className={
        side === "bot"
          ? "max-w-[88%] self-start rounded-2xl rounded-tl-sm bg-[#1f2c33] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-[#e9edef] shadow-md"
          : "max-w-[88%] self-end rounded-2xl rounded-tr-sm bg-[#005c4b] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-[#e9edef] shadow-md"
      }
    >
      {children}
    </motion.div>
  );
}

/**
 * The draft message. Swipe it right — exactly like replying to a message in
 * WhatsApp — and the quoted "SEND" reply fires. Also animates the same
 * gesture on its own during the demo loop (step 2).
 */
function DraftBubble({ step, onReply }: { step: number; onReply: () => void }) {
  const x = useMotionValue(0);
  const reduce = useReducedMotion();
  // WhatsApp-style reply arrow fades in at the left edge as you swipe.
  const arrowOpacity = useTransform(x, [8, 52], [0, 1]);
  const arrowScale = useTransform(x, [8, 60], [0.5, 1]);

  useEffect(() => {
    // Auto-play the swipe gesture during the demo step.
    if (step !== 2 || reduce) return;
    const forward = animate(x, 64, { duration: 0.55, delay: 0.25, ease: [0.4, 0, 0.2, 1] });
    const back = setTimeout(() => {
      animate(x, 0, { type: "spring", stiffness: 300, damping: 24 });
    }, 1050);
    return () => {
      forward.stop();
      clearTimeout(back);
    };
  }, [step, x, reduce]);

  function onDragEnd() {
    if (x.get() > 52) onReply();
    animate(x, 0, { type: "spring", stiffness: 380, damping: 26 });
  }

  const interactive = step < 3;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className="relative max-w-[88%] self-start"
    >
      {/* Reply arrow revealed behind the bubble as it slides right */}
      <motion.div
        aria-hidden
        style={{ opacity: arrowOpacity, scale: arrowScale }}
        className="absolute -left-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-[#2a3942] text-[#8696a0]"
      >
        <Reply size={15} />
      </motion.div>

      <motion.div
        drag={interactive ? "x" : false}
        dragConstraints={{ left: 0, right: 76 }}
        dragElastic={0.05}
        dragMomentum={false}
        onDragEnd={onDragEnd}
        style={{ x }}
        className={`rounded-2xl rounded-tl-sm bg-[#1f2c33] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-[#e9edef] shadow-md ${
          interactive ? "cursor-grab touch-pan-y active:cursor-grabbing" : ""
        }`}
      >
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#25d366]">
          Draft ready
        </span>
        <br />
        &ldquo;{DRAFT_TEXT}&rdquo;
        <div className="mt-1.5 flex items-center gap-1 text-[10px] text-[#8696a0]">
          <Reply size={11} /> swipe to reply <b className="text-[#25d366]">SEND</b>
        </div>
      </motion.div>
    </motion.div>
  );
}

/**
 * Draggable swipe-to-send slider under the chat. Completing the swipe fires
 * the same SEND reply as swiping the draft bubble. Locks into a green
 * "SENT" state while the reply is on screen, then rearms when the loop resets.
 */
function SwipeSlider({ sent, onSend }: { sent: boolean; onSend: () => void }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [maxDrag, setMaxDrag] = useState(180);
  const x = useMotionValue(0);
  const labelOpacity = useTransform(x, [0, maxDrag * 0.7], [1, 0]);
  const fillWidth = useTransform(x, (v) => v + 44);

  useEffect(() => {
    const measure = () => {
      if (trackRef.current) setMaxDrag(trackRef.current.offsetWidth - 52);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Follow the scene: snap to the end while sent, glide back when the loop rearms.
  useEffect(() => {
    if (sent) {
      animate(x, maxDrag, { type: "spring", stiffness: 400, damping: 30 });
    } else {
      animate(x, 0, { type: "spring", stiffness: 260, damping: 24 });
    }
  }, [sent, maxDrag, x]);

  function onDragEnd() {
    if (x.get() > maxDrag * 0.82) {
      onSend();
    } else {
      animate(x, 0, { type: "spring", stiffness: 400, damping: 26 });
    }
  }

  return (
    <div className="px-2.5 pb-1">
      <div
        ref={trackRef}
        className="relative h-[52px] overflow-hidden rounded-full border border-white/10 bg-[#111b21]"
      >
        {/* Green fill trailing behind the thumb */}
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full bg-[#25d366]/20"
          style={{ width: fillWidth }}
        />
        {!sent && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center gap-1.5 text-[11px] font-bold tracking-[0.18em] text-white/40"
            style={{ opacity: labelOpacity }}
          >
            SWIPE TO SEND
            <ChevronsRight size={14} className="animate-pulse" />
          </motion.div>
        )}

        <AnimatePresence>
          {sent && (
            <motion.div
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center gap-1.5 text-[12px] font-bold tracking-wide text-[#25d366]"
            >
              <Check size={15} strokeWidth={3} /> SENT — nice.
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
          whileTap={{ scale: 1.06 }}
          className={`absolute left-1 top-1 flex h-11 w-11 touch-none items-center justify-center rounded-full bg-[#25d366] text-[#05060f] shadow-[0_4px_16px_rgba(37,211,102,0.45)] ${
            sent ? "" : "cursor-grab active:cursor-grabbing"
          }`}
        >
          {sent ? <Check size={18} strokeWidth={3} /> : <Send size={17} />}
        </motion.div>
      </div>
      <p className="mt-2 text-center text-[10.5px] text-white/35">
        Go on — swipe the slider, or the draft itself.
      </p>
    </div>
  );
}

function ChatScene() {
  const [step, setStep] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    // Reduced motion: show the full conversation, no looping.
    if (reduce) {
      setStep(4);
      return;
    }
    if (step > 4) {
      const t = setTimeout(() => setStep(0), 400);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setStep((s) => s + 1), STEP_DELAYS[step]);
    return () => clearTimeout(t);
  }, [step, reduce]);

  // Either gesture (draft bubble or slider) approves the draft.
  const sendReply = () => setStep((s) => (s < 3 ? 3 : s));

  return (
    <div>
      {/* Fixed height so the phone (and the hero layout around it) never
          resizes as messages come and go — new bubbles push older ones up. */}
      <div className="flex h-[370px] flex-col justify-end gap-2 overflow-hidden px-2.5 py-3">
        <AnimatePresence>
          {step <= 4 && (
            <motion.div
              key="scene"
              className="flex flex-col gap-2"
              exit={{ opacity: 0, transition: { duration: 0.3 } }}
            >
              <div className="self-center rounded-md bg-[#182229] px-2.5 py-1 text-[10px] font-medium text-white/45">
                Today
              </div>

              {step >= 0 && (
                <ChatBubble side="bot">
                  <span className="mb-1 inline-block rounded-full bg-red-500/25 px-2 py-0.5 text-[9.5px] font-bold tracking-wide text-red-300">
                    URGENT
                  </span>
                  <br />
                  <b className="text-white">Priya Nair</b> · Acme contract
                  <br />
                  Needs your sign-off <b className="text-white">today</b> to close the deal.
                </ChatBubble>
              )}

              {step >= 1 && <DraftBubble step={step} onReply={sendReply} />}

              {step >= 3 && (
                <ChatBubble side="me">
                  {/* WhatsApp-style quoted reply block */}
                  <div className="mb-1.5 rounded-lg border-l-[3px] border-[#25d366] bg-black/25 px-2.5 py-1.5 text-[11px] leading-snug text-white/55">
                    <span className="font-semibold text-[#25d366]">Relay</span>
                    <br />
                    &ldquo;{DRAFT_TEXT.slice(0, 42)}…&rdquo;
                  </div>
                  SEND{" "}
                  <Check size={13} className="mb-0.5 inline text-[#53bdeb]" strokeWidth={3} />
                </ChatBubble>
              )}

              {step >= 4 && (
                <ChatBubble side="bot" delay={0.3}>
                  Done ✅ Reply emailed to Priya. Inbox: clear.
                </ChatBubble>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <SwipeSlider sent={step >= 3} onSend={sendReply} />
    </div>
  );
}

/* ---------------------------------------------------------------------------
   Phone frame
   --------------------------------------------------------------------------- */

export default function PhoneMockup() {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 40, rotate: -2 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ duration: 0.8, delay: 0.25, ease: [0.21, 0.65, 0.32, 1] }}
      className="relative mx-auto w-[302px]"
    >
      <motion.div
        animate={reduce ? undefined : { y: [0, -8, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
        className="rounded-[42px] border-2 border-ink bg-[#0b141a] p-2 shadow-[8px_8px_0_var(--line-strong)]"
      >
        <div className="overflow-hidden rounded-[34px] bg-[#0b141a]">
          {/* WhatsApp-style header */}
          <div className="flex items-center gap-2.5 border-b border-white/6 bg-[#1f2c33] px-3.5 py-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25d366] font-display text-[16px] font-bold text-[#0b141a]">
              R
            </div>
            <div className="flex-1">
              <div className="text-[14px] font-semibold text-[#e9edef]">Relay</div>
              <div className="flex items-center gap-1 text-[10.5px] text-[#8696a0]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#25d366]" /> online
              </div>
            </div>
            <div className="text-[10px] font-medium tracking-wide text-[#8696a0]">WhatsApp</div>
          </div>

          <ChatScene />
          <div className="pb-3" />
        </div>
      </motion.div>
    </motion.div>
  );
}
