import type { Cavern, CavernId, Vein } from "./types.ts";

const art = (id: string) => `https://hercules-cdn.com/cdn-cgi/image/w=1024,quality=80,fit=scale-down,format=auto/${id}`;

export const CAVERNS: Cavern[] = [
  {
    id: "sulfur-abyss",
    name: "El Abismo de Azufre",
    englishName: "The Sulfur Abyss",
    tagline: "Rich gold seams, slow to recover.",
    goldMultiplier: 1.6,
    cooldownMultiplier: 1.5,
    nftLuckMultiplier: 0.8,
    relicMultiplier: 0.8,
    volatility: 0.15,
    minPower: 0,
    poolMultiplier: 1.1,
    color: "#F59E0B",
    image: art("file_CN6XL1eLu6yvcEflPJjd9voU"),
    traits: ["High Gold", "High Cooldown"],
  },
  {
    id: "mithril-trench",
    name: "La Fosa de Mithril",
    englishName: "The Mithril Trench",
    tagline: "Balanced yields, generous tool drops.",
    goldMultiplier: 1,
    cooldownMultiplier: 1,
    nftLuckMultiplier: 1.8,
    relicMultiplier: 1,
    volatility: 0.1,
    minPower: 0,
    poolMultiplier: 1,
    color: "#22D3EE",
    image: art("file_eaCKqfF7rQllbpxFTPIQXMOb"),
    traits: ["Balanced", "High NFT Luck"],
  },
  {
    id: "dragon-rift",
    name: "La Grieta del Dragón",
    englishName: "The Dragon Rift",
    tagline: "Magma biomes. Huge swings, both ways.",
    goldMultiplier: 1.3,
    cooldownMultiplier: 1.1,
    nftLuckMultiplier: 1.2,
    relicMultiplier: 1.2,
    volatility: 0.6,
    minPower: 0,
    poolMultiplier: 1.05,
    color: "#EF4444",
    image: art("file_NgOOqGx90mS2YyIGb4i5HZpU"),
    traits: ["Dangerous", "Volatile Yields"],
  },
  {
    id: "phosphor-dome",
    name: "El Domo Fosforescente",
    englishName: "The Phosphor Dome",
    tagline: "Short cooldowns, steady farm.",
    goldMultiplier: 0.75,
    cooldownMultiplier: 0.55,
    nftLuckMultiplier: 0.9,
    relicMultiplier: 0.8,
    volatility: 0.05,
    minPower: 0,
    poolMultiplier: 1,
    color: "#10B981",
    image: art("file_Qq5m6rrX62dWQw4S1pMzVoRY"),
    traits: ["Short Cooldown", "Steady"],
  },
  {
    id: "dwarven-ruins",
    name: "Las Ruinas Enanas",
    englishName: "The Dwarven Ruins",
    tagline: "Ancient halls full of relics.",
    goldMultiplier: 0.9,
    cooldownMultiplier: 1.1,
    nftLuckMultiplier: 1,
    relicMultiplier: 3,
    volatility: 0.12,
    minPower: 0,
    poolMultiplier: 0.95,
    color: "#8B5CF6",
    image: art("file_KX1igZiUF0wMYdsNFaQUde2u"),
    traits: ["High Relics", "Ancient"],
  },
  {
    id: "obsidian-canyon",
    name: "El Cañón de Obsidiana",
    englishName: "The Obsidian Canyon",
    tagline: "Extreme hardness. Bring a big drill.",
    goldMultiplier: 2.4,
    cooldownMultiplier: 1.25,
    nftLuckMultiplier: 1.1,
    relicMultiplier: 1.1,
    volatility: 0.2,
    minPower: 45,
    poolMultiplier: 1.15,
    color: "#A78BFA",
    image: art("file_yovIH3TIgKNTfxmh3sG8VmvQ"),
    traits: ["Extreme Hardness", "Top Gold"],
  },
];

const CAVERN_MAP = new Map(CAVERNS.map((c) => [c.id, c]));

export function getCavern(id: CavernId): Cavern {
  const c = CAVERN_MAP.get(id);
  if (!c) throw new Error(`Unknown cavern: ${id}`);
  return c;
}

export const VEINS: Vein[] = [
  { id: "v-ember-1", name: "Brimstone Seam #014", cavernId: "sulfur-abyss", biome: "Sulfur Vents", owner: "Grubnak the Wise", taxRate: 0.1, yieldMultiplier: 1.05, miners: 142 },
  { id: "v-ember-2", name: "Yellowfang Shaft #221", cavernId: "sulfur-abyss", biome: "Ash Pits", owner: "Skrix Coppertooth", taxRate: 0.18, yieldMultiplier: 1.2, miners: 88 },
  { id: "v-ember-3", name: "Smoulder Drift #377", cavernId: "sulfur-abyss", biome: "Sulfur Vents", owner: "Hagga Ashlung", taxRate: 0.06, yieldMultiplier: 0.95, miners: 210 },
  { id: "v-ember-4", name: "Gilded Fume #402", cavernId: "sulfur-abyss", biome: "Gold Geysers", owner: "Old Mugwort", taxRate: 0.25, yieldMultiplier: 1.4, miners: 37 },
  { id: "v-mith-1", name: "Silverglint Hollow #007", cavernId: "mithril-trench", biome: "Crystal Grotto", owner: "Mogra Ironbelly", taxRate: 0.08, yieldMultiplier: 1, miners: 301 },
  { id: "v-mith-2", name: "Moonvein Deep #133", cavernId: "mithril-trench", biome: "Underground Stream", owner: "Zibbit Quickfingers", taxRate: 0.12, yieldMultiplier: 1.1, miners: 164 },
  { id: "v-mith-3", name: "Quicksilver Bend #219", cavernId: "mithril-trench", biome: "Underground Stream", owner: "Twitch Bluenose", taxRate: 0.04, yieldMultiplier: 0.9, miners: 412 },
  { id: "v-mith-4", name: "Starlit Fault #288", cavernId: "mithril-trench", biome: "Crystal Grotto", owner: "Duchess Fizzlewick", taxRate: 0.16, yieldMultiplier: 1.2, miners: 71 },
  { id: "v-drag-1", name: "Cinderjaw Fissure #066", cavernId: "dragon-rift", biome: "Magma Flow", owner: "Vorgash Emberhand", taxRate: 0.15, yieldMultiplier: 1.15, miners: 96 },
  { id: "v-drag-2", name: "Wyrmscale Ledge #301", cavernId: "dragon-rift", biome: "Obsidian Lava Lake", owner: "Ratchet Snarlgob", taxRate: 0.2, yieldMultiplier: 1.3, miners: 54 },
  { id: "v-drag-3", name: "Scorchbone Pit #318", cavernId: "dragon-rift", biome: "Dragon Boneyard", owner: "Krix Fangsnap", taxRate: 0.11, yieldMultiplier: 1.05, miners: 120 },
  { id: "v-drag-4", name: "Hoardflame Cleft #499", cavernId: "dragon-rift", biome: "Magma Flow", owner: "Lady Smoulderhorn", taxRate: 0.28, yieldMultiplier: 1.5, miners: 19 },
  { id: "v-phos-1", name: "Glowcap Gallery #002", cavernId: "phosphor-dome", biome: "Fungal Forest", owner: "Nibbly Mossfoot", taxRate: 0.05, yieldMultiplier: 1, miners: 523 },
  { id: "v-phos-2", name: "Lumen Pocket #188", cavernId: "phosphor-dome", biome: "Glowworm Ceiling", owner: "Pip Lanternjaw", taxRate: 0.07, yieldMultiplier: 1.05, miners: 287 },
  { id: "v-phos-3", name: "Sporelight Nook #204", cavernId: "phosphor-dome", biome: "Fungal Forest", owner: "Grizzle Toadstool", taxRate: 0.03, yieldMultiplier: 0.9, miners: 640 },
  { id: "v-phos-4", name: "Emerald Drip #356", cavernId: "phosphor-dome", biome: "Crystal Pools", owner: "Wobbin Greenknuckle", taxRate: 0.1, yieldMultiplier: 1.12, miners: 199 },
  { id: "v-dwar-1", name: "Old King's Vault #041", cavernId: "dwarven-ruins", biome: "Collapsed Halls", owner: "Grizzelda Rustbeard", taxRate: 0.1, yieldMultiplier: 1, miners: 133 },
  { id: "v-dwar-2", name: "Rune Forge Gallery #099", cavernId: "dwarven-ruins", biome: "Rune Forge", owner: "Snig the Hoarder", taxRate: 0.14, yieldMultiplier: 1.1, miners: 102 },
  { id: "v-dwar-3", name: "Tomb of Bolgrim #173", cavernId: "dwarven-ruins", biome: "Ancestor Crypts", owner: "Muck Diggly", taxRate: 0.09, yieldMultiplier: 0.95, miners: 176 },
  { id: "v-dwar-4", name: "Golden Anvil Hall #460", cavernId: "dwarven-ruins", biome: "Rune Forge", owner: "Baroness Gritfang", taxRate: 0.21, yieldMultiplier: 1.3, miners: 44 },
  { id: "v-obs-1", name: "Blackglass Spire #013", cavernId: "obsidian-canyon", biome: "Glass Cliffs", owner: "Krogg Stonebreaker", taxRate: 0.12, yieldMultiplier: 1.1, miners: 61 },
  { id: "v-obs-2", name: "Voidshard Chasm #250", cavernId: "obsidian-canyon", biome: "Void Chasm", owner: "Mistress Gubbla", taxRate: 0.22, yieldMultiplier: 1.35, miners: 23 },
  { id: "v-obs-3", name: "Razorrock Shelf #264", cavernId: "obsidian-canyon", biome: "Glass Cliffs", owner: "Snork Deepjaw", taxRate: 0.08, yieldMultiplier: 1, miners: 85 },
  { id: "v-obs-4", name: "Nightglass Throne #500", cavernId: "obsidian-canyon", biome: "Void Chasm", owner: "The Obsidian Baron", taxRate: 0.3, yieldMultiplier: 1.6, miners: 9 },
];

const VEIN_MAP = new Map(VEINS.map((v) => [v.id, v]));

export const DEFAULT_VEIN_ID = "v-phos-1";

export function getVein(id: string): Vein {
  return VEIN_MAP.get(id) ?? VEINS.find((v) => v.id === DEFAULT_VEIN_ID) ?? VEINS[0];
}

export function veinsInCavern(id: CavernId): Vein[] {
  return VEINS.filter((v) => v.cavernId === id);
}

export function isCavernId(value: string): value is CavernId {
  return CAVERN_MAP.has(value as CavernId);
}

/** All distinct biomes, for filters. */
export const BIOMES = Array.from(new Set(VEINS.map((v) => v.biome))).sort();
