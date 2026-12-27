import { describe, expect, it } from "vitest";
import { useChatStore } from "@/store/useChatStore";
import { decodeState, encodeState } from "./url-state";

const share = (changes = {}) => decodeState(encodeState({ ...useChatStore.getInitialState(), ...changes }));

describe("Share links", () => {
  it("keep which message a reply answers", () => {
    const messages = [
      { id: "a", text: "Pizza or sushi?", sender: "them", time: "10:00", status: "read" },
      { id: "b", text: "Sushi", sender: "me", time: "10:01", status: "read", replyToId: "a" },
    ];
    expect(share({ messages })?.messages).toEqual(messages);
  });
});
