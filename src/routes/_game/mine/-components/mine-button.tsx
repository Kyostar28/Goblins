import { Hourglass, Pickaxe } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils.ts";

type Props = {
  /** Milliseconds left on cooldown, 0 when ready. */
  remainingMs: number;
  totalMs: number;
  disabledReason: string | null;
  onMine: () => void;
};

const R = 52;
const C = 2 * Math.PI * R;

/** Big round "¡A Picar!" button wrapped by a cooldown ring. */
export default function MineButton({ remainingMs, totalMs, disabledReason, onMine }: Props) {
  const cooling = remainingMs > 0;
  const progress = cooling && totalMs > 0 ? remainingMs / totalMs : 0;
  const disabled = cooling || disabledReason !== null;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative size-40">
        <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90">
          <circle cx="60" cy="60" r={R} fill="none" stroke="#2E2D3D" strokeWidth="6" />
          <circle
            cx="60"
            cy="60"
            r={R}
            fill="none"
            stroke="#F59E0B"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - progress)}
            className="transition-[stroke-dashoffset] duration-200 ease-linear"
          />
        </svg>
        <motion.button
          type="button"
          onClick={onMine}
          disabled={disabled}
          whileHover={disabled ? undefined : { scale: 1.04 }}
          whileTap={disabled ? undefined : { scale: 0.94 }}
          className={cn(
            "absolute inset-3 flex cursor-pointer flex-col items-center justify-center rounded-full border-4 font-display tracking-wide transition-colors disabled:cursor-not-allowed",
            disabled
              ? "border-border bg-muted text-muted-foreground"
              : "border-[#FBBF24] bg-[radial-gradient(circle_at_35%_30%,#34D399,#059669_60%,#064E3B)] text-white shadow-[0_0_40px_rgba(16,185,129,0.45),inset_0_-6px_0_rgba(0,0,0,0.25)]",
          )}
        >
          {cooling ? (
            <>
              <Hourglass className="mb-1 size-6" />
              <span className="font-mono text-2xl">{Math.ceil(remainingMs / 1000)}s</span>
            </>
          ) : (
            <>
              <Pickaxe className="mb-1 size-7" />
              <span className="text-2xl leading-none">¡A Picar!</span>
            </>
          )}
        </motion.button>
      </div>
      <p className="h-4 text-center text-xs text-muted-foreground">
        {cooling ? "Your goblin is catching their breath…" : (disabledReason ?? "Hit the glowing crack for a 1.25x critical")}
      </p>
    </div>
  );
}
