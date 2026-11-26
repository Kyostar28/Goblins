import { describe, expect, it } from "vitest";
import { createInitialState } from "./store.ts";
import { canMine, CRIT_MULTIPLIER, GRAINS_PER_GUG, loadoutStats, resolveMine } from "./engine.ts";
import type { GameState } from "./types.ts";
import { isInSweetSpot } from "./skill-check.ts";

const NOW = Date.parse("2026-11-26T12:00:00Z");

function seq(values: number[]) {
  let i = 0;
  return () => values[i++ % values.length];
}

function ready(overrides: Partial<GameState> = {}): GameState {
  return {
    ...createInitialState(),
    wallet: { address: "0xabc", mode: "demo", connectedAt: new Date(NOW).toISOString() },
    gug: 50 * GRAINS_PER_GUG,
    tools: [
      { uid: "a", templateId: "pickaxe-common", durability: 100, acquiredAt: "" },
      { uid: "b", templateId: "shovel-common", durability: 100, acquiredAt: "" },
    ],
    loadout: ["a", "b", null],
    activeVeinId: "v-phos-1",
    ...overrides,
  };
}

// rng 0.5 => zero volatility swing; 0.99 => no gems/relics/loot.
const neutral = seq([0.5, 0.99, 0.5, 0.99, 0.99, 0.5, 0.5]);

describe("canMine", () => {
  it("requires a wallet", () => {
    expect(canMine(ready({ wallet: null }), NOW)).toBe("no-wallet");
  });
  it("blocks broken tools", () => {
    const s = ready();
    s.tools = s.tools.map((t) => ({ ...t, durability: 0 }));
    expect(canMine(s, NOW)).toBe("no-tools");
  });
  it("blocks during cooldown", () => {
    expect(canMine(ready({ cooldownUntil: new Date(NOW + 1000).toISOString() }), NOW)).toBe("cooldown");
  });
});

describe("resolveMine", () => {
  it("deducts the landowner tax and credits net", () => {
    const s = ready();
    const { state, record } = resolveMine(s, { critical: false, now: NOW, rng: neutral });
    expect(record.tax).toBe(Math.round(record.gross * 0.05));
    expect(record.net).toBe(record.gross - record.tax);
    expect(state.gug).toBe(s.gug + record.net);
  });

  it("applies the critical multiplier", () => {
    const normal = resolveMine(ready(), { critical: false, now: NOW, rng: seq([0.5, 0.99, 0.5, 0.99, 0.99]) });
    const crit = resolveMine(ready(), { critical: true, now: NOW, rng: seq([0.5, 0.99, 0.5, 0.99, 0.99]) });
    expect(crit.record.gross).toBeCloseTo(normal.record.gross * CRIT_MULTIPLIER, -1);
  });

  it("wears equipped tools by 1-3 and sets cooldown", () => {
    const { state } = resolveMine(ready(), { critical: false, now: NOW, rng: neutral });
    for (const t of state.tools) {
      expect(t.durability).toBeGreaterThanOrEqual(97);
      expect(t.durability).toBeLessThanOrEqual(99);
    }
    const cd = loadoutStats(ready()).cooldownSec;
    expect(state.cooldownUntil).toBe(new Date(NOW + cd * 1000).toISOString());
  });

  it("penalises yield when the cavern is too hard", () => {
    const soft = resolveMine(ready({ activeVeinId: "v-obs-1" }), { critical: false, now: NOW, rng: neutral });
    expect(soft.record.tooHard).toBe(true);
  });

  it("refuses to mine on cooldown", () => {
    const s = ready({ cooldownUntil: new Date(NOW + 5000).toISOString() });
    expect(() => resolveMine(s, { critical: false, now: NOW, rng: neutral })).toThrow();
  });
});

describe("isInSweetSpot", () => {
  it("handles wrap-around angles", () => {
    expect(isInSweetSpot(100 + 360, { start: 90, width: 38 })).toBe(true);
    expect(isInSweetSpot(80, { start: 90, width: 38 })).toBe(false);
    expect(isInSweetSpot(128, { start: 90, width: 38 })).toBe(true);
  });
});
