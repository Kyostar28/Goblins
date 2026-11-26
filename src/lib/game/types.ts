export type Rarity = "common" | "refined" | "enamelled" | "mythic";

export type ToolKind = "pickaxe" | "shovel" | "drill" | "dynamite" | "lantern";

export type ToolTemplate = {
  id: string;
  name: string;
  kind: ToolKind;
  rarity: Rarity;
  /** Raw mining power, summed across equipped tools. */
  power: number;
  /** Crystal luck in percent, summed across equipped tools. */
  luck: number;
  cooldownSec: number;
};

export type OwnedTool = {
  uid: string;
  templateId: string;
  /** 0-100. A tool at 0 cannot mine. */
  durability: number;
  acquiredAt: string;
};

export type CavernId =
  | "sulfur-abyss"
  | "mithril-trench"
  | "dragon-rift"
  | "phosphor-dome"
  | "dwarven-ruins"
  | "obsidian-canyon";

export type Cavern = {
  id: CavernId;
  name: string;
  englishName: string;
  tagline: string;
  goldMultiplier: number;
  cooldownMultiplier: number;
  nftLuckMultiplier: number;
  relicMultiplier: number;
  /** 0-1: how far a single yield can swing either way. */
  volatility: number;
  /** Below this total power, rock is too hard and yield is penalised. */
  minPower: number;
  poolMultiplier: number;
  /** Hex accent used in the UI and the 3D crystals. */
  color: string;
  /** Key art shown on the cavern map. */
  image: string;
  /** Short trait chips, e.g. "High Gold". */
  traits: string[];
};

export type Vein = {
  id: string;
  name: string;
  cavernId: CavernId;
  biome: string;
  owner: string;
  /** 0-1 share of gross yield paid to the landowner. */
  taxRate: number;
  yieldMultiplier: number;
  /** Goblins currently digging here (flavour for the browser). */
  miners: number;
};

export type MineRecord = {
  at: string;
  veinId: string;
  /** All token amounts are integer grains (see GRAINS_PER_GUG). */
  gross: number;
  tax: number;
  net: number;
  gems: number;
  scrap: number;
  relics: number;
  critical: boolean;
  tooHard: boolean;
  lootTemplateId: string | null;
};

export type Wallet = {
  address: string;
  mode: "demo";
  connectedAt: string;
};

export type Settings = {
  sfx: boolean;
  music: boolean;
};

export type LoadoutSlots = [string | null, string | null, string | null];

export type GameState = {
  version: 1;
  wallet: Wallet | null;
  starterGranted: boolean;
  /** $GUG balance in integer grains. */
  gug: number;
  gems: number;
  scrap: number;
  relics: number;
  tools: OwnedTool[];
  loadout: LoadoutSlots;
  activeVeinId: string;
  cooldownUntil: string | null;
  /** Newest first, capped at MAX_LOG. */
  log: MineRecord[];
  totalMined: number;
  totalMines: number;
  settings: Settings;
};
