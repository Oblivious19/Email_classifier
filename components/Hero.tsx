"use client";

import { motion, useReducedMotion } from "framer-motion";
import PhoneMockup from "./PhoneMockup";
import CtaButton from "./CtaButton";

export default function Hero() {
  const reduce = useReducedMotion();

  const stagger = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 26 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.65,
            delay: 0.1 + i * 0.12,
            ease: [0.21, 0.65, 0.32, 1] as const,
          },
        };

  return (
    <header className="relative overflow-hidden border-b border-line">
      <div className="mx-auto grid max-w-[1150px] grid-cols-1 items-center gap-14 px-5 pb-16 pt-14 md:grid-cols-[1.1fr_0.9fr] md:gap-6 md:px-6 md:pb-24 md:pt-20">
        <div>
          <motion.div
            {...stagger(0)}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-line-strong bg-card px-4 py-1.5 text-[13px] font-semibold text-muted"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-50" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            Private pilot — now taking early users
          </motion.div>

          <motion.h1
            {...stagger(1)}
            className="mb-6 font-display text-[44px] font-black leading-[1.06] tracking-tight text-ink md:text-[64px]"
          >
            Your inbox answers to{" "}
            <span className="whitespace-nowrap italic text-accent">WhatsApp</span> now.
          </motion.h1>

          <motion.p
            {...stagger(2)}
            className="mb-9 max-w-[500px] text-lg leading-relaxed text-muted"
          >
            Relay reads your email, flags the handful that actually matter, and
            sends each one to WhatsApp with a reply already drafted. You swipe,
            it&apos;s sent. That&apos;s the product.
          </motion.p>

          <motion.div {...stagger(3)} className="flex flex-wrap items-center gap-4">
            <CtaButton href="#waitlist">Get early access</CtaButton>
            <a href="#how" className="link-editorial text-[15px] font-semibold text-ink">
              See how it works
            </a>
          </motion.div>

          <motion.p {...stagger(4)} className="mt-8 max-w-[440px] text-[13.5px] leading-relaxed text-muted">
            Setup takes three minutes, there&apos;s no app to install, and nothing
            is ever sent without your say-so.
          </motion.p>
        </div>

        <div className="relative">
          <PhoneMockup />
          {/* Editorial margin note pointing at the phone */}
          <motion.div
            initial={reduce ? false : { opacity: 0, rotate: -6 }}
            animate={{ opacity: 1, rotate: -3 }}
            transition={{ delay: 1.1, duration: 0.6 }}
            className="pointer-events-none absolute -bottom-2 left-1/2 hidden -translate-x-[130%] font-display text-[15px] italic text-muted md:block"
          >
            ← it&apos;s live, try the swipe
          </motion.div>
        </div>
      </div>
    </header>
  );
}
