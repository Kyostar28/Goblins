import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button.tsx";
import { useNow } from "@/hooks/use-now.ts";
import { useOpenWallet } from "@/hooks/use-open-wallet.ts";
import { useSfx } from "@/hooks/use-sfx.ts";
import { canMine, equippedTools, loadoutStats } from "@/lib/game/engine.ts";
import { gameActions, useGame } from "@/lib/game/store.ts";
import { RARITY_META, getTemplate } from "@/lib/game/tools.ts";
import type { MineRecord, Rarity } from "@/lib/game/types.ts";
import LoadoutPanel from "./-components/loadout-panel.tsx";
import MineButton from "./-components/mine-button.tsx";
import MiningLog from "./-components/mining-log.tsx";
import MiningViewport from "./-components/mining-viewport.tsx";
import RewardModal from "./-components/reward-modal.tsx";
import SkillCheck from "./-components/skill-check.tsx";
import StatsStrip from "./-components/stats-strip.tsx";
import VeinInfoPanel from "./-components/vein-info-panel.tsx";

export const Route = createFileRoute("/_game/mine/")({
  head: () => ({
    meta: [
      { title: "Mining Bay · Goblin Deep Mines" },
      { name: "description", content: "La Veta Principal: equip your tools, strike the crystal vein and haul $GUG." },
    ],
  }),
  component: MiningBay,
});

const RARITY_RANK: Record<Rarity, number> = { common: 0, refined: 1, enamelled: 2, mythic: 3 };

function MiningBay() {
  const game = useGame();
  const now = useNow(200);
  const openWallet = useOpenWallet();
  const play = useSfx();
  const [checking, setChecking] = useState(false);
  const [swingCount, setSwingCount] = useState(0);
  const [reward, setReward] = useState<MineRecord | null>(null);

  const stats = loadoutStats(game);
  const error = now === 0 ? "no-wallet" : canMine(game, now);
  const cooldownEnd = game.cooldownUntil ? Date.parse(game.cooldownUntil) : 0;
  const remainingMs = Math.max(0, cooldownEnd - now);
  const disabledReason =
    error === "no-wallet" ? "Connect a wallet to start mining" : error === "no-tools" ? "Equip a working tool first" : null;

  // The 3D pickaxe glows with the best equipped tool's rarity.
  const best = equippedTools(game)
    .map((t) => t.tpl.rarity)
    .sort((a, b) => RARITY_RANK[b] - RARITY_RANK[a])[0];
  const toolColor = RARITY_META[best ?? "common"].color;

  const startMine = () => {
    if (canMine(game, Date.now())) return;
    play("clink");
    setChecking(true);
  };

  const resolve = (hit: boolean) => {
    setChecking(false);
    setSwingCount((c) => c + 1);
    try {
      const record = gameActions.mine(hit);
      window.setTimeout(() => {
        play("crunch");
        if (hit) play("crit");
        const loot = record.lootTemplateId ? getTemplate(record.lootTemplateId) : null;
        if (loot && loot.rarity !== "common") play("chuckle");
        else if (record.relics > 0) play("chuckle");
        setReward(record);
      }, 450);
    } catch {
      play("grunt");
      toast.error("Your goblin couldn't swing. Check your tools and cooldown.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-[#F59E0B]">La Veta Principal</p>
          <h1 className="font-display text-3xl tracking-wide sm:text-4xl">Central Mining Bay</h1>
        </div>
        {!game.wallet && now > 0 && (
          <Button onClick={openWallet} className="self-start sm:self-auto">
            <Wallet /> Connect to claim your starter pack
          </Button>
        )}
      </div>

      <StatsStrip game={game} />

      <div className="grid gap-4 lg:grid-cols-[300px_1fr_300px]">
        <div className="order-2 lg:order-1">
          <LoadoutPanel game={game} />
        </div>

        <div className="order-1 space-y-4 lg:order-2">
          <div className="relative">
            <MiningViewport swingCount={swingCount} crystalColor={stats.cavern.color} toolColor={toolColor} />
            <AnimatePresence>
              {checking && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-black/55 backdrop-blur-[2px]"
                >
                  <motion.div initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 18 }}>
                    <SkillCheck accent={stats.cavern.color} onResolve={resolve} />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card/70 p-4 sm:flex-row sm:justify-around">
            <MineButton
              remainingMs={remainingMs}
              totalMs={stats.cooldownSec * 1000}
              disabledReason={checking ? "Strike!" : disabledReason}
              onMine={startMine}
            />
            <dl className="grid grid-cols-3 gap-3 text-center sm:grid-cols-1 sm:text-left">
              {[
                { label: "Mining power", value: stats.power },
                { label: "Crystal luck", value: `${stats.luck.toFixed(1)}%` },
                { label: "Cooldown", value: `${stats.cooldownSec}s` },
              ].map((s) => (
                <div key={s.label}>
                  <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">{s.label}</dt>
                  <dd className="font-mono text-xl font-semibold">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="order-3 space-y-4">
          <VeinInfoPanel game={game} power={stats.power} />
          <MiningLog log={game.log} now={now} />
        </div>
      </div>

      <RewardModal record={reward} onClose={() => setReward(null)} />
    </div>
  );
}
