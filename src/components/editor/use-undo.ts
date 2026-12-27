import { useCallback } from "react";
import { useToast } from "@/components/shared/toast";
import { type ChatState, useChatStore } from "@/store/useChatStore";

/** Runs a change right away and offers to take it back, instead of asking first. */
export function useUndoable() {
  const { showToast } = useToast();

  return useCallback(
    (message: string, change: () => void) => {
      const before = useChatStore.getState();
      change();
      const after = useChatStore.getState();
      const changed = (Object.keys(before) as (keyof ChatState)[]).filter((key) => before[key] !== after[key]);
      if (changed.length === 0) return;

      showToast(message, "success", {
        label: "Undo",
        onClick: () => after.importState(Object.fromEntries(changed.map((key) => [key, before[key]]))),
      });
    },
    [showToast],
  );
}
