import { describe, it, expect, beforeEach } from 'vitest';
import { useChatStore } from '../useChatStore';

describe('App Slice Management', () => {
    beforeEach(() => {
        // Reset state before each test
        useChatStore.getState().resetState();
    });

    it('should initialize with default app state', () => {
        const state = useChatStore.getState();
        expect(state.mockupType).toBe('chat');
        expect(state.platform).toBe('signal');
        expect(state.isDarkMode).toBe(false);
        expect(state.showWatermark).toBe(true);
        expect(state.showKeyboard).toBe(false);
        expect(state.phoneStyle).toBe('default');
    });

    it('should toggle dark mode properly', () => {
        const { toggleDarkMode } = useChatStore.getState();
        toggleDarkMode(true);
        expect(useChatStore.getState().isDarkMode).toBe(true);

        toggleDarkMode(false);
        expect(useChatStore.getState().isDarkMode).toBe(false);
    });

    it('should change phone styles properly', () => {
        const { setPhoneStyle } = useChatStore.getState();
        setPhoneStyle('pro');
        expect(useChatStore.getState().phoneStyle).toBe('pro');
    });

    it('should move to an app that supports the new mockup type', () => {
        const { setPlatform, setMockupType } = useChatStore.getState();
        setMockupType('chat');
        setPlatform('whatsapp');
        setMockupType('post');
        expect(useChatStore.getState().platform).toBe('instagram');

        // Apps with both designs stay put
        setPlatform('x');
        setMockupType('chat');
        expect(useChatStore.getState().platform).toBe('x');
    });

    it('should switch the mockup type when the app only has the other one', () => {
        const { setPlatform, setMockupType } = useChatStore.getState();
        setMockupType('chat');
        setPlatform('linkedin');
        expect(useChatStore.getState().mockupType).toBe('post');
        setPlatform('discord');
        expect(useChatStore.getState().mockupType).toBe('chat');
    });
});
