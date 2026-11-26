import type { Rarity, ToolKind, ToolTemplate } from "./types.ts";

export const RARITIES: Rarity[] = ["common", "refined", "enamelled", "mythic"];

export const RARITY_META: Record<
  Rarity,
  { label: string; color: string; powerMul: number; luckMul: number; cdMul: number }
> = {
  common: { label: "Common", color: "#A8A29E", powerMul: 1, luckMul: 1, cdMul: 1 },
  refined: { label: "Refined", color: "#10B981", powerMul: 1.8, luckMul: 1.5, cdMul: 0.95 },
  enamelled: { label: "Enamelled", color: "#8B5CF6", powerMul: 3.2, luckMul: 2.2, cdMul: 0.9 },
  mythic: { label: "Mythic", color: "#FBBF24", powerMul: 5.5, luckMul: 3.5, cdMul: 0.85 },
};

const KIND_BASE: Record<
  ToolKind,
  { power: number; luck: number; cooldownSec: number; names: Record<Rarity, string> }
> = {
  pickaxe: {
    power: 12,
    luck: 2,
    cooldownSec: 20,
    names: {
      common: "Basic Wooden Pickaxe",
      refined: "Riveted Iron Pickaxe",
      enamelled: "Enamelled Geode Pick",
      mythic: "Mythic Wyrmfang Pick",
    },
  },
  shovel: {
    power: 6,
    luck: 4,
    cooldownSec: 10,
    names: {
      common: "Rusty Shovel",
      refined: "Tempered Spade",
      enamelled: "Enamelled Tunnel Scoop",
      mythic: "Mythic Earthcleaver",
    },
  },
  drill: {
    power: 20,
    luck: 1,
    cooldownSec: 35,
    names: {
      common: "Clunky Steam Drill",
      refined: "Brass Steam Drill",
      enamelled: "Enamelled Auger Engine",
      mythic: "Mythic Thunderbore",
    },
  },
  dynamite: {
    power: 30,
    luck: 0.5,
    cooldownSec: 60,
    names: {
      common: "Damp Dynamite",
      refined: "Goblin Blasting Sticks",
      enamelled: "Enamelled Boom Barrel",
      mythic: "Mythic Dragonbreath Charge",
    },
  },
  lantern: {
    power: 3,
    luck: 9,
    cooldownSec: 15,
    names: {
      common: "Flickering Arcanum Lantern",
      refined: "Glass Arcanum Lantern",
      enamelled: "Enamelled Seer Lantern",
      mythic: "Mythic Starwell Lantern",
    },
  },
};

export const TOOL_KIND_LABEL: Record<ToolKind, string> = {
  pickaxe: "Pickaxe",
  shovel: "Shovel",
  drill: "Steam Drill",
  dynamite: "Dynamite",
  lantern: "Arcanum Lantern",
};

const round1 = (n: number) => Math.round(n * 10) / 10;

function buildTemplates(): ToolTemplate[] {
  const list: ToolTemplate[] = [];
  for (const kind of Object.keys(KIND_BASE) as ToolKind[]) {
    const base = KIND_BASE[kind];
    for (const rarity of RARITIES) {
      const m = RARITY_META[rarity];
      list.push({
        id: `${kind}-${rarity}`,
        name: base.names[rarity],
        kind,
        rarity,
        power: Math.round(base.power * m.powerMul),
        luck: round1(base.luck * m.luckMul),
        cooldownSec: Math.round(base.cooldownSec * m.cdMul),
      });
    }
  }
  return list;
}

export const TOOL_TEMPLATES: ToolTemplate[] = buildTemplates();

const TEMPLATE_MAP = new Map(TOOL_TEMPLATES.map((t) => [t.id, t]));

export function getTemplate(id: string): ToolTemplate {
  const t = TEMPLATE_MAP.get(id);
  if (!t) throw new Error(`Unknown tool template: ${id}`);
  return t;
}

export const STARTER_TOOL_IDS = ["pickaxe-common", "shovel-common"] as const;
