import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Coins, Gem, Landmark, Package, Scroll, Sparkles, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog.tsx";
import { formatGug } from "@/lib/game/engine.ts";
import { getVein } from "@/lib/game/caverns.ts";
import { getTemplate, RARITY_META, TOOL_TEMPLATES } from "@/lib/game/tools.ts";
import type { MineRecord } from "@/lib/game/types.ts";
import { cn } from "@/lib/utils.ts";

type Props = {
  record: MineRecord | null;
  onClose: () => void;
};

const ease = [0.22, 1, 0.36, 1] as const;

export default function RewardModal({ record, onClose }: Props) {
  return (
    <Dialog open={record !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="border border-accent bg-card sm:max-w-md">
        {record && <RewardBody record={record} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

function RewardBody({ record, onClose }: { record: MineRecord; onClose: () => void }) {
  const vein = getVein(record.veinId);
  const rows = [
    { icon: Coins, label: "Gold extracted", value: `${formatGug(record.gross)} $GUG`, tone: "text-[#FBBF24]" },
    {
      icon: Landmark,
      label: `Landowner fee (${Math.round(vein.taxRate * 100)}% to ${vein.owner})`,
      value: `-${formatGug(record.tax)} $GUG`,
      tone: "text-destructive",
    },
    { icon: Gem, label: "Gem shards", value: `+${record.gems}`, tone: "text-[#8B5CF6]" },
    { icon: Wrench, label: "Scrap iron", value: `+${record.scrap}`, tone: "text-muted-foreground" },
    ...(record.relics > 0
      ? [{ icon: Scroll, label: "Ancient relic", value: `+${record.relics}`, tone: "text-[#22D3EE]" }]
      : []),
  ];

  return (
    <>
      <DialogHeader>
        <DialogTitle className="font-display text-2xl tracking-wide text-[#FBBF24]">
          {record.critical ? "¡Golpe Crítico!" : "¡Veta picada!"}
        </DialogTitle>
        <DialogDescription>
          {record.tooHard
            ? "The rock was too hard for your tools. Equip more power for this cavern."
            : record.critical
              ? "You struck the crack dead on: 1.25x yield."
              : `Mined at ${vein.name}.`}
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-2">
        {rows.map((row, i) => (
          <motion.div
            key={row.label}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.08 * i, duration: 0.35, ease }}
            className="flex items-center justify-between gap-3 rounded-lg bg-muted/60 px-3 py-2"
          >
            <span className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
              <row.icon className="size-4 shrink-0" />
              <span className="truncate">{row.label}</span>
            </span>
            <span className={cn("shrink-0 font-mono text-sm font-semibold", row.tone)}>{row.value}</span>
          </motion.div>
        ))}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.08 * rows.length, duration: 0.4, ease }}
          className="flex items-center justify-between rounded-lg border border-[#10B981]/40 bg-[#10B981]/10 px-3 py-3"
        >
          <span className="font-display text-lg tracking-wide">Net gain</span>
          <span className="font-mono text-xl font-bold text-[#10B981]">+{formatGug(record.net)} $GUG</span>
        </motion.div>
      </div>

      <LootRoll lootId={record.lootTemplateId} />

      <Button onClick={onClose} className="h-11 font-display text-base tracking-wide">
        Back to the vein
      </Button>
    </>
  );
}

/** Slot-machine style reel of tool names that lands on the drop (or nothing). */
function LootRoll({ lootId }: { lootId: string | null }) {
  const [tick, setTick] = useState(0);
  const total = 14;
  useEffect(() => {
    if (tick >= total) return;
    const id = window.setTimeout(() => setTick((t) => t + 1), 40 + tick * 14);
    return () => window.clearTimeout(id);
  }, [tick]);

  const settled = tick >= total;
  const reelName = TOOL_TEMPLATES[(tick * 7) % TOOL_TEMPLATES.length].name;
  const loot = lootId ? getTemplate(lootId) : null;
  const color = settled && loot ? RARITY_META[loot.rarity].color : "#A39E93";

  return (
    <div
      className="relative overflow-hidden rounded-xl border px-4 py-3 text-center"
      style={{ borderColor: `${color}66`, background: `${color}14` }}
    >
      <div className="mb-1 flex items-center justify-center gap-1.5 text-xs uppercase tracking-widest text-muted-foreground">
        <Package className="size-3.5" /> NFT loot roll
      </div>
      {!settled ? (
        <div className="font-display text-lg text-muted-foreground blur-[0.5px]">{reelName}</div>
      ) : loot ? (
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 14 }}>
          <div className="flex items-center justify-center gap-2 font-display text-xl" style={{ color }}>
            <Sparkles className="size-5" /> {loot.name}
          </div>
          <div className="text-xs text-muted-foreground">
            {RARITY_META[loot.rarity].label} · added to your inventory
          </div>
        </motion.div>
      ) : (
        <div className="font-display text-lg text-muted-foreground">No drop this time</div>
      )}
    </div>
  );
}
