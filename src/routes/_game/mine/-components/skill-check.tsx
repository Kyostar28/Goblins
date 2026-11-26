import { useEffect, useRef, useState } from "react";
import {
  isInSweetSpot,
  randomSweetSpot,
  SKILL_CHECK_TIMEOUT_MS,
  SWEEP_DEG_PER_SEC,
} from "@/lib/game/skill-check.ts";

const R = 70;
const C = 2 * Math.PI * R;

type Props = {
  /** Called once with whether the player hit the sweet spot. */
  onResolve: (hit: boolean) => void;
  accent: string;
};

/** Spinning needle over a crack in the rock; click or press Space inside the glow. */
export default function SkillCheck({ onResolve, accent }: Props) {
  const [spot] = useState(() => randomSweetSpot());
  const needle = useRef<SVGGElement>(null);
  const angle = useRef(0);
  const done = useRef(false);
  const [result, setResult] = useState<boolean | null>(null);

  const resolve = (hit: boolean) => {
    if (done.current) return;
    done.current = true;
    setResult(hit);
    window.setTimeout(() => onResolve(hit), 380);
  };
  // Stable ref so the rAF/keyboard effect does not re-subscribe.
  const resolveRef = useRef(resolve);
  useEffect(() => {
    resolveRef.current = resolve;
  });

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const loop = (t: number) => {
      const elapsed = t - start;
      angle.current = (elapsed / 1000) * SWEEP_DEG_PER_SEC;
      needle.current?.setAttribute("transform", `rotate(${angle.current} 90 90)`);
      if (elapsed > SKILL_CHECK_TIMEOUT_MS) {
        resolveRef.current(false);
        return;
      }
      if (!done.current) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        resolveRef.current(isInSweetSpot(angle.current, spot));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
    };
  }, [spot]);

  const dash = (spot.width / 360) * C;
  // SVG circles start at 3 o'clock; rotate -90 so 0deg is at the top.
  const offset = -((spot.start / 360) * C);

  return (
    <button
      type="button"
      onClick={() => resolve(isInSweetSpot(angle.current, spot))}
      className="group relative flex cursor-pointer flex-col items-center gap-3 rounded-2xl p-2 outline-none"
      aria-label="Strike now"
    >
      <svg viewBox="0 0 180 180" className="size-52 drop-shadow-[0_0_24px_rgba(0,0,0,0.6)] sm:size-60">
        <circle cx="90" cy="90" r="84" fill="#120F1A" stroke="#3A2A1C" strokeWidth="6" />
        <circle cx="90" cy="90" r={R} fill="none" stroke="#2E2D3D" strokeWidth="14" />
        <circle
          cx="90"
          cy="90"
          r={R}
          fill="none"
          stroke={accent}
          strokeWidth="16"
          strokeDasharray={`${dash} ${C}`}
          strokeDashoffset={offset}
          transform="rotate(-90 90 90)"
          style={{ filter: `drop-shadow(0 0 8px ${accent})` }}
        />
        <text x="90" y="86" textAnchor="middle" className="fill-[#EFE7D6] font-display text-[18px]">
          {result === null ? "¡Ahora!" : result ? "¡CRÍTICO!" : "Meh…"}
        </text>
        <text x="90" y="106" textAnchor="middle" className="fill-[#A39E93] text-[9px]">
          {result === null ? "Click or Space in the glow" : result ? "x1.25 yield" : "normal yield"}
        </text>
        <g ref={needle} transform="rotate(0 90 90)">
          <line x1="90" y1="90" x2="90" y2="14" stroke="#FBBF24" strokeWidth="4" strokeLinecap="round" />
          <circle cx="90" cy="14" r="5" fill="#FDE68A" />
        </g>
        <circle cx="90" cy="90" r="6" fill="#FBBF24" />
      </svg>
    </button>
  );
}
