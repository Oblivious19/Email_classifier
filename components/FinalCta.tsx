"use client";

import Reveal from "./Reveal";
import CtaButton from "./CtaButton";
import CursorGlow from "./CursorGlow";

export default function FinalCta() {
  return (
    <section className="py-24 md:py-28">
      <div className="mx-auto max-w-[1150px] px-5 md:px-6">
        <Reveal>
          <CursorGlow className="overflow-hidden rounded-[32px] border border-white/10 bg-[#080a18]">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(800px_400px_at_50%_-10%,rgba(168,85,247,0.28),transparent)]"
            />
            <div className="relative px-6 py-20 text-center md:py-24">
              <h2 className="text-[34px] font-black leading-tight tracking-tight text-white md:text-[52px]">
                Get your <span className="text-gradient">evenings</span> back.
              </h2>
              <p className="mx-auto mb-9 mt-4 max-w-[480px] text-lg text-white/60">
                Join the people who stopped refreshing their inbox and let Relay handle it.
              </p>
              <CtaButton href="#waitlist" className="!px-8 !py-4 !text-base">
                Join the waitlist →
              </CtaButton>
            </div>
          </CursorGlow>
        </Reveal>
      </div>
    </section>
  );
}
