import { createFileRoute } from "@tanstack/react-router";
import { Telescope } from "lucide-react";
import SectionPlaceholder from "@/components/game/section-placeholder.tsx";

export const Route = createFileRoute("/_game/expeditions")({
  head: () => ({
    meta: [
      { title: "Deep Expeditions · Goblin Deep Mines" },
      { name: "description", content: "Lock $GUG and mining carts to send crews deep into the underworld." },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <SectionPlaceholder
      icon={Telescope}
      spanish="Sondeos del Inframundo"
      title="Deep Expeditions"
      description="Lock $GUG and mining carts to send crews deep into the underworld."
      features={["3, 7, 14 or 30 day runs","Hazard difficulty","Exclusive mounts and relics","Token yield on return"]}
    />
  );
}
