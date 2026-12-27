"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useToast } from "@/components/shared/toast";
import { getPlatform } from "@/lib/platforms";
import { decodeState } from "@/lib/url-state";
import { type MockupType, useChatStore } from "@/store/useChatStore";

/** Opens shared mockups (?s=) and app links from the landing page (?platform=, optionally &type=). */
export const UrlHydrator = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { showToast } = useToast();

  useEffect(() => {
    const shared = searchParams.get("s");
    const app = getPlatform(searchParams.get("platform") ?? "");
    if (!shared && !searchParams.has("platform")) return;

    const { importState, setPlatform, setMockupType } = useChatStore.getState();
    if (shared) {
      const decoded = decodeState(shared);
      if (decoded) importState(decoded);
      else showToast("That share link is broken or was cut off", "error");
    } else if (app) {
      setPlatform(app.id);
      const type = searchParams.get("type") as MockupType;
      if (app.types.includes(type)) setMockupType(type);
    }
    router.replace("/editor", { scroll: false });
  }, [searchParams, router, showToast]);

  return null;
};
