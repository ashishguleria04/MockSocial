import { useSyncExternalStore } from "react";

/** Only for components that never render on the server. */
export const useMediaQuery = (query: string) =>
  useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
  );
