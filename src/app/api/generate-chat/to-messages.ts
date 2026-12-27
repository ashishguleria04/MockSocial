import type { Message } from "@/store/useChatStore";

/** Turns the model's answer into messages. It names a quoted message by its number, counting from 1. */
export function toMessages(written: Record<string, unknown>[]): Message[] {
  const ids = written.map(() => crypto.randomUUID() as string);
  return written.map((message, i) => {
    const quoted = Number(message.replyTo) - 1;
    return {
      id: ids[i],
      text: String(message.text || ""),
      sender: message.sender === "me" ? "me" : "them",
      time: String(message.time || `${9 + Math.floor(i / 4)}:${String((i * 3) % 60).padStart(2, "0")}`),
      status: message.status === "sent" || message.status === "delivered" ? message.status : "read",
      // Only an earlier message can be quoted
      ...(quoted >= 0 && quoted < i && { replyToId: ids[quoted] }),
    };
  });
}
