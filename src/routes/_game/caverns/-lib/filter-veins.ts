import type { CavernId, Vein } from "@/lib/game/types.ts";

export type VeinSort = "yield" | "tax" | "miners" | "name";

export type VeinFilters = {
  query: string;
  cavern: CavernId | "all";
  biome: string;
  sort: VeinSort;
};

export const SORT_LABELS: Record<VeinSort, string> = {
  yield: "Highest yield",
  tax: "Lowest tax",
  miners: "Most miners",
  name: "Name",
};

export function isVeinSort(value: string): value is VeinSort {
  return value in SORT_LABELS;
}

/** Filters and sorts veins. `rate` gives the estimated hourly yield per vein. */
export function filterVeins(veins: Vein[], f: VeinFilters, rate: (v: Vein) => number): Vein[] {
  const q = f.query.trim().toLowerCase();
  const list = veins.filter(
    (v) =>
      (f.cavern === "all" || v.cavernId === f.cavern) &&
      (f.biome === "all" || v.biome === f.biome) &&
      (!q || [v.name, v.owner, v.biome].some((s) => s.toLowerCase().includes(q))),
  );
  const by: Record<VeinSort, (a: Vein, b: Vein) => number> = {
    // Ties (e.g. no loadout yet) fall back to the vein's own multiplier after tax.
    yield: (a, b) =>
      rate(b) - rate(a) || b.yieldMultiplier * (1 - b.taxRate) - a.yieldMultiplier * (1 - a.taxRate),
    tax: (a, b) => a.taxRate - b.taxRate,
    miners: (a, b) => b.miners - a.miners,
    name: (a, b) => a.name.localeCompare(b.name),
  };
  return [...list].sort(by[f.sort]);
}
