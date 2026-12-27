import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { platformsFor } from '@/lib/platforms';
import { demoSkin, DEMO_POST } from '@/lib/demo';
import type { Message, Platform } from '@/store/useChatStore';
import { Phone } from './Phone';
import { SkinDataProvider, type SkinData } from './skin-data';

const MESSAGES: Message[] = [
    { id: 'a', text: 'first message', sender: 'them', time: '10:00', status: 'read' },
    {
        id: 'b', text: 'second message', sender: 'me', time: '10:01', status: 'read',
        image: '/photo.png', replyToId: 'a', reactions: [{ emoji: '🔥', count: 3 }],
    },
];

const chat = (platform: Platform, extra: Partial<SkinData> = {}) =>
    render(
        <SkinDataProvider value={{ ...demoSkin(platform, false, MESSAGES), ...extra }}>
            <Phone type="chat" />
        </SkinDataProvider>
    );

describe('Phone', () => {
    afterEach(cleanup);

    describe.each(platformsFor('chat').map((p) => p.id))('%s chat', (platform) => {
        it('draws text, image, reply and reaction, and marks each message for GIF export', async () => {
            const { container } = chat(platform);
            await screen.findByText('second message');

            // Once as a message, once quoted in the reply
            expect(screen.getAllByText('first message')).toHaveLength(2);
            expect(container.querySelector('img[src="/photo.png"]')).not.toBeNull();
            expect(container.textContent).toContain('🔥');
            expect(container.querySelectorAll('[data-message]')).toHaveLength(2);
            expect(container.querySelectorAll('[data-scroll]')).toHaveLength(1);
        });

        it('shows typing and sends what is typed into the phone', async () => {
            const addMessage = vi.fn();
            const { container } = chat(platform, { isTyping: true, addMessage });
            await screen.findByText('second message');
            expect(container.querySelector('[aria-label="typing"]') ?? screen.getByText(/is typing/)).toBeTruthy();

            const input = screen.getByLabelText('Type a message in the phone');
            fireEvent.change(input, { target: { value: ' hello ' } });
            fireEvent.click(screen.getByLabelText('Send message'));
            expect(addMessage).toHaveBeenCalledWith(expect.objectContaining({ text: 'hello', sender: 'me' }));
        });
    });

    it.each(platformsFor('post').map((p) => p.id))('%s post shows its text, image and counts', async (platform) => {
        const { container } = render(
            <SkinDataProvider value={demoSkin(platform, true)}>
                <Phone type="post" />
            </SkinDataProvider>
        );
        await screen.findByText(DEMO_POST.text, { exact: false });
        expect(container.querySelector(`img[src="${DEMO_POST.image}"]`)).not.toBeNull();
        for (const count of [DEMO_POST.likes, DEMO_POST.comments, DEMO_POST.shares]) {
            expect(container.textContent).toContain(count);
        }
    });
});
