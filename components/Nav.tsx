"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import CtaButton from "./CtaButton";

const links = [
  { href: "#how", label: "How it works" },
  { href: "#categories", label: "Categories" },
  { href: "#pricing", label: "Pricing" },
];

export default function Nav() {
  return (
    <motion.nav
      initial={{ y: -70, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
      className="sticky top-0 z-50 border-b border-line bg-bg/90 backdrop-blur-md"
    >
      <div className="mx-auto flex h-[68px] max-w-[1150px] items-center justify-between px-5 md:px-6">
        <a href="#" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-ink bg-accent font-display text-[17px] font-bold text-white shadow-press-sm">
            R
          </span>
          <span className="font-display text-[22px] font-bold tracking-tight text-ink">
            Relay
          </span>
        </a>

        <div className="hidden gap-8 text-[14.5px] font-medium text-muted md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="link-editorial hover:text-ink">
              {l.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-lg px-3 py-2 text-[14.5px] font-semibold text-muted transition-colors hover:text-ink"
          >
            Sign in
          </Link>
          <CtaButton href="#waitlist" className="!px-4 !py-2 !text-[14px]">
            Get early access
          </CtaButton>
        </div>
      </div>
    </motion.nav>
  );
}
