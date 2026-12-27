import { beforeEach, describe, expect, it } from "vitest";
import { type Message, useChatStore } from "../useChatStore";

const chat = () => useChatStore.getState();
const message = (id: string, extra: Partial<Message> = {}): Message => ({ id, text: id, sender: "me", time: "10:00", status: "read", ...extra });

describe("Several messages at once", () => {
  beforeEach(() => chat().setMessages([message("a"), message("b"), message("c", { replyToId: "a" }), message("d")]));

  it("deletes them", () => {
    chat().deleteMessages(["a", "c"]);
    expect(chat().messages.map((m) => m.id)).toEqual(["b", "d"]);
  });

  it("puts copies after the last one, in order and with new ids", () => {
    const ids = chat().duplicateMessages(["c", "a"]);
    expect(chat().messages.map((m) => m.text)).toEqual(["a", "b", "c", "a", "c", "d"]);
    expect(chat().messages.slice(3, 5).map((m) => m.id)).toEqual(ids);
    expect(new Set(chat().messages.map((m) => m.id)).size).toBe(6);
  });

  it("points a copied reply at the copied message, or at the original when that was not copied", () => {
    const [a, c] = chat().duplicateMessages(["a", "c"]);
    expect(chat().messages.find((m) => m.id === c)?.replyToId).toBe(a);
    const [again] = chat().duplicateMessages(["c"]);
    expect(chat().messages.find((m) => m.id === again)?.replyToId).toBe("a");
  });

  it("does nothing without a selection", () => {
    const before = chat().messages;
    expect(chat().duplicateMessages([])).toEqual([]);
    expect(chat().messages).toBe(before);
  });
});
