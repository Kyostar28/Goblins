import { useSyncExternalStore } from "react";
import { DEFAULT_VEIN_ID, VEINS } from "./caverns.ts";
import { GRAINS_PER_GUG, resolveMine } from "./engine.ts";
import { STARTER_TOOL_IDS, TOOL_TEMPLATES } from "./tools.ts";
import type { GameState, LoadoutSlots, MineRecord, Settings } from "./types.ts";

const STORAGE_KEY = "goblin-deep-mines:v1";
const STARTER_GUG = 50 * GRAINS_PER_GUG;

export function createInitialState(): GameState {
  return {
    version: 1,
    wallet: null,
    starterGranted: false,
    gug: 0,
    gems: 0,
    scrap: 0,
    relics: 0,
    tools: [],
    loadout: [null, null, null],
    activeVeinId: DEFAULT_VEIN_ID,
    cooldownUntil: null,
    log: [],
    totalMined: 0,
    totalMines: 0,
    settings: { sfx: true, music: false },
  };
}

const SERVER_STATE = createInitialState();

/** Drops saved data that no longer matches the game's catalog. */
function sanitize(raw: unknown): GameState {
  const base = createInitialState();
  if (!raw || typeof raw !== "object") return base;
  const parsed = { ...base, ...(raw as Partial<GameState>) };
  if (parsed.version !== 1) return base;
  const knownTpl = new Set(TOOL_TEMPLATES.map((t) => t.id));
  parsed.tools = Array.isArray(parsed.tools)
    ? parsed.tools.filter((t) => knownTpl.has(t.templateId))
    : [];
  const uids = new Set(parsed.tools.map((t) => t.uid));
  const slots = Array.isArray(parsed.loadout) ? parsed.loadout : [];
  parsed.loadout = [0, 1, 2].map((i) => {
    const uid = slots[i];
    return typeof uid === "string" && uids.has(uid) ? uid : null;
  }) as LoadoutSlots;
  if (!VEINS.some((v) => v.id === parsed.activeVeinId)) parsed.activeVeinId = DEFAULT_VEIN_ID;
  parsed.settings = { ...base.settings, ...parsed.settings };
  return parsed;
}

let state: GameState = SERVER_STATE;
let loaded = false;
const listeners = new Set<() => void>();

function ensureLoaded() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    state = raw ? sanitize(JSON.parse(raw)) : createInitialState();
  } catch {
    state = createInitialState();
  }
}

function setState(next: GameState) {
  state = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: keep playing in memory.
  }
  for (const l of listeners) l();
}

function subscribe(listener: () => void) {
  ensureLoaded();
  listeners.add(listener);
  // Notify once so subscribers pick up the loaded save after hydration.
  queueMicrotask(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return loaded ? state : SERVER_STATE;
}

export function useGame(): GameState {
  return useSyncExternalStore(subscribe, getSnapshot, () => SERVER_STATE);
}

function randomUid() {
  return `t-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function randomAddress() {
  const hex = Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
  return `0x${hex}`;
}

export const gameActions = {
  connectDemo() {
    ensureLoaded();
    const now = new Date().toISOString();
    let next: GameState = {
      ...state,
      wallet: { address: randomAddress(), mode: "demo", connectedAt: now },
    };
    if (!next.starterGranted) {
      const starter = STARTER_TOOL_IDS.map((templateId) => ({
        uid: randomUid() + templateId,
        templateId,
        durability: 100,
        acquiredAt: now,
      }));
      next = {
        ...next,
        starterGranted: true,
        gug: next.gug + STARTER_GUG,
        tools: [...next.tools, ...starter],
        loadout: [starter[0].uid, starter[1].uid, null],
      };
    }
    setState(next);
  },
  disconnect() {
    setState({ ...state, wallet: null });
  },
  equip(slot: 0 | 1 | 2, uid: string | null) {
    const loadout = state.loadout.map((u) => (u === uid ? null : u)) as LoadoutSlots;
    loadout[slot] = uid;
    setState({ ...state, loadout });
  },
  setActiveVein(veinId: string) {
    setState({ ...state, activeVeinId: veinId });
  },
  mine(critical: boolean): MineRecord {
    const result = resolveMine(state, { critical, now: Date.now(), rng: Math.random });
    setState(result.state);
    return result.record;
  },
  updateSettings(patch: Partial<Settings>) {
    setState({ ...state, settings: { ...state.settings, ...patch } });
  },
  reset() {
    setState(createInitialState());
  },
};
