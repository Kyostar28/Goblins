import { createFileRoute } from "@tanstack/react-router";
import { Vote } from "lucide-react";
import SectionPlaceholder from "@/components/game/section-placeholder.tsx";

export const Route = createFileRoute("/_game/syndicate")({
  head: () => ({
    meta: [
      { title: "Cavern Syndicate · Goblin Deep Mines" },
      { name: "description", content: "Stake $GUG into a Great Cavern to boost its pool and vote on proposals." },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <SectionPlaceholder
      icon={Vote}
      spanish="Cámara de los Capataces"
      title="Cavern Syndicate"
      description="Stake $GUG into a Great Cavern to boost its pool and vote on proposals."
      features={["Boost daily mining pools","Earn voting weight","Weekly governance proposals","Tax and biome votes"]}
    />
  );
}
