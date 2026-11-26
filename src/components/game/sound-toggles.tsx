import { useEffect } from "react";
import { Music, Music2, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip.tsx";
import { startAmbience, stopAmbience } from "@/lib/game/audio.ts";
import { gameActions, useGame } from "@/lib/game/store.ts";

export default function SoundToggles() {
  const { settings } = useGame();

  useEffect(() => {
    if (settings.music) startAmbience();
    else stopAmbience();
  }, [settings.music]);
  useEffect(() => () => stopAmbience(), []);

  const toggles = [
    {
      label: settings.sfx ? "Mute sound effects" : "Turn on sound effects",
      on: settings.sfx,
      icon: settings.sfx ? Volume2 : VolumeX,
      onClick: () => gameActions.updateSettings({ sfx: !settings.sfx }),
    },
    {
      label: settings.music ? "Stop cave ambience" : "Play cave ambience",
      on: settings.music,
      icon: settings.music ? Music : Music2,
      onClick: () => gameActions.updateSettings({ music: !settings.music }),
    },
  ];

  return (
    <div className="flex items-center gap-0.5">
      {toggles.map((t) => (
        <Tooltip key={t.label}>
          <TooltipTrigger
            render={
              <Button
                size="icon-sm"
                variant="ghost"
                aria-label={t.label}
                onClick={t.onClick}
                className={t.on ? "text-[#FBBF24]" : "text-muted-foreground"}
              />
            }
          >
            <t.icon />
          </TooltipTrigger>
          <TooltipContent>{t.label}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}
