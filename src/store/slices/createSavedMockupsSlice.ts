import { StateCreator } from 'zustand';
import { type CustomTheme, DEFAULT_THEME } from '@/lib/theme';
import {
  Contact,
  Message,
  Platform,
  MockupType,
  StatusBarConfig,
  PostConfig,
  PhoneStyle,
} from '../useChatStore';

export interface SavedMockup {
  id: string;
  name: string;
  createdAt: number; // unix ms
  platform: Platform;
  mockupType: MockupType;
  contact: Contact;
  messages: Message[];
  statusBar: StatusBarConfig;
  postConfig: PostConfig;
  isDarkMode: boolean;
  wallpaper: string | null;
  phoneStyle: PhoneStyle;
  /** Missing in mockups saved before custom themes */
  customTheme?: CustomTheme;
  /** Missing when the mockup is in no collection */
  collectionId?: string;
}

export interface MockupCollection {
  id: string;
  name: string;
  color: string;
  createdAt: number; // unix ms
}

// The slice only needs read access to the rest of the store when saving,
// so we type the "get" parameter loosely.
export interface SavedMockupsSlice {
  savedMockups: SavedMockup[];
  saveMockup: (name: string) => void;
  loadMockup: (id: string) => void;
  deleteMockup: (id: string) => void;

  collections: MockupCollection[];
  /** Gives back the new collection's id. */
  createCollection: (name: string, color: string) => string;
  renameCollection: (id: string, name: string) => void;
  /** Keeps the mockups in it unless told to delete them too. */
  deleteCollection: (id: string, deleteMockups?: boolean) => void;
  assignToCollection: (mockupId: string, collectionId: string | null) => void;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const createSavedMockupsSlice: StateCreator<any, [], [], SavedMockupsSlice> =
  (set, get) => ({
    savedMockups: [],

    saveMockup: (name: string) => {
      const state = get();
      const snapshot: SavedMockup = {
        id: crypto.randomUUID(),
        name: name.trim() || `Mockup ${new Date().toLocaleString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' })}`,
        createdAt: Date.now(),
        platform: state.platform as Platform,
        mockupType: state.mockupType as MockupType,
        contact: { ...(state.contact as Contact) },
        messages: [...(state.messages as Message[])],
        statusBar: { ...(state.statusBar as StatusBarConfig) },
        postConfig: { ...(state.postConfig as PostConfig) },
        isDarkMode: state.isDarkMode as boolean,
        wallpaper: state.wallpaper as string | null,
        phoneStyle: state.phoneStyle as PhoneStyle,
        customTheme: state.customTheme as CustomTheme,
      };
      set((s: SavedMockupsSlice) => ({ savedMockups: [snapshot, ...s.savedMockups] }));
    },

    loadMockup: (id: string) => {
      const { savedMockups } = get() as SavedMockupsSlice;
      const snap = savedMockups.find((m) => m.id === id);
      if (!snap) return;
      set({
        platform: snap.platform,
        mockupType: snap.mockupType,
        contact: { ...snap.contact },
        messages: [...snap.messages],
        statusBar: { ...snap.statusBar },
        postConfig: { ...snap.postConfig },
        isDarkMode: snap.isDarkMode,
        wallpaper: snap.wallpaper,
        phoneStyle: snap.phoneStyle,
        customTheme: snap.customTheme ?? DEFAULT_THEME,
      });
    },

    deleteMockup: (id: string) => {
      set((s: SavedMockupsSlice) => ({ savedMockups: s.savedMockups.filter((m) => m.id !== id) }));
    },

    collections: [],

    createCollection: (name: string, color: string) => {
      const collection: MockupCollection = { id: crypto.randomUUID(), name: name.trim() || 'New collection', color, createdAt: Date.now() };
      set((s: SavedMockupsSlice) => ({ collections: [...s.collections, collection] }));
      return collection.id;
    },

    renameCollection: (id: string, name: string) => {
      set((s: SavedMockupsSlice) => ({ collections: s.collections.map((c) => (c.id === id ? { ...c, name } : c)) }));
    },

    deleteCollection: (id: string, deleteMockups = false) => {
      set((s: SavedMockupsSlice) => ({
        collections: s.collections.filter((c) => c.id !== id),
        savedMockups: deleteMockups
          ? s.savedMockups.filter((m) => m.collectionId !== id)
          : s.savedMockups.map((m) => (m.collectionId === id ? { ...m, collectionId: undefined } : m)),
      }));
    },

    assignToCollection: (mockupId: string, collectionId: string | null) => {
      set((s: SavedMockupsSlice) => ({
        savedMockups: s.savedMockups.map((m) => (m.id === mockupId ? { ...m, collectionId: collectionId ?? undefined } : m)),
      }));
    },
  });
