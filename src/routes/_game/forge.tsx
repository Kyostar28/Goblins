import { createFileRoute } from "@tanstack/react-router";
import { Hammer } from "lucide-react";
import SectionPlaceholder from "@/components/game/section-placeholder.tsx";

export const Route = createFileRoute("/_game/forge")({
  head: () => ({
    meta: [
      { title: "The Goblin Forge · Goblin Deep Mines" },
      { name: "description", content: "Repair worn tools and fuse three identical tools into the next tier." },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <SectionPlaceholder
      icon={Hammer}
      spanish="La Forja del Capataz"
      title="The Goblin Forge"
      description="Repair worn tools and fuse three identical tools into the next tier."
      features={["Repair bench: $GUG + scrap iron","Fusion crucible","Common to Mythic tiers","Glowing upgraded stats"]}
    />
  );
}
