import { Plus } from "lucide-react";

const FAQS = [
  {
    question: "Do I need an account?",
    answer: "No. Open the editor and start typing.",
  },
  {
    question: "Where do my chats go?",
    answer:
      "They stay in your browser. A share link carries the mockup inside the address itself, so there is no database behind it. The one exception is the AI writer, which sends your prompt to Google's Gemini.",
  },
  {
    question: "Which apps can it draw?",
    answer:
      "Chats in WhatsApp, iMessage, Instagram, Messenger, Telegram, Signal, Discord, Slack, Teams, X, Snapchat and TikTok. Posts on Instagram, X, LinkedIn and Threads.",
  },
  {
    question: "Does it work on a phone?",
    answer: "Yes. The controls slide up from the bottom and the mockup stays in view while you edit.",
  },
  {
    question: "How big are the images?",
    answer: "Up to 1110 by 2172 pixels for the standard phone, at the 3× setting. That stays sharp in slides, decks and print.",
  },
  {
    question: "Is there anything I shouldn't use it for?",
    answer:
      "Passing a mockup off as a real conversation. It is made for design work, stories, memes, lessons and demos. The watermark is on by default so people can tell what they are looking at.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="page grid gap-10 py-16 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:py-20">
      <h2 className="display text-[clamp(2.250rem,4.500vw,3.750rem)]">Good questions</h2>
      <div className="grid gap-3">
        {FAQS.map(({ question, answer }, i) => (
          <details key={question} name="faq" open={i === 0} className="group">
            <summary className="bubble-them flex w-fit max-w-[92%] list-none items-center gap-4 bg-secondary py-3.5 pl-5 pr-4 text-lg font-semibold leading-snug transition-colors [--bubble:1.500rem] hover:bg-border dark:hover:bg-input [&::-webkit-details-marker]:hidden">
              {question}
              <Plus className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-45" />
            </summary>
            <p className="bubble-me ml-auto mt-2 w-fit max-w-[92%] bg-primary px-5 py-3.5 leading-relaxed text-primary-foreground animate-message-in [--bubble:1.500rem] sm:max-w-[80%]">
              {answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
