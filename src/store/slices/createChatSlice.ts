import { StateCreator } from 'zustand';
import { Contact, Message } from '../useChatStore';

export interface ChatSlice {
    contact: Contact;
    messages: Message[];
    useCustomColors: boolean;
    meBubbleColor: string | null;
    themBubbleColor: string | null;
    isTyping: boolean;

    updateContact: (contact: Partial<Contact>) => void;
    addMessage: (message: Omit<Message, 'id'>) => void;
    setMessages: (messages: Message[]) => void;
    updateMessage: (id: string, updates: Partial<Message>) => void;
    deleteMessages: (ids: string[]) => void;
    /** Puts copies right after the last of these messages, and gives back the copies' ids. */
    duplicateMessages: (ids: string[]) => string[];
    reorderMessages: (fromIndex: number, toIndex: number) => void;
    setUseCustomColors: (use: boolean) => void;
    setMeBubbleColor: (color: string | null) => void;
    setThemBubbleColor: (color: string | null) => void;
    setIsTyping: (isTyping: boolean) => void;
}

export const createChatSlice: StateCreator<ChatSlice> = (set, get) => ({
    contact: {
        name: 'Friend',
        status: 'Online',
        avatar: null,
    },
    useCustomColors: false,
    meBubbleColor: null,
    themBubbleColor: null,
    isTyping: false,
    messages: [
        {
            id: '1',
            text: 'Hey!',
            sender: 'me',
            time: '10:00',
            status: 'read',
        },
        {
            id: '2',
            text: 'Want to build an app?',
            sender: 'me',
            time: '10:01',
            status: 'read',
        },
        {
            id: '3',
            text: 'Exactly!',
            sender: 'them',
            time: '10:02',
            status: 'read',
        },
    ],

    updateContact: (updates) =>
        set((state) => ({ contact: { ...state.contact, ...updates } })),
    setMessages: (messages) => set({ messages }),
    addMessage: (msg) =>
        set((state) => ({
            messages: [
                ...state.messages,
                { ...msg, id: crypto.randomUUID() },
            ],
        })),
    updateMessage: (id, updates) =>
        set((state) => ({
            messages: state.messages.map((m) =>
                m.id === id ? { ...m, ...updates } : m
            ),
        })),
    deleteMessages: (ids) =>
        set((state) => ({
            messages: state.messages.filter((m) => !ids.includes(m.id)),
        })),
    duplicateMessages: (ids) => {
        const { messages } = get();
        const originals = messages.filter((m) => ids.includes(m.id));
        if (originals.length === 0) return [];
        const newIds = new Map(originals.map((m) => [m.id, crypto.randomUUID() as string]));
        const copies = originals.map((m) => ({
            ...m,
            id: newIds.get(m.id)!,
            // A copied reply answers the copied question, if that was copied too
            replyToId: m.replyToId && (newIds.get(m.replyToId) ?? m.replyToId),
        }));
        set({ messages: messages.toSpliced(messages.indexOf(originals.at(-1)!) + 1, 0, ...copies) });
        return copies.map((m) => m.id);
    },
    reorderMessages: (fromIndex, toIndex) =>
        set((state) => {
            const newMessages = [...state.messages];
            const [movedMessage] = newMessages.splice(fromIndex, 1);
            newMessages.splice(toIndex, 0, movedMessage);
            return { messages: newMessages };
        }),
    setUseCustomColors: (use) => set({ useCustomColors: use }),
    setMeBubbleColor: (color) => set({ meBubbleColor: color }),
    setThemBubbleColor: (color) => set({ themBubbleColor: color }),
    setIsTyping: (isTyping) => set({ isTyping }),
});
