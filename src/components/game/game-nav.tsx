import { Link } from "@tanstack/react-router";
import { Hammer, Map, Pickaxe, Store, Telescope, Vote, type LucideIcon } from "lucide-react";
import { site } from "@/lib/site.ts";
import type { RoutePath } from "@/router.tsx";
import { cn } from "@/lib/utils.ts";

const ICONS: Partial<Record<RoutePath, LucideIcon>> = {
  "/mine": Pickaxe,
  "/caverns": Map,
  "/forge": Hammer,
  "/expeditions": Telescope,
  "/syndicate": Vote,
  "/bazaar": Store,
};

export default function GameNav({ variant }: { variant: "top" | "bottom" }) {
  if (variant === "bottom") {
    return (
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        {site.nav.map((item) => {
          const Icon = ICONS[item.to] ?? Pickaxe;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="flex flex-col items-center gap-0.5 py-2 text-[10px] text-muted-foreground"
              activeProps={{ className: "text-[#FBBF24]" }}
            >
              <Icon className="size-5" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    );
  }
  return (
    <nav className="flex items-center gap-1">
      {site.nav.map((item) => {
        const Icon = ICONS[item.to] ?? Pickaxe;
        return (
          <Link
            key={item.to}
            to={item.to}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
            )}
            activeProps={{ className: "bg-accent text-accent-foreground hover:bg-accent hover:text-accent-foreground" }}
          >
            <Icon className="size-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
