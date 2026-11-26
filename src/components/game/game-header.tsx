import { Link } from "@tanstack/react-router";
import { Coins, Gem, LogOut, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu.tsx";
import SoundToggles from "@/components/game/sound-toggles.tsx";
import GameNav from "@/components/game/game-nav.tsx";
import { useOpenWallet } from "@/hooks/use-open-wallet.ts";
import { formatGug } from "@/lib/game/engine.ts";
import { gameActions, useGame } from "@/lib/game/store.ts";

function shortAddress(a: string) {
  return `${a.slice(0, 6)}…${a.slice(-4)}`;
}

export default function GameHeader() {
  const game = useGame();
  const openWallet = useOpenWallet();
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-3 sm:px-5">
        <Link to="/" className="flex shrink-0 items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#10B981] font-display text-lg text-[#04140D] shadow-[0_0_16px_rgba(16,185,129,0.5)]">
            G
          </span>
          <span className="hidden font-display text-lg tracking-wide sm:inline">Goblin Deep Mines</span>
        </Link>
        <div className="hidden flex-1 justify-center lg:flex">
          <GameNav variant="top" />
        </div>
        <div className="ml-auto flex items-center gap-2">
          <SoundToggles />
          {game.wallet ? (
            <>
              <div className="hidden items-center gap-3 rounded-full border border-border bg-card px-3 py-1 font-mono text-xs sm:flex">
                <span className="flex items-center gap-1 text-[#FBBF24]">
                  <Coins className="size-3.5" /> {formatGug(game.gug, 2)}
                </span>
                <span className="flex items-center gap-1 text-[#8B5CF6]">
                  <Gem className="size-3.5" /> {game.gems}
                </span>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button size="sm" variant="secondary" className="font-mono" />}>
                  <Wallet /> {shortAddress(game.wallet.address)}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>Demo wallet</DropdownMenuLabel>
                  <DropdownMenuItem className="font-mono text-xs" disabled>
                    {formatGug(game.gug, 4)} $GUG · {game.gems} gems · {game.scrap} scrap
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="cursor-pointer" onClick={() => gameActions.disconnect()}>
                    <LogOut /> Disconnect
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <Button size="sm" onClick={openWallet} className="font-semibold">
              <Wallet /> Connect
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
