import { type DragEvent, useState } from "react";
import { useToast } from "@/components/shared/toast";
import { readImage } from "@/lib/utils";

/** Makes an element accept a dropped picture. Spread `target` on it, and use `dropping` to highlight it. */
export function useImageDrop(onImage: (image: string) => void) {
  const { showToast } = useToast();
  const [dropping, setDropping] = useState(false);

  return {
    dropping,
    target: {
      onDragOver: (e: DragEvent) => {
        e.preventDefault();
        setDropping(true);
      },
      onDragLeave: (e: DragEvent) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setDropping(false);
      },
      onDrop: async (e: DragEvent) => {
        e.preventDefault();
        setDropping(false);
        const file = [...e.dataTransfer.files].find((f) => f.type.startsWith("image/"));
        if (!file) return showToast("Drop an image file, like a PNG or JPG", "error");
        try {
          onImage(await readImage(file));
        } catch {
          showToast("That image could not be read", "error");
        }
      },
    },
  };
}
