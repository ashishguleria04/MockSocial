"use client";

import { ImageUp, Link2, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { useToast } from "@/components/shared/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { readImage } from "@/lib/utils";

interface ImagePickerProps {
  value: string | null;
  onChange: (value: string | null) => void;
  /** What the picture is for, e.g. "profile photo" */
  label: string;
}

/** Upload a picture, paste a link to one, or remove it. */
export function ImagePicker({ value, onChange, label }: ImagePickerProps) {
  const file = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();
  const [showLink, setShowLink] = useState(false);

  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        <Button variant="secondary" size="sm" onClick={() => file.current?.click()}>
          <ImageUp /> {value ? "Replace" : "Upload"}
          <span className="sr-only">{label}</span>
        </Button>
        <Button variant="ghost" size="sm" aria-expanded={showLink} onClick={() => setShowLink(!showLink)}>
          <Link2 /> Link
          <span className="sr-only">to a {label}</span>
        </Button>
        {value && (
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
