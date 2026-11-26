import { motion } from "motion/react";
import { Pickaxe, Users } from "lucide-react";
import { veinsInCavern } from "@/lib/game/caverns.ts";
import type { Cavern } from "@/lib/game/types.ts";
import { cn } from "@/lib/utils.ts";

type Props = {
  cavern: Cavern;
  index: number;
  selected: boolean;
  activeHere: boolean;
  onSelect: () => void;
};

export default function CavernCard({ cavern, index, selected, activeHere, onSelect }: Props) {
  const veins = veinsInCavern(cavern.id);
  const miners = veins.reduce((s, v) => s + v.miners, 0);
  const stats = [
    { label: "Gold", value: `x${cavern.goldMultiplier}` },
    { label: "Cooldown", value: `x${cavern.cooldownMultiplier}` },
    { label: "Luck", value: `x${cavern.nftLuckMultiplier}` },
    { label: "Rock", value: cavern.minPower ? `${cavern.minPower}` : "Soft" },
  ];

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      initial={{ y: 16 }}
      animate={{ y: 0 }}
      transition={{ delay: index * 0.05, type: "spring", stiffness: 220, damping: 22 }}
      whileHover={{ y: -4 }}
      aria-pressed={selected}
      className={cn(
        "group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border bg-card text-left transition-shadow",
        selected ? "border-transparent" : "border-border",
      )}
      style={
        selected
          ? { boxShadow: `0 0 0 2px ${cavern.color}, 0 12px 40px -10px ${cavern.color}80` }
          : undefined
      }
    >
      <div className="relative aspect-[16/8] overflow-hidden">
        <img
          src={cavern.image}
          alt={cavern.englishName}
          loading="lazy"
          className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/30 to-transparent" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {cavern.traits.map((t) => (
            <span
              key={t}
              className="rounded-full border border-white/10 bg-black/55 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur"
            >
              {t}
            </span>
          ))}
        </div>
        {activeHere && (
          <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">
            <Pickaxe className="size-3" /> Digging here
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4 pt-1">
        <div>
          <h3 className="font-display text-xl tracking-wide" style={{ color: cavern.color }}>
            {cavern.name}
          </h3>
          <p className="text-xs text-muted-foreground">
            {cavern.englishName} · {cavern.tagline}
          </p>
        </div>
        <dl className="grid grid-cols-4 gap-2">
          {stats.map((s) => (
            <div key={s.label} className="rounded-lg bg-muted/60 px-2 py-1.5">
              <dt className="truncate text-[10px] uppercase tracking-wide text-muted-foreground">{s.label}</dt>
              <dd className="font-mono text-sm font-semibold">{s.value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-auto flex items-center justify-between text-xs text-muted-foreground">
          <span>{veins.length} veins · pool x{cavern.poolMultiplier}</span>
          <span className="flex items-center gap-1">
            <Users className="size-3" /> {miners.toLocaleString("en-US")} goblins
          </span>
        </div>
      </div>
    </motion.button>
  );
}
