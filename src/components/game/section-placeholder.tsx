import type { LucideIcon } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Pickaxe } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";

type Props = {
  icon: LucideIcon;
  spanish: string;
  title: string;
  description: string;
  features: string[];
};

/** Placeholder for game sections that are still being dug out. */
export default function SectionPlaceholder({ icon: Icon, spanish, title, description, features }: Props) {
  return (
    <div className="mx-auto max-w-2xl py-10 text-center">
      <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-accent text-accent-foreground shadow-[0_0_40px_rgba(245,158,11,0.25)]">
        <Icon className="size-8" />
      </div>
      <p className="text-xs uppercase tracking-[0.25em] text-[#F59E0B]">{spanish}</p>
      <h1 className="font-display text-4xl tracking-wide">{title}</h1>
      <p className="mx-auto mt-3 max-w-lg text-balance text-muted-foreground">{description}</p>
      <ul className="mx-auto mt-6 grid max-w-lg gap-2 text-left sm:grid-cols-2">
        {features.map((f) => (
          <li key={f} className="rounded-xl border border-border bg-card/70 px-3 py-2 text-sm">
            {f}
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-muted-foreground">The goblins are still tunnelling here.</p>
      <Button className="mt-4" render={<Link to="/mine" />} nativeButton={false}>
        <Pickaxe /> Back to the Mining Bay
      </Button>
    </div>
  );
}
