import { Link } from "@tanstack/react-router";
import { Gauge, Landmark, Map as MapIcon, Mountain, Percent, Shield, User } from "lucide-react";
import GamePanel from "@/components/game/game-panel.tsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select.tsx";
import { CAVERNS, getCavern, getVein, VEINS } from "@/lib/game/caverns.ts";
import { gameActions } from "@/lib/game/store.ts";
import type { GameState } from "@/lib/game/types.ts";

const VEIN_ITEMS = Object.fromEntries(VEINS.map((v) => [v.id, v.name]));

export default function VeinInfoPanel({ game, power }: { game: GameState; power: number }) {
  const vein = getVein(game.activeVeinId);
  const cavern = getCavern(vein.cavernId);
  const tooHard = power < cavern.minPower;
  const rows = [
    { icon: Mountain, label: "Cavern", value: cavern.name },
    { icon: Landmark, label: "Biome", value: vein.biome },
    { icon: User, label: "Landowner", value: vein.owner },
    { icon: Percent, label: "Landowner tax", value: `${Math.round(vein.taxRate * 100)}%` },
    { icon: Gauge, label: "Cavern pool", value: `x${(cavern.poolMultiplier * vein.yieldMultiplier).toFixed(2)}` },
    ...(cavern.minPower > 0 ? [{ icon: Shield, label: "Hardness", value: `${cavern.minPower} power` }] : []),
  ];

  return (
    <GamePanel
      title="Selected Vein"
      subtitle="Where your goblin is digging"
      action={
        <Link
          to="/caverns"
          search={{ cavern: cavern.id }}
          className="flex cursor-pointer items-center gap-1 text-xs text-[#FBBF24] hover:underline"
        >
          <MapIcon className="size-3.5" /> Browse veins
        </Link>
      }
    >
      <Select
        items={VEIN_ITEMS}
        value={vein.id}
        onValueChange={(value) => {
          if (value) gameActions.setActiveVein(value);
        }}
      >
        <SelectTrigger className="mb-3 w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {CAVERNS.map((c) =>
            VEINS.filter((v) => v.cavernId === c.id).map((v) => (
              <SelectItem key={v.id} value={v.id}>
                <span className="size-2 rounded-full" style={{ background: c.color }} />
                {v.name}
              </SelectItem>
            )),
          )}
        </SelectContent>
      </Select>
      <div
        className="mb-3 rounded-lg px-3 py-2 text-xs"
        style={{ background: `${cavern.color}18`, color: cavern.color }}
      >
        {cavern.tagline}
      </div>
      <dl className="space-y-1.5">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between gap-2 text-sm">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <r.icon className="size-3.5" /> {r.label}
            </dt>
            <dd className="truncate text-right font-medium">{r.value}</dd>
          </div>
        ))}
      </dl>
      {tooHard && (
        <p className="mt-3 rounded-lg bg-destructive/15 px-3 py-2 text-xs text-destructive">
          Your loadout has {power} power. This rock needs {cavern.minPower}, so yields drop by 80%.
        </p>
      )}
    </GamePanel>
  );
}
