import { useState } from "react";
import { createFileRoute, Outlet } from "@tanstack/react-router";
import GameHeader from "@/components/game/game-header.tsx";
import GameNav from "@/components/game/game-nav.tsx";
import WalletModal from "@/components/game/wallet-modal.tsx";
import { WalletModalContext } from "@/hooks/use-open-wallet.ts";
import { useGame } from "@/lib/game/store.ts";

export const Route = createFileRoute("/_game")({
  component: GameLayout,
});

function GameLayout() {
  const [walletOpen, setWalletOpen] = useState(false);
  const game = useGame();
  return (
    <WalletModalContext value={() => setWalletOpen(true)}>
      <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,#1B1828_0%,#0F111A_55%)]">
        <GameHeader />
        <main className="mx-auto max-w-7xl px-3 pt-4 pb-24 sm:px-5 lg:pb-10">
          <Outlet />
        </main>
        <GameNav variant="bottom" />
      </div>
      <WalletModal open={walletOpen} onOpenChange={setWalletOpen} starterGranted={game.starterGranted} />
    </WalletModalContext>
  );
}
