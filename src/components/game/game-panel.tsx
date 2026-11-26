import type { ReactNode } from "react";
import { cn } from "@/lib/utils.ts";

type Props = {
  title: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** Carved-stone panel used across game screens. */
export default function GamePanel({ title, subtitle, action, children, className }: Props) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-border bg-gradient-to-b from-card to-[#12121C] p-4 shadow-[0_1px_0_rgba(255,255,255,0.04)_inset,0_10px_30px_-12px_rgba(0,0,0,0.7)]",
        className,
      )}
    >
      <header className="mb-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-display text-lg tracking-wide text-foreground">{title}</h2>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}
