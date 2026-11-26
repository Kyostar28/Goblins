import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu.tsx";
import ToolCard from "@/components/game/tool-card.tsx";
import GamePanel from "@/components/game/game-panel.tsx";
import { gameActions } from "@/lib/game/store.ts";
import { getTemplate, RARITY_META } from "@/lib/game/tools.ts";
import type { GameState } from "@/lib/game/types.ts";

const SLOTS = [0, 1, 2] as const;

export default function LoadoutPanel({ game }: { game: GameState }) {
  const equipped = new Set(game.loadout);
  const spare = game.tools.filter((t) => !equipped.has(t.uid));

  return (
    <GamePanel title="Tool Loadout" subtitle="3 slots · stats stack">
      <div className="grid gap-2.5">
        {SLOTS.map((slot) => {
          const uid = game.loadout[slot];
          const owned = uid ? game.tools.find((t) => t.uid === uid) : undefined;
          return (
            <div key={slot} className="relative rounded-xl border border-border bg-muted/40 p-3">
              {owned ? (
                <>
                  <ToolCard owned={owned} tpl={getTemplate(owned.templateId)} />
                  <Button
                    size="icon-xs"
                    variant="ghost"
                    aria-label="Unequip"
                    className="absolute top-2 right-2"
                    onClick={() => gameActions.equip(slot, null)}
                  >
                    <X />
                  </Button>
                </>
              ) : (
                <DropdownMenu>
                  <DropdownMenuTrigger
                    disabled={spare.length === 0}
                    render={
                      <button
                        type="button"
                        className="flex h-[92px] w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border text-sm text-muted-foreground transition-colors hover:border-[#FBBF24]/60 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60"
                      />
                    }
                  >
                    <Plus className="size-5" />
                    {spare.length === 0 ? "No spare tools" : `Slot ${slot + 1}: equip a tool`}
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-64">
                    <DropdownMenuLabel>Your spare tools</DropdownMenuLabel>
                    {spare.map((t) => {
                      const tpl = getTemplate(t.templateId);
                      return (
                        <DropdownMenuItem key={t.uid} onClick={() => gameActions.equip(slot, t.uid)} className="cursor-pointer justify-between">
                          <span className="truncate" style={{ color: RARITY_META[tpl.rarity].color }}>
                            {tpl.name}
                          </span>
                          <span className="font-mono text-xs text-muted-foreground">{t.durability}%</span>
                        </DropdownMenuItem>
                      );
                    })}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          );
        })}
      </div>
    </GamePanel>
  );
}
