import { clock } from '@/lib/utils';
import { Contact, Message, PostConfig } from '@/store/useChatStore';

// Authentic chat messages for realistic autofill
const chatMessages = [
    "Hey, how are you doing?",
    "Did you see that video I sent?",
    "I'll be there in 5 minutes!",
    "Can we reschedule for tomorrow?",
    "That sounds amazing! 🎉",
    "Let me check my calendar.",
    "Sorry, I missed your call.",
    "Omg you won't believe what happened...",
    "Are you free this weekend?",
    "Sounds good to me.",
    "K.",
    "😂😂😂",
    "Where are we meeting?",
    "Just sent you the files.",
    "Happy Birthday!! 🎂",
    "On my way!",
    "Can you call me?",
    "No way!",
    "Dinner tonight?",
    "See you soon 👋"
];

// Captions with a picture that fits them. Everything is served from /public, so exports never wait on another site.
const posts: Pick<PostConfig, 'text' | 'image'>[] = [
    { text: "Just another day in paradise! 🌴 #vacation #vibes", image: "/demo/sunset.svg" },
    { text: "Golden hour ✨", image: "/demo/sunset.svg" },
    { text: "Throwback to this amazing trip.", image: "/demo/sunset.svg" },
    { text: "Coffee first, schemes later. ☕️", image: "/demo/coffee.svg" },
    { text: "Monday blues...", image: "/demo/coffee.svg" },
    { text: "The cat has learned to order his own dinner. He tips 0%.", image: "/demo/dinner.svg" },
    { text: "So grateful for this amazing team! 🙌", image: null },
    { text: "New project coming soon... stay tuned! 👀", image: null },
    { text: "Can't believe it's already Friday!", image: null },
    { text: "Life is better when you're laughing.", image: null },
];

const people: Pick<Contact, 'name' | 'avatar'>[] = [
    { name: "Marcus Bell", avatar: "/demo/person-1.svg" },
    { name: "Clara Lindqvist", avatar: "/demo/person-2.svg" },
    { name: "Inés Navarro", avatar: "/demo/person-3.svg" },
    { name: "Tom Hartley", avatar: "/demo/person-4.svg" },
    { name: "Priya Raman", avatar: null },
    { name: "Yusuf Demir", avatar: null },
];

const between = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = <T,>(items: T[]) => items[between(0, items.length - 1)];

export const generateRandomContact = (): Partial<Contact> => ({
    ...pick(people),
    status: pick(['Online', 'Busy', 'At the gym', 'Sleeping', 'Urgent calls only', 'In a meeting']),
});

export const generateRandomMessages = (count: number = 5): Message[] => {
    const lines = [...chatMessages];
    const time = new Date();
    // Go back some time to start the conversation
    time.setMinutes(time.getMinutes() - count * 3);

    return Array.from({ length: count }, () => {
        time.setMinutes(time.getMinutes() + between(1, 3));
        return {
            id: crypto.randomUUID(),
            // Taken out of the list, so nobody says the same thing twice
            text: lines.splice(between(0, lines.length - 1), 1)[0],
            sender: Math.random() < 0.5 ? 'me' : 'them',
            time: clock(time),
            status: 'read',
        };
    });
};

export const generateRandomPost = (): Partial<PostConfig> => ({
    ...pick(posts),
    likes: `${between(1, 98)}.${between(1, 9)}K`,
    comments: between(120, 2400).toLocaleString('en-US'),
    shares: String(between(12, 900)),
});
