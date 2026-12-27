import { create } from "zustand";
import { type ChatState, useChatStore } from "./useChatStore";

/** What undo and redo cover: everything that changes how the mockup looks, but not saved mockups or panels. */
const TRACKED = [
  "mockupType", "platform", "contact", "messages", "postConfig", "statusBar", "isDarkMode", "wallpaper", "phoneStyle",
  "showWatermark", "showKeyboard", "isTyping", "useCustomColors", "meBubbleColor", "themBubbleColor",
] as const satisfies readonly (keyof ChatState)[];

type Snapshot = Pick<ChatState, (typeof TRACKED)[number]>;

const LIMIT = 100;
/** Changes to the same thing within this time, such as typing a word, count as one step */
const GROUP_MS = 600;

const snapshot = (s: ChatState) => Object.fromEntries(TRACKED.map((key) => [key, s[key]])) as unknown as Snapshot;

interface History {
  past: Snapshot[];
  future: Snapshot[];
  undo: () => void;
  redo: () => void;
}

let restoring = false;
let lastChange = { what: "", at: 0 };
/** True until the click or key press that made the last change has been handled */
let sameAction = false;

const restore = (to: Snapshot) => {
  restoring = true;
  useChatStore.setState(to);
  restoring = false;
  lastChange = { what: "", at: 0 };
};

export const useHistory = create<History>((set, get) => ({
  past: [],
  future: [],
  undo: () => {
    const { past, future } = get();
    const to = past.at(-1);
    if (!to) return;
    set({ past: past.slice(0, -1), future: [snapshot(useChatStore.getState()), ...future] });
    restore(to);
  },
  redo: () => {
    const { past, future } = get();
    const [to] = future;
    if (!to) return;
    set({ past: [...past, snapshot(useChatStore.getState())], future: future.slice(1) });
    restore(to);
  },
}));

/** Names what changed, down to the message, so typing in one message is not grouped with typing in the next. */
function describeChange(now: ChatState, before: ChatState) {
  return TRACKED.filter((key) => now[key] !== before[key])
    .map((key) => {
      if (key !== "messages") return key;
      if (now.messages.length !== before.messages.length) return `messages:${now.messages.length}`;
      return `messages:${now.messages.filter((m, i) => m !== before.messages[i]).map((m) => m.id)}`;
    })
    .join();
}

let recording = false;

/** Starts keeping history. Called once the saved mockup has loaded, so that loading is not a step. */
export function recordHistory() {
  if (recording) return;
  recording = true;

  useChatStore.subscribe((now, before) => {
    if (restoring) return;
    const what = describeChange(now, before);
    // The live clock and the matched theme change on their own, so they are not the user's steps
    if (!what || (now.liveTime && what === "statusBar") || (now.syncTheme && what === "isDarkMode")) return;

    const at = Date.now();
    // One click can change several things in a row, as Autofill does
    const sameStep = sameAction || (what === lastChange.what && at - lastChange.at < GROUP_MS);
    lastChange = { what, at };
    sameAction = true;
    queueMicrotask(() => (sameAction = false));
    const { past } = useHistory.getState();
    useHistory.setState({ past: sameStep ? past : [...past, snapshot(before)].slice(-LIMIT), future: [] });
  });
}
