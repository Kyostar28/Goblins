import { createFileRoute } from "@tanstack/react-router";
import { Store } from "lucide-react";
import SectionPlaceholder from "@/components/game/section-placeholder.tsx";

export const Route = createFileRoute("/_game/bazaar")({
  head: () => ({
    meta: [
      { title: "Goblin Bazaar · Goblin Deep Mines" },
      { name: "description", content: "Trade tools, vein deeds, mining carts and raw gems with other goblins." },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <SectionPlaceholder
      icon={Store}
      spanish="El Zoco Subterráneo"
      title="Goblin Bazaar"
      description="Trade tools, vein deeds, mining carts and raw gems with other goblins."
      features={["Peer-to-peer listings","Filter by rarity and power","Price history charts","Vein concession deeds"]}
    />
  );
}
