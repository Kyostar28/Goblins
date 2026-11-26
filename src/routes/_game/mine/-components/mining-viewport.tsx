import { lazy, Suspense } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { Move3d } from "lucide-react";
import { Spinner } from "@/components/ui/spinner.tsx";

const CavernCanvas = lazy(() => import("./scene/cavern-canvas.tsx"));

type Props = {
  swingCount: number;
  crystalColor: string;
  toolColor: string;
};

function Fallback() {
  return (
    <div className="flex h-full w-full items-center justify-center gap-2 text-sm text-muted-foreground">
      <Spinner /> Lighting the lanterns…
    </div>
  );
}

export default function MiningViewport(props: Props) {
  return (
    <div className="relative h-[340px] overflow-hidden rounded-2xl border border-border bg-[radial-gradient(ellipse_at_center,#1F1A2E_0%,#0B0C14_70%)] shadow-[inset_0_0_80px_rgba(0,0,0,0.6)] sm:h-[440px] lg:h-[520px]">
      <ClientOnly fallback={<Fallback />}>
        <Suspense fallback={<Fallback />}>
          <CavernCanvas {...props} />
        </Suspense>
      </ClientOnly>
      <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1 text-xs text-white/70 backdrop-blur">
        <Move3d className="size-3.5" /> Drag to orbit
      </div>
    </div>
  );
}
