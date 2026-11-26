import { Check, Pickaxe, Shield, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import { getCavern } from "@/lib/game/caverns.ts";
import { formatGug } from "@/lib/game/engine.ts";
import type { Vein } from "@/lib/game/types.ts";
import { cn } from "@/lib/utils.ts";

type Props = {
  vein: Vein;
  layout: "grid" | "list";
  /** Estimated net $GUG per hour in grains with the player's loadout. */
  rate: number;
  power: number;
  active: boolean;
  onStake: () => void;
};

export default function VeinCard({ vein, layout, rate, power, active, onStake }: Props) {
  const cavern = getCavern(vein.cavernId);
  const tooHard = power < cavern.minPower;
  const pool = cavern.poolMultiplier * vein.yieldMultiplier;
  const taxPct = Math.round(vein.taxRate * 100);

  const stats = [
    { label: "Tax", value: `${taxPct}%`, tone: taxPct >= 20 ? "text-destructive" : taxPct <= 7 ? "text-primary" : "" },
    { label: "Pool", value: `x${pool.toFixed(2)}`, tone: "" },
    { label: "Est. / hour", value: rate > 0 ? `${formatGug(rate, 2)}` : "—", tone: "text-[#FBBF24]" },
  ];

  const stakeButton = (
    <Button
      size="sm"
      onClick={onStake}
      disabled={active}
      variant={active ? "secondary" : "default"}
      className={cn(layout === "grid" && "w-full")}
    >
      {active ? <Check /> : <Pickaxe />}
      {active ? "Mining here" : "Stake to Mine Here"}
    </Button>
  );

  const header = (
    <div className="min-w-0">
      <div className="flex items-center gap-2">
        <span className="size-2.5 shrink-0 rounded-full" style={{ background: cavern.color, boxShadow: `0 0 8px ${cavern.color}` }} />
        <h3 className="truncate font-semibold">{vein.name}</h3>
      </div>
      <p className="truncate text-xs text-muted-foreground">
        {cavern.name} · {vein.biome}
      </p>
      <p className="truncate text-xs text-muted-foreground">
        Owner <span className="text-foreground">{vein.owner}</span>
      </p>
    </div>
  );

  const chips = (
    <div className="flex flex-wrap items-center gap-1.5">
      <Badge variant="secondary" className="gap-1">
        <Users className="size-3" /> {vein.miners}
      </Badge>
      {tooHard && (
        <Badge variant="destructive" className="gap-1">
          <Shield className="size-3" /> Needs {cavern.minPower} power
        </Badge>
      )}
    </div>
  );

  const statList = (
    <dl className={cn("grid grid-cols-3 gap-2", layout === "list" && "sm:w-72")}>
      {stats.map((s) => (
        <div key={s.label} className="rounded-lg bg-muted/60 px-2 py-1.5">
          <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.label}</dt>
          <dd className={cn("truncate font-mono text-sm font-semibold", s.tone)}>{s.value}</dd>
        </div>
      ))}
    </dl>
  );

  const frame = cn(
    "rounded-xl border bg-card/80 p-3 transition-colors hover:bg-card",
    active ? "border-primary/60" : "border-border",
  );

  if (layout === "list") {
    return (
      <div className={cn(frame, "flex flex-col gap-3 sm:flex-row sm:items-center")}>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          {header}
          {chips}
        </div>
        {statList}
        <div className="sm:w-48">{stakeButton}</div>
      </div>
    );
  }

  return (
    <div className={cn(frame, "flex flex-col gap-3")}>
      {header}
      {chips}
      {statList}
      <div className="mt-auto">{stakeButton}</div>
    </div>
  );
}
