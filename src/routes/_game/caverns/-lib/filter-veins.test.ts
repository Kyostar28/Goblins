import { describe, expect, it } from "vitest";
import { VEINS } from "@/lib/game/caverns.ts";
import type { Vein } from "@/lib/game/types.ts";
import { filterVeins, isVeinSort, type VeinFilters } from "./filter-veins.ts";

const base: VeinFilters = { query: "", cavern: "all", biome: "all", sort: "name" };
const noRate = () => 0;

describe("filterVeins", () => {
  it("returns every vein with no filters", () => {
    expect(filterVeins(VEINS, base, noRate)).toHaveLength(VEINS.length);
  });

  it("combines cavern, biome and text filters", () => {
    const out = filterVeins(VEINS, { ...base, cavern: "dragon-rift", biome: "Magma Flow" }, noRate);
    expect(out.length).toBeGreaterThan(0);
    expect(out.every((v) => v.cavernId === "dragon-rift" && v.biome === "Magma Flow")).toBe(true);
  });

  it("searches owner names case-insensitively", () => {
    const out = filterVeins(VEINS, { ...base, query: "  NIBBLY " }, noRate);
    expect(out.map((v) => v.id)).toEqual(["v-phos-1"]);
  });

  it("sorts by lowest tax and by highest yield rate", () => {
    const byTax = filterVeins(VEINS, { ...base, sort: "tax" }, noRate);
    for (let i = 1; i < byTax.length; i++) expect(byTax[i].taxRate).toBeGreaterThanOrEqual(byTax[i - 1].taxRate);

    const rate = (v: Vein) => (v.id === "v-obs-3" ? 999 : 1);
    expect(filterVeins(VEINS, { ...base, sort: "yield" }, rate)[0].id).toBe("v-obs-3");
  });

  it("does not mutate the input list", () => {
    const copy = [...VEINS];
    filterVeins(VEINS, { ...base, sort: "miners" }, noRate);
    expect(VEINS).toEqual(copy);
  });
});

describe("isVeinSort", () => {
  it("accepts known sorts only", () => {
    expect(isVeinSort("tax")).toBe(true);
    expect(isVeinSort("price")).toBe(false);
  });
});
