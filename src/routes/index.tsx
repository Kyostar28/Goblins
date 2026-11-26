import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Coins, Gem, Hammer, Map, Pickaxe, Store, Telescope, Vote, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import DownloadProjectButton from "@/components/download-project-button.tsx";
import { CAVERNS } from "@/lib/game/caverns.ts";
import { site } from "@/lib/site.ts";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [{ title: `${site.name}: Low-poly goblin mining strategy` }],
  }),
  component: Landing,
});

const ease = [0.22, 1, 0.36, 1] as const;

const FEATURES: Array<{ icon: LucideIcon; es: string; title: string; text: string; color: string }> = [
  { icon: Pickaxe, es: "La Veta Principal", title: "Strike the vein", text: "Equip three tools, hit the glowing crack in a timing check and haul 1.25x critical yields.", color: "#10B981" },
  { icon: Map, es: "El Mapa de Cavernas", title: "Six Great Caverns", text: "From the sulfur abyss to the obsidian canyon, every cavern pays and punishes differently.", color: "#F59E0B" },
  { icon: Hammer, es: "La Forja", title: "Repair and fuse", text: "Burn $GUG and scrap to repair, then fuse three tools into Refined, Enamelled and Mythic tiers.", color: "#8B5CF6" },
  { icon: Telescope, es: "Sondeos", title: "Deep expeditions", text: "Lock carts and tokens for 3 to 30 days and return with rare relics and mechanical mounts.", color: "#22D3EE" },
  { icon: Vote, es: "Capataces", title: "Syndicate staking", text: "Stake into a cavern to boost its pool and vote on taxes, events and new biomes.", color: "#FBBF24" },
  { icon: Store, es: "El Zoco", title: "Goblin Bazaar", text: "Trade tools, vein deeds, carts and raw gems with other goblins.", color: "#EF4444" },
];

function Landing() {
  return (
    <div className="min-h-screen overflow-hidden bg-background">
      <DownloadProjectButton />
      {/* Hero */}
      <section className="relative isolate min-h-[92vh]">
        <img
          src="https://hercules-cdn.com/cdn-cgi/image/w=2048,quality=85,fit=scale-down,format=auto/file_KZph80k4FDldhgKnQdiVjPqv"
          alt="A goblin miner in a glowing crystal cavern"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0F111A] via-[#0F111A]/70 to-[#0F111A]/30" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0F111A]/90 via-[#0F111A]/30 to-transparent" />

        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <div className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-lg bg-[#10B981] font-display text-xl text-[#04140D] shadow-[0_0_18px_rgba(16,185,129,0.55)]">
              G
            </span>
            <span className="font-display text-xl tracking-wide text-white">Goblin Deep Mines</span>
          </div>
          <Button render={<Link to="/mine" />} nativeButton={false} size="sm">
            Play now
          </Button>
        </nav>

        <div className="mx-auto flex max-w-7xl flex-col justify-center px-5 pt-[12vh] pb-24">
          <p className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-[#FBBF24]/40 bg-black/40 px-3 py-1 text-xs uppercase tracking-[0.25em] text-[#FBBF24] backdrop-blur">
            <Gem className="size-3.5" /> Free demo wallet · no funds needed
          </p>
          <h1 className="max-w-3xl font-display text-5xl leading-[0.95] tracking-wide text-balance text-white sm:text-7xl">
            Dig deep. Strike gold. <span className="text-[#10B981]">Rule the caverns.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-balance text-white/75">
            A low-poly goblin mining strategy game. Equip your pickaxe, crack glowing crystal veins and build a $GUG empire beneath the world.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              render={<Link to="/mine" />}
              nativeButton={false}
              className="h-12 px-6 font-display text-lg tracking-wide shadow-[0_0_30px_rgba(16,185,129,0.45)]"
            >
              <Pickaxe className="size-5" /> ¡A Picar!
            </Button>
            <Button
              render={<Link to="/caverns" />}
              nativeButton={false}
              variant="secondary"
              className="h-12 px-6 text-base"
            >
              <Map className="size-5" /> Explore the caverns
            </Button>
          </div>
          <div className="mt-10 flex flex-wrap gap-6 text-sm text-white/70">
            {[
              { icon: Pickaxe, text: "Starter pickaxe + shovel" },
              { icon: Coins, text: "50 $GUG to repair" },
              { icon: Gem, text: "NFT tool drops" },
            ].map((b) => (
              <span key={b.text} className="flex items-center gap-2">
                <b.icon className="size-4 text-[#FBBF24]" /> {b.text}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-5 py-20">
        <p className="text-xs uppercase tracking-[0.25em] text-[#F59E0B]">The underground economy</p>
        <h2 className="mt-1 max-w-2xl font-display text-4xl tracking-wide text-balance">Every swing feeds a living goblin economy</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ delay: i * 0.07, duration: 0.5, ease }}
              className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-[#FBBF24]/40"
            >
              <div
                className="mb-4 flex size-11 items-center justify-center rounded-xl"
                style={{ background: `${f.color}1F`, color: f.color, boxShadow: `0 0 24px ${f.color}2A` }}
              >
                <f.icon className="size-5" />
              </div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{f.es}</p>
              <h3 className="font-display text-xl tracking-wide">{f.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{f.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Caverns */}
      <section className="border-y border-border bg-[#12121C] py-20">
        <div className="mx-auto max-w-7xl px-5">
          <h2 className="font-display text-4xl tracking-wide">The Six Great Caverns</h2>
          <p className="mt-2 max-w-xl text-muted-foreground">Each one is a syndicate with its own pool, taxes and temper.</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CAVERNS.map((c, i) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ delay: i * 0.06, duration: 0.45, ease }}
                className="relative overflow-hidden rounded-2xl border border-border bg-card p-5"
              >
                <div className="absolute -top-10 -right-10 size-32 rounded-full blur-2xl" style={{ background: `${c.color}40` }} />
                <h3 className="relative font-display text-xl tracking-wide" style={{ color: c.color }}>
                  {c.name}
                </h3>
                <p className="relative text-xs text-muted-foreground">{c.englishName}</p>
                <p className="relative mt-3 text-sm">{c.tagline}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-3xl px-5 py-24 text-center">
        <h2 className="font-display text-4xl tracking-wide text-balance sm:text-5xl">Your first vein is waiting</h2>
        <p className="mt-3 text-muted-foreground">Connect the free demo wallet and start digging in seconds.</p>
        <Button
          render={<Link to="/mine" />}
          nativeButton={false}
          className="mt-8 h-12 px-8 font-display text-lg tracking-wide"
        >
          <Pickaxe className="size-5" /> Enter the mines
        </Button>
      </section>

      <footer className="border-t border-border py-8 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Goblin Deep Mines. Demo economy: $GUG has no real-world value.
      </footer>
    </div>
  );
}
