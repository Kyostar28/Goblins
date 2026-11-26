import type { RoutePath } from "@/router.tsx";

type Site = {
  name: string;
  tagline: string;
  ogImage: string;
  nav: Array<{ label: string; spanish: string; to: RoutePath }>;
};

export const site: Site = {
  name: "Goblin Deep Mines",
  tagline:
    "Dig glowing crystal veins, forge legendary tools and rule the caverns in a low-poly goblin mining strategy game.",
  ogImage: "https://hercules-cdn.com/file_KZph80k4FDldhgKnQdiVjPqv",
  nav: [
    { label: "Mining Bay", spanish: "La Veta Principal", to: "/mine" },
    { label: "Caverns", spanish: "El Mapa de Cavernas", to: "/caverns" },
    { label: "Forge", spanish: "La Forja del Capataz", to: "/forge" },
    { label: "Expeditions", spanish: "Sondeos del Inframundo", to: "/expeditions" },
    { label: "Syndicate", spanish: "Cámara de los Capataces", to: "/syndicate" },
    { label: "Bazaar", spanish: "El Zoco Subterráneo", to: "/bazaar" },
  ],
};
