import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { recordHistory, useHistory } from "./history";
import { useChatStore } from "./useChatStore";

const chat = () => useChatStore.getState();
const texts = () => chat().messages.map((m) => m.text);
/** Lets the current action end, then some time pass */
const wait = async (ms = 1000) => {
  await Promise.resolve();
  vi.advanceTimersByTime(ms);
};
const say = async (text: string) => {
  await wait();
  chat().addMessage({ text, sender: "me", time: "10:00", status: "read" });
};

describe("Undo and redo", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    recordHistory();
    chat().importState({ messages: [], liveTime: false, syncTheme: false });
    useHistory.setState({ past: [], future: [] });
  });
  afterEach(() => void vi.useRealTimers());

  it("steps back and forward through changes", async () => {
    await say("one");
    await say("two");
    useHistory.getState().undo();
    expect(texts()).toEqual(["one"]);
    useHistory.getState().undo();
    expect(texts()).toEqual([]);
    useHistory.getState().undo(); // nothing left, so nothing happens
    useHistory.getState().redo();
    useHistory.getState().redo();
    expect(texts()).toEqual(["one", "two"]);
  });

  it("forgets the redo steps after a new change", async () => {
    await say("one");
    useHistory.getState().undo();
    await say("other");
    expect(useHistory.getState().future).toHaveLength(0);
    useHistory.getState().redo();
    expect(texts()).toEqual(["other"]);
  });

  it("treats typing without a pause as one step", async () => {
    await wait();
    chat().updateContact({ name: "N" });
    await wait(100);
    chat().updateContact({ name: "Na" });
    await wait();
    chat().updateContact({ name: "Nad" });
    expect(useHistory.getState().past).toHaveLength(2);
    useHistory.getState().undo();
    expect(chat().contact.name).toBe("Na");
  });

  it("keeps edits to different messages apart", async () => {
    await say("one");
    await say("two");
    const [a, b] = chat().messages;
    await wait();
    chat().updateMessage(a.id, { text: "ONE" });
    await wait(200);
    chat().updateMessage(b.id, { text: "TWO" });
    useHistory.getState().undo();
    expect(texts()).toEqual(["ONE", "two"]);
  });

  it("takes back everything one click did", async () => {
    await say("one");
    await wait();
    const { name } = chat().contact;
    chat().updateContact({ name: "Autofilled" });
    vi.advanceTimersByTime(300); // drawing the screen in between can take a while
    chat().setMessages([]);
    expect(useHistory.getState().past).toHaveLength(2);
    useHistory.getState().undo();
    expect(texts()).toEqual(["one"]);
    expect(chat().contact.name).toBe(name);
  });

  it("ignores the live clock and changes that are not part of the mockup", async () => {
    chat().setLiveTime(true);
    chat().updateStatusBar({ time: "12:34" });
    chat().setEditorTab("library");
    chat().saveMockup("Kept");
    expect(useHistory.getState().past).toHaveLength(0);
  });
});
