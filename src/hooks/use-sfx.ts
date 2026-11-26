import { useGame } from "@/lib/game/store.ts";
import { sfx } from "@/lib/game/audio.ts";

type SfxName = keyof typeof sfx;

/** Returns a player that respects the sound-effects toggle. */
export function useSfx() {
  const { settings } = useGame();
  return (name: SfxName) => {
    if (settings.sfx) sfx[name]();
  };
}
