import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createAppSlice, AppSlice } from './slices/createAppSlice';
import { createChatSlice, ChatSlice } from './slices/createChatSlice';
import { createPostSlice, PostSlice } from './slices/createPostSlice';
import { createSavedMockupsSlice, SavedMockupsSlice } from './slices/createSavedMockupsSlice';
import { generateRandomContact, generateRandomMessages, generateRandomPost } from '@/lib/autofill-utils';
import { getPlatformColors } from '@/lib/platform-colors';
import { DEFAULT_THEME } from '@/lib/theme';

export type Platform = 'signal' | 'imessage' | 'whatsapp' | 'discord' | 'instagram' | 'messenger' | 'telegram' | 'twitter' | 'slack' | 'teams' | 'x' | 'snapchat' | 'tiktok' | 'linkedin' | 'threads';
export type Sender = 'me' | 'them';
export type MessageStatus = 'sent' | 'delivered' | 'read';
export type MockupType = 'chat' | 'post';
export type PhoneStyle = 'default' | 'mini' | 'pro';
export type ExportQuality = 1 | 2 | 3;

export interface PostConfig {
  text: string;
  image: string | null;
  likes: string;
  comments: string;
  shares: string;
}

export interface Message {
  id: string;
  text: string;
  image?: string;
  sender: Sender;
  time: string;
  status: MessageStatus;
  replyToId?: string;
  reactions?: { emoji: string; count: number }[];
  bubbleColor?: string;
}

export interface StatusBarConfig {
  time: string;
  batteryLevel: number;
  showBatteryPercentage: boolean;
  signalStrength: number; // 0-4
  wifi: boolean;
}

export interface Contact {
  name: string;
  status: string;
  avatar: string | null;
}

// Combine all slice interfaces
export type ChatState = AppSlice & ChatSlice & PostSlice & SavedMockupsSlice & {
  exportQuality: ExportQuality;
  setExportQuality: (quality: ExportQuality) => void;
  generateRandomContent: () => void;
  resetState: () => void;
  importState: (state: Partial<ChatState>) => void;
};

export const useChatStore = create<ChatState>()(
  persist(
    (...a) => {
      const [set, get, api] = a;
      return {
        ...createAppSlice(...a),
        ...createChatSlice(...a),
        ...createPostSlice(...a),
        ...createSavedMockupsSlice(...a),
        exportQuality: 2,
        setExportQuality: (quality: ExportQuality) => set({ exportQuality: quality }),
        importState: (newState) => {
          set((state) => ({ ...state, ...newState }));
        },
        generateRandomContent: () => {
          const state = get();
          if (state.mockupType === 'chat') {
            state.updateContact(generateRandomContact());
            state.setMessages(generateRandomMessages(Math.floor(Math.random() * 5) + 3)); // 3 to 7 messages
          } else {
            state.updatePostConfig(generateRandomPost());
            state.updateContact(generateRandomContact());
          }
        },
        resetState: () => {
          set((state) => ({
            ...state,
            messages: [],
            contact: {
              name: '',
              status: '',
              avatar: null
            },
            postConfig: {
              text: '',
              image: null,
              likes: '',
              comments: '',
              shares: ''
            }
            // We intentionally don't reset platform, theme, or general settings
            // as the user likely wants to keep those preferences.
          }));
        }
      };
    },
    {
      name: 'chat-mockup-storage',
      version: 4, // Bumped: added collections
      migrate: (persistedState: unknown, version: number) => {
        const state = persistedState as Record<string, unknown>;
        if (version === 0) {
          // Ensure phoneStyle exists for very old state
          state.phoneStyle = 'default';
        }
        if (version < 2) {
          // Seed empty savedMockups array for users upgrading from v1
          state.savedMockups = [];
        }
        if (version < 3) {
          // The old colors were always set as a pair, so one that matches the app's own was not a choice
          const native = getPlatformColors(state.platform as Platform, Boolean(state.isDarkMode));
          const chosen = (color: unknown, own: string) => (state.useCustomColors && color !== own ? color : null);
          state.customTheme = {
            ...DEFAULT_THEME,
            enabled: Boolean(state.useCustomColors),
            sentBubbleColor: chosen(state.meBubbleColor, native.me),
            receivedBubbleColor: chosen(state.themBubbleColor, native.them),
          };
        }
        if (version < 4) {
          state.collections = [];
        }
        return state as unknown as ChatState;
      },
      partialize: (state) => ({
        // Selectively persist fields if needed, or persist everything
        mockupType: state.mockupType,
        platform: state.platform,
        contact: state.contact,
        messages: state.messages,
        statusBar: state.statusBar,
        postConfig: state.postConfig,
        isDarkMode: state.isDarkMode,
        showWatermark: state.showWatermark,
        phoneStyle: state.phoneStyle,
        exportQuality: state.exportQuality,
        savedMockups: state.savedMockups,
        collections: state.collections,
        customTheme: state.customTheme,
      }),
    }
  )
);
