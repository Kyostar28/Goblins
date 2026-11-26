import { useRef } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Pickaxe } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button.tsx";
import { CAVERNS, getCavern, getVein, isCavernId } from "@/lib/game/caverns.ts";
import { formatGug, hourlyRate } from "@/lib/game/engine.ts";
import { useGame } from "@/lib/game/store.ts";
import type { CavernId } from "@/lib/game/types.ts";
import CavernCard from "./-components/cavern-card.tsx";
import VeinBrowser from "./-components/vein-browser.tsx";

export const Route = createFileRoute("/_game/caverns/")({
  validateSearch: z.object({
    cavern: z.string().optional().catch(undefined),
  }),
  head: () => ({
    meta: [
      { title: "Caverns & Veins · Goblin Deep Mines" },
      { name: "description", content: "Explore the six Great Caverns and browse player-owned mineral veins to stake your goblin." },
    ],
  }),
  component: CavernsPage,
});

function CavernsPage() {
  const game = useGame();
  const navigate = Route.useNavigate();
  const search = Route.useSearch();
  const cavern: CavernId | "all" = search.cavern && isCavernId(search.cavern) ? search.cavern : "all";
  const browserRef = useRef<HTMLDivElement>(null);

  const active = getVein(game.activeVeinId);
  const activeCavern = getCavern(active.cavernId);
  const rate = hourlyRate(game);

  const setCavern = (c: CavernId | "all") =>
    void navigate({ search: { cavern: c === "all" ? undefined : c }, replace: true, resetScroll: false });

  const pickCavern = (c: CavernId) => {
    setCavern(cavern === c ? "all" : c);
    browserRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-[#F59E0B]">El Mapa de Cavernas</p>
          <h1 className="font-display text-3xl tracking-wide sm:text-4xl">The Six Great Caverns</h1>
          <p className="max-w-xl text-sm text-muted-foreground">
            Each cavern is a Syndicate run by its foremen. Pick a cavern, then stake your goblin on a vein. Landowners take
            their cut of every swing.
          </p>
        </div>
        <div
          className="flex items-center gap-3 rounded-2xl border bg-card/80 p-3"
          style={{ borderColor: `${activeCavern.color}55` }}
        >
          <span
            className="flex size-10 shrink-0 items-center justify-center rounded-xl"
            style={{ background: `${activeCavern.color}22`, color: activeCavern.color }}
          >
            <Pickaxe className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Currently digging</p>
            <p className="truncate font-semibold">{active.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {activeCavern.name} · {rate > 0 ? `~${formatGug(rate, 2)} $GUG/h` : "equip tools to see yield"}
            </p>
          </div>
          <Button size="sm" render={<Link to="/mine" />} nativeButton={false}>
            Mine
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {CAVERNS.map((c, i) => (
          <CavernCard
            key={c.id}
            cavern={c}
            index={i}
            selected={cavern === c.id}
            activeHere={activeCavern.id === c.id}
            onSelect={() => pickCavern(c.id)}
          />
        ))}
      </div>

      <div ref={browserRef} className="scroll-mt-24">
        <VeinBrowser game={game} cavern={cavern} onCavernChange={setCavern} />
      </div>
    </div>
  );
}
