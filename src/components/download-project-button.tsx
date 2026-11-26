import { Download } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";

/** Fixed bottom-left button that downloads the project's source code as a zip. */
export default function DownloadProjectButton() {
  return (
    <Button
      render={<a href="/goblin-deep-mines.zip" download="goblin-deep-mines.zip" />}
      nativeButton={false}
      size="sm"
      className="fixed bottom-4 left-4 z-50 cursor-pointer shadow-[0_0_20px_rgba(16,185,129,0.45)]"
    >
      <Download /> Descargar proyecto (.zip)
    </Button>
  );
}
