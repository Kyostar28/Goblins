import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { LayoutGrid, List, Search, SearchX } from "lucide-react";
import { toast } from "sonner";
import GamePanel from "@/components/game/game-panel.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty.tsx";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group.tsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select.tsx";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group.tsx";
import { useSfx } from "@/hooks/use-sfx.ts";
import { BIOMES, CAVERNS, getCavern, isCavernId, VEINS } from "@/lib/game/caverns.ts";
import { hourlyRateAt, loadoutStats } from "@/lib/game/engine.ts";
import { gameActions } from "@/lib/game/store.ts";
import type { CavernId, GameState, Vein } from "@/lib/game/types.ts";
import { filterVeins, isVeinSort, SORT_LABELS, type VeinFilters, type VeinSort } from "../-lib/filter-veins.ts";
import VeinCard from "./vein-card.tsx";

const CAVERN_ITEMS = { all: "All caverns", ...Object.fromEntries(CAVERNS.map((c) => [c.id, c.name])) };
const BIOME_ITEMS = { all: "All biomes", ...Object.fromEntries(BIOMES.map((b) => [b, b])) };

type Props = {
  game: GameState;
  cavern: CavernId | "all";
  onCavernChange: (c: CavernId | "all") => void;
};

export default function VeinBrowser({ game, cavern, onCavernChange }: Props) {
  const navigate = useNavigate();
  const play = useSfx();
  const [query, setQuery] = useState("");
  const [biome, setBiome] = useState("all");
  const [sort, setSort] = useState<VeinSort>("yield");
  const [layout, setLayout] = useState<"grid" | "list">("grid");

  const { power } = loadoutStats(game);
  const rates = new Map(VEINS.map((v) => [v.id, hourlyRateAt(game, v.id)]));
  const rate = (v: Vein) => rates.get(v.id) ?? 0;
  const filters: VeinFilters = { query, cavern, biome, sort };
  const veins = filterVeins(VEINS, filters, rate);
  const hasFilters = query !== "" || cavern !== "all" || biome !== "all";

  const clear = () => {
    setQuery("");
    setBiome("all");
    onCavernChange("all");
  };

  const stake = (v: Vein) => {
    gameActions.setActiveVein(v.id);
    play("coin");
    toast.success(`Your goblin moved to ${v.name}`, {
      description: `${getCavern(v.cavernId).name} · ${Math.round(v.taxRate * 100)}% tax to ${v.owner}`,
      action: { label: "Go mine", onClick: () => void navigate({ to: "/mine" }) },
    });
  };

  return (
    <GamePanel
      title="Vein Browser"
      subtitle={`${veins.length} of ${VEINS.length} player-owned concessions`}
      action={
        <ToggleGroup
          value={[layout]}
          onValueChange={(value) => {
            const next = value[0];
            if (next === "grid" || next === "list") setLayout(next);
          }}
          size="sm"
        >
          <ToggleGroupItem value="grid" aria-label="Grid view" className="cursor-pointer">
            <LayoutGrid />
          </ToggleGroupItem>
          <ToggleGroupItem value="list" aria-label="List view" className="cursor-pointer">
            <List />
          </ToggleGroupItem>
        </ToggleGroup>
      }
    >
      <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-[1fr_200px_200px_180px]">
        <InputGroup className="sm:col-span-2 lg:col-span-1">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search veins, owners, biomes…"
          />
        </InputGroup>
        <Select
          items={CAVERN_ITEMS}
          value={cavern}
          onValueChange={(value) => {
            if (value === "all" || (value && isCavernId(value))) onCavernChange(value);
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All caverns</SelectItem>
            {CAVERNS.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                <span className="size-2 rounded-full" style={{ background: c.color }} />
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          items={BIOME_ITEMS}
          value={biome}
          onValueChange={(value) => {
            if (value) setBiome(value);
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All biomes</SelectItem>
            {BIOMES.map((b) => (
              <SelectItem key={b} value={b}>
                {b}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          items={SORT_LABELS}
          value={sort}
          onValueChange={(value) => {
            if (value && isVeinSort(value)) setSort(value);
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(SORT_LABELS).map(([k, label]) => (
              <SelectItem key={k} value={k}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {veins.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchX />
            </EmptyMedia>
            <EmptyTitle>No veins match</EmptyTitle>
            <EmptyDescription>Even the deepest goblin found nothing here. Try other filters.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button size="sm" onClick={clear}>
              Clear filters
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className={layout === "grid" ? "grid gap-3 sm:grid-cols-2 xl:grid-cols-3" : "space-y-2"}>
          {veins.map((v) => (
            <VeinCard
              key={v.id}
              vein={v}
              layout={layout}
              rate={rate(v)}
              power={power}
              active={game.activeVeinId === v.id}
              onStake={() => stake(v)}
            />
          ))}
        </div>
      )}
      {hasFilters && veins.length > 0 && (
        <div className="pt-3 text-center">
          <Button size="sm" variant="ghost" onClick={clear}>
            Clear filters
          </Button>
        </div>
      )}
    </GamePanel>
  );
}
