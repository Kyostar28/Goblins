import { Coins, Gauge, Package, Pickaxe } from "lucide-react";
import { formatGug, hourlyRate } from "@/lib/game/engine.ts";
import type { GameState } from "@/lib/game/types.ts";

/** Quick stats strip: daily rate, balance, inventory, lifetime digs. */
export default function StatsStrip({ game }: { game: GameState }) {
  const perHour = hourlyRate(game);
  const stats = [
    { icon: Gauge, label: "Daily mining rate", value: `${formatGug(perHour * 24, 2)}`, unit: "$GUG/day", color: "#10B981" },
    { icon: Coins, label: "$GUG balance", value: formatGug(game.gug, 2), unit: "$GUG", color: "#FBBF24" },
    { icon: Package, label: "Tool inventory", value: String(game.tools.length), unit: "tools", color: "#8B5CF6" },
    { icon: Pickaxe, label: "Lifetime digs", value: String(game.totalMines), unit: `${formatGug(game.totalMined, 2)} mined`, color: "#22D3EE" },
  ];
  return (
    <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="flex items-center gap-3 rounded-xl border border-border bg-card/80 p-3">
          <div
            className="flex size-9 shrink-0 items-center justify-center rounded-lg"
            style={{ background: `${s.color}1F`, color: s.color }}
          >
            <s.icon className="size-4.5" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-[11px] uppercase tracking-wider text-muted-foreground">{s.label}</div>
            <div className="truncate font-mono text-base font-semibold">{s.value}</div>
            <div className="truncate text-[11px] text-muted-foreground">{s.unit}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
