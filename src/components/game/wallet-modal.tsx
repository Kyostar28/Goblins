import { Gift, ShieldCheck, Wallet as WalletIcon, Zap } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { gameActions } from "@/lib/game/store.ts";
import { sfx } from "@/lib/game/audio.ts";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  starterGranted: boolean;
};

// Real connectors plug in here (Wagmi/Viem for EVM, wallet-adapter for Solana).
const ONCHAIN_WALLETS = [
  { id: "metamask", name: "MetaMask", chain: "EVM" },
  { id: "walletconnect", name: "WalletConnect", chain: "EVM" },
  { id: "smart-account", name: "Smart Account (AA)", chain: "EVM" },
  { id: "phantom", name: "Phantom", chain: "Solana" },
];

export default function WalletModal({ open, onOpenChange, starterGranted }: Props) {
  const connect = () => {
    gameActions.connectDemo();
    sfx.coin();
    onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border border-accent sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl tracking-wide">Connect a wallet</DialogTitle>
          <DialogDescription>Your wallet holds your $GUG, tools and vein deeds.</DialogDescription>
        </DialogHeader>

        <button
          type="button"
          onClick={connect}
          className="group flex w-full cursor-pointer items-center gap-3 rounded-xl border-2 border-[#10B981]/60 bg-[#10B981]/10 p-4 text-left transition-colors hover:bg-[#10B981]/20"
        >
          <div className="flex size-11 items-center justify-center rounded-lg bg-[#10B981] text-[#04140D]">
            <Zap className="size-6" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 font-semibold">
              Demo Mine Wallet <Badge className="bg-[#FBBF24] text-black">Free</Badge>
            </div>
            <div className="text-xs text-muted-foreground">Play instantly. Progress saves in this browser.</div>
          </div>
        </button>

        {!starterGranted && (
          <div className="flex items-start gap-2 rounded-lg bg-accent px-3 py-2 text-xs text-accent-foreground">
            <Gift className="mt-0.5 size-4 shrink-0" />
            Starter pack: Basic Wooden Pickaxe, Rusty Shovel and 50 $GUG for repairs.
          </div>
        )}

        <div className="space-y-2">
          <div className="text-xs uppercase tracking-widest text-muted-foreground">On-chain wallets</div>
          <div className="grid grid-cols-2 gap-2">
            {ONCHAIN_WALLETS.map((w) => (
              <Button key={w.id} variant="secondary" disabled className="h-auto flex-col items-start gap-0 py-2">
                <span className="flex items-center gap-1.5">
                  <WalletIcon className="size-3.5" /> {w.name}
                </span>
                <span className="text-[10px] text-muted-foreground">{w.chain} · at mainnet launch</span>
              </Button>
            ))}
          </div>
        </div>

        <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <ShieldCheck className="size-3.5" /> Demo mode never asks for keys or real funds.
        </p>
      </DialogContent>
    </Dialog>
  );
}
