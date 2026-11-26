import { Clock, Clover, Hammer, Pickaxe, Shovel, Bomb, Cog, Lamp, type LucideIcon } from "lucide-react";
import { Progress } from "@/components/ui/progress.tsx";
import { RARITY_META, TOOL_KIND_LABEL } from "@/lib/game/tools.ts";
import type { OwnedTool, ToolKind, ToolTemplate } from "@/lib/game/types.ts";
import { cn } from "@/lib/utils.ts";

const TOOL_ICONS: Record<ToolKind, LucideIcon> = {
  pickaxe: Pickaxe,
  shovel: Shovel,
  drill: Cog,
  dynamite: Bomb,
  lantern: Lamp,
};

type Props = {
  owned: OwnedTool;
  tpl: ToolTemplate;
  compact?: boolean;
  className?: string;
};

export default function ToolCard({ owned, tpl, compact, className }: Props) {
  const Icon = TOOL_ICONS[tpl.kind];
  const rarity = RARITY_META[tpl.rarity];
  const broken = owned.durability <= 0;
  const stats = [
    { icon: Hammer, label: "Power", value: tpl.power },
    { icon: Clover, label: "Luck", value: `${tpl.luck}%` },
    { icon: Clock, label: "CD", value: `${tpl.cooldownSec}s` },
  ];
  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <div className="flex items-center gap-2.5">
        <div
          className="flex size-10 shrink-0 items-center justify-center rounded-lg"
          style={{ background: `${rarity.color}22`, color: rarity.color, boxShadow: `0 0 14px ${rarity.color}33` }}
        >
          <Icon className="size-5" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{tpl.name}</div>
          <div className="text-xs" style={{ color: rarity.color }}>
            {rarity.label} {TOOL_KIND_LABEL[tpl.kind]}
          </div>
        </div>
      </div>
      {!compact && (
        <div className="grid grid-cols-3 gap-1">
          {stats.map((s) => (
            <div key={s.label} className="flex items-center gap-1 rounded-md bg-background/60 px-1.5 py-1 text-[11px]">
              <s.icon className="size-3 text-muted-foreground" />
              <span className="font-mono">{s.value}</span>
            </div>
          ))}
        </div>
      )}
      <div className="space-y-1">
        <div className="flex justify-between text-[11px] text-muted-foreground">
          <span>{broken ? "Broken: repair at the Forge" : "Durability"}</span>
          <span className="font-mono">{owned.durability}%</span>
        </div>
        <Progress
          value={owned.durability}
          className={cn("h-1.5", owned.durability < 25 && "[&_[data-slot=progress-indicator]]:bg-destructive")}
        />
      </div>
    </div>
  );
}
