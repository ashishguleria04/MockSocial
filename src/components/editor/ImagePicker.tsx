"use client";

import { ImageUp, Link2, Trash2, X } from "lucide-react";
import { useRef, useState } from "react";
import { useToast } from "@/components/shared/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn, readImage } from "@/lib/utils";
import { useImageDrop } from "./use-image-drop";

interface ImagePickerProps {
  value: string | null;
  onChange: (value: string | null) => void;
  /** What the picture is for, e.g. "profile photo" */
  label: string;
  /** Shows the picture, or an area to drop one on */
  dropArea?: boolean;
}

/** Upload a picture, paste a link to one, or remove it. */
export function ImagePicker({ value, onChange, label, dropArea }: ImagePickerProps) {
  const file = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();
  const [showLink, setShowLink] = useState(false);
  const { dropping, target } = useImageDrop(onChange);

  return (
    <div>
      {dropArea && (
        <div {...target} className="relative mb-2">
          {value && (
            // eslint-disable-next-line @next/next/no-img-element -- a data URL or any host
            <img src={value} alt="" className="max-h-44 w-full rounded-xl object-cover" />
          )}
          {value && (
            <button
              type="button"
              aria-label={`Remove ${label}`}
              title={`Remove ${label}`}
              onClick={() => onChange(null)}
              className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-foreground text-background max-lg:size-10"
            >
              <X className="size-4" />
            </button>
          )}
          {(!value || dropping) && (
            <button
              type="button"
              onClick={() => file.current?.click()}
              className={cn(
                "grid w-full place-items-center gap-1 rounded-xl border-2 border-dashed px-4 py-7 text-center text-sm transition-colors",
                dropping ? "border-foreground bg-secondary" : "border-input text-muted-foreground hover:border-foreground hover:text-foreground",
                value && "pointer-events-none absolute inset-0 content-center",
              )}
            >
              <ImageUp className="size-5" />
              <span className="font-semibold">{dropping ? "Drop to use it" : "Drop an image, or choose one"}</span>
            </button>
          )}
        </div>
      )}
      <div className="flex flex-wrap gap-1.5">
        {(!dropArea || value) && (
          <Button variant="secondary" size="sm" onClick={() => file.current?.click()}>
            <ImageUp /> {value ? "Replace" : "Upload"}
            <span className="sr-only">{label}</span>
          </Button>
        )}
        <Button variant="ghost" size="sm" aria-expanded={showLink} onClick={() => setShowLink(!showLink)}>
          <Link2 /> Link
          <span className="sr-only">to a {label}</span>
        </Button>
        {value && !dropArea && (
          <Button variant="ghost" size="icon" aria-label={`Remove ${label}`} title={`Remove ${label}`} onClick={() => onChange(null)}>
            <Trash2 />
          </Button>
        )}
      </div>
      {showLink && (
        <Input
          type="url"
          autoFocus
          aria-label={`Link to a ${label}`}
          placeholder="https://"
          value={value?.startsWith("data:") ? "" : (value ?? "")}
          onChange={(e) => onChange(e.target.value.trim() || null)}
          className="mt-2"
        />
      )}
      <input
        ref={file}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const picked = e.target.files?.[0];
          e.target.value = "";
          if (!picked) return;
          try {
            onChange(await readImage(picked));
            setShowLink(false);
          } catch {
            showToast("That image could not be read", "error");
          }
        }}
      />
    </div>
  );
}
