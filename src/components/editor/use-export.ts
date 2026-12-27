import { useState } from "react";
import { useToast } from "@/components/shared/toast";
import { useChatStore } from "@/store/useChatStore";

export type ExportFormat = "png" | "gif";

export function useExport() {
  const { showToast } = useToast();
  const [busy, setBusy] = useState<ExportFormat | null>(null);
  const [progress, setProgress] = useState(0);

  const run = async (format: ExportFormat) => {
    const node = document.getElementById("chat-canvas");
    if (!node || busy) return;
    setBusy(format);
    setProgress(0);
    try {
      const { download, renderGif, renderPng } = await import("@/lib/export-utils");
      const { mockupType, platform, exportQuality } = useChatStore.getState();
      const name = `${mockupType}_${platform}_${Date.now()}`;
      if (format === "png") {
        download(await renderPng(node, exportQuality), `mockup_${name}.png`);
      } else {
        // GIFs have no soft edges, so the phone's corners take the page color
        const background = getComputedStyle(document.body).backgroundColor;
        download(await renderGif(node, background, setProgress), `mockup_animated_${name}.gif`);
      }
      showToast(`${format.toUpperCase()} saved to your downloads`, "success");
    } catch (error) {
      console.error(error);
      showToast(
        `The ${format.toUpperCase()} could not be made. If you used an image link, upload the picture instead.`,
        "error",
      );
    } finally {
      setBusy(null);
    }
  };

  return { busy, progress, run };
}
