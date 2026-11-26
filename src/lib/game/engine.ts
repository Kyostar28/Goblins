import { getCavern, getVein } from "./caverns.ts";
import { getTemplate, RARITIES, TOOL_TEMPLATES } from "./tools.ts";
import type { GameState, MineRecord, OwnedTool, Rarity, ToolTemplate } from "./types.ts";

/** $GUG is stored as integer grains to avoid float drift. */
export const GRAINS_PER_GUG = 10_000;
export const CRIT_MULTIPLIER = 1.25;
/** Base gross $GUG per point of mining power. */
const GUG_PER_POWER = 0.04;
/** Rock hardness penalty when below a cavern's required power. */
const TOO_HARD_MULTIPLIER = 0.2;
export const MAX_LOG = 30;

export type Rng = () => number;

export function formatGug(grains: number, digits = 4): string {
  return (grains / GRAINS_PER_GUG).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: digits,
  });
}

export function equippedTools(state: GameState): Array<{ owned: OwnedTool; tpl: ToolTemplate }> {
  const result: Array<{ owned: OwnedTool; tpl: ToolTemplate }> = [];
  for (const uid of state.loadout) {
    if (!uid) continue;
    const owned = state.tools.find((t) => t.uid === uid);
    if (owned) result.push({ owned, tpl: getTemplate(owned.templateId) });
  }
  return result;
}

/** Stats from usable (non-broken) equipped tools only. */
export function loadoutStats(state: GameState) {
  const usable = equippedTools(state).filter((t) => t.owned.durability > 0);
  const vein = getVein(state.activeVeinId);
  const cavern = getCavern(vein.cavernId);
  const power = usable.reduce((s, t) => s + t.tpl.power, 0);
  const luck = usable.reduce((s, t) => s + t.tpl.luck, 0);
  const baseCooldown = usable.reduce((s, t) => s + t.tpl.cooldownSec, 0);
  const cooldownSec = Math.max(5, Math.round(baseCooldown * cavern.cooldownMultiplier));
  return { power, luck, cooldownSec, usableCount: usable.length, vein, cavern };
}

/** Expected gross $GUG per hour in grains, assuming no crits. */
export function hourlyRate(state: GameState): number {
  const s = loadoutStats(state);
  if (s.usableCount === 0) return 0;
  const perMine = grossGrains(state, false, 1);
  const net = perMine - Math.round(perMine * s.vein.taxRate);
  return Math.round(net * (3600 / s.cooldownSec));
}

/** Expected net $GUG per hour (grains) if the current loadout dug at another vein. */
export function hourlyRateAt(state: GameState, veinId: string): number {
  return hourlyRate({ ...state, activeVeinId: veinId });
}

function grossGrains(state: GameState, critical: boolean, swing: number): number {
  const s = loadoutStats(state);
  const hardness = s.power < s.cavern.minPower ? TOO_HARD_MULTIPLIER : 1;
  const gug =
    s.power *
    GUG_PER_POWER *
    s.cavern.goldMultiplier *
    s.cavern.poolMultiplier *
    s.vein.yieldMultiplier *
    swing *
    hardness *
    (critical ? CRIT_MULTIPLIER : 1);
  return Math.max(0, Math.round(gug * GRAINS_PER_GUG));
}

function rollLootRarity(rng: Rng, luckFactor: number): Rarity {
  // Rarer tiers become likelier with luck, but mythic stays scarce.
  const weights = [80, 15 * luckFactor, 4 * luckFactor, 1 * luckFactor];
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < RARITIES.length; i++) {
    r -= weights[i];
    if (r <= 0) return RARITIES[i];
  }
  return "common";
}

export type MineError = "no-wallet" | "no-tools" | "cooldown";

export function canMine(state: GameState, now: number): MineError | null {
  if (!state.wallet) return "no-wallet";
  if (loadoutStats(state).usableCount === 0) return "no-tools";
  if (state.cooldownUntil && Date.parse(state.cooldownUntil) > now) return "cooldown";
  return null;
}

/**
 * Resolves one mining action. Pure: returns the next state and the record,
 * so the whole economy is deterministic under a seeded rng.
 */
export function resolveMine(
  state: GameState,
  opts: { critical: boolean; now: number; rng: Rng },
): { state: GameState; record: MineRecord } {
  const error = canMine(state, opts.now);
  if (error) throw new Error(`Cannot mine: ${error}`);
  const { rng, now, critical } = opts;
  const s = loadoutStats(state);

  const swing = 1 + (rng() * 2 - 1) * s.cavern.volatility;
  const gross = grossGrains(state, critical, swing);
  const tax = Math.round(gross * s.vein.taxRate);
  const net = gross - tax;

  const luckFactor = 1 + s.luck / 20;
  const gems = rng() < Math.min(0.9, 0.25 * luckFactor) ? 1 + Math.floor(rng() * 3 * luckFactor) : 0;
  const scrap = 1 + Math.floor(rng() * 3);
  const relics = rng() < Math.min(0.5, 0.03 * s.cavern.relicMultiplier * luckFactor) ? 1 : 0;

  const nftChance = Math.min(0.35, (s.luck / 100) * s.cavern.nftLuckMultiplier);
  let lootTemplateId: string | null = null;
  if (rng() < nftChance) {
    const rarity = rollLootRarity(rng, luckFactor);
    const pool = TOOL_TEMPLATES.filter((t) => t.rarity === rarity);
    lootTemplateId = pool[Math.floor(rng() * pool.length)].id;
  }

  const nowIso = new Date(now).toISOString();
  const equipped = new Set(state.loadout.filter((u): u is string => u !== null));
  const tools = state.tools.map((t) =>
    equipped.has(t.uid) && t.durability > 0
      ? { ...t, durability: Math.max(0, t.durability - (1 + Math.floor(rng() * 3))) }
      : t,
  );
  if (lootTemplateId) {
    tools.push({
      uid: `t-${now.toString(36)}-${Math.floor(rng() * 1e6).toString(36)}`,
      templateId: lootTemplateId,
      durability: 100,
      acquiredAt: nowIso,
    });
  }

  const record: MineRecord = {
    at: nowIso,
    veinId: s.vein.id,
    gross,
    tax,
    net,
    gems,
    scrap,
    relics,
    critical,
    tooHard: s.power < s.cavern.minPower,
    lootTemplateId,
  };

  return {
    record,
    state: {
      ...state,
      gug: state.gug + net,
      gems: state.gems + gems,
      scrap: state.scrap + scrap,
      relics: state.relics + relics,
      tools,
      cooldownUntil: new Date(now + s.cooldownSec * 1000).toISOString(),
      log: [record, ...state.log].slice(0, MAX_LOG),
      totalMined: state.totalMined + net,
      totalMines: state.totalMines + 1,
    },
  };
}
