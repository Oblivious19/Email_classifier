import { Zap } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-line py-11 text-sm text-muted">
      <div className="mx-auto flex max-w-[1150px] flex-wrap items-center justify-between gap-4 px-5 md:px-6">
        <div className="flex items-center gap-2.5 font-extrabold tracking-tight text-ink">
          <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-gradient-to-br from-brand to-brand2 text-white">
            <Zap size={14} fill="currentColor" />
          </span>
          Relay
        </div>
        <div className="flex items-center gap-6">
          <a href="#" className="transition-colors hover:text-ink">
            Privacy
          </a>
          <a href="#" className="transition-colors hover:text-ink">
            Terms
          </a>
          <span>© 2026 Relay</span>
        </div>
      </div>
    </footer>
  );
}
