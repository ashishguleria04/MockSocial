import { describe, expect, it } from 'vitest';
import { generateRandomContact, generateRandomMessages, generateRandomPost } from './autofill-utils';

describe('Autofill', () => {
    it('writes a conversation without repeating a line', () => {
        const messages = generateRandomMessages(7);
        expect(messages).toHaveLength(7);
        expect(new Set(messages.map((m) => m.text)).size).toBe(7);
        expect(new Set(messages.map((m) => m.id)).size).toBe(7);
    });

    it('only uses pictures served by the app, so exports work offline', () => {
        for (let i = 0; i < 50; i++) {
            for (const picture of [generateRandomContact().avatar, generateRandomPost().image]) {
                if (picture) expect(picture).toMatch(/^\/demo\//);
            }
        }
    });
});
