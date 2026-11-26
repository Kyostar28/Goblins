import { formatDistanceToNowStrict } from "date-fns";
import { Sparkles, Zap } from "lucide-react";
import GamePanel from "@/components/game/game-panel.tsx";
import { formatGug } from "@/lib/game/engine.ts";
import { getVein } from "@/lib/game/caverns.ts";
import { getTemplate, RARITY_META } from "@/lib/game/tools.ts";
import type { MineRecord } from "@/lib/game/types.ts";

export default function MiningLog({ log, now }: { log: MineRecord[]; now: number }) {
  return (
    <GamePanel title="Dig Log" subtitle="Your latest strikes">
      {log.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">No digs yet. Swing that pickaxe!</p>
      ) : (
        <ul className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
          {log.slice(0, 12).map((r) => {
            const loot = r.lootTemplateId ? getTemplate(r.lootTemplateId) : null;
            return (
              <li key={r.at} className="flex items-center justify-between gap-2 rounded-lg bg-muted/40 px-2.5 py-1.5 text-xs">
                <div className="min-w-0">
                  <div className="flex items-center gap-1 truncate font-medium">
                    {r.critical && <Zap className="size-3 shrink-0 text-[#FBBF24]" />}
                    <span className="truncate">{getVein(r.veinId).name}</span>
                  </div>
                  <div className="truncate text-muted-foreground">
                    {now > 0 ? formatDistanceToNowStrict(new Date(r.at), { addSuffix: true }) : "\u00A0"}
                    {loot && (
                      <span className="ml-1.5 inline-flex items-center gap-0.5" style={{ color: RARITY_META[loot.rarity].color }}>
                        <Sparkles className="size-3" /> {loot.name}
                      </span>
                    )}
                  </div>
                </div>
                <span className="shrink-0 font-mono font-semibold text-[#10B981]">+{formatGug(r.net, 3)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </GamePanel>
  );
}
