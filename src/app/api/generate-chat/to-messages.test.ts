import { describe, expect, it } from "vitest";
import { toMessages } from "./to-messages";

describe("Messages written by AI", () => {
  it("links a reply to the message it quotes", () => {
    const [first, , third] = toMessages([
      { text: "Pizza or sushi?", sender: "them" },
      { text: "Also, what time?", sender: "them" },
      { text: "Sushi", sender: "me", replyTo: 1 },
    ]);
    expect(third.replyToId).toBe(first.id);
    expect(first).not.toHaveProperty("replyToId");
  });

  it.each([0, 2, 3, 99, -1, null, "soon"])("ignores %s, which is not an earlier message", (replyTo) => {
    const messages = toMessages([{ text: "One" }, { text: "Two", replyTo }, { text: "Three" }]);
    expect(messages[1]).not.toHaveProperty("replyToId");
  });

  it("fills in what is missing or unknown", () => {
    expect(toMessages([{ text: "Hi", status: "seen" }])[0]).toMatchObject({ text: "Hi", sender: "them", time: "9:00", status: "read" });
  });
});
