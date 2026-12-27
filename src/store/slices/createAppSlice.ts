import { StateCreator } from 'zustand';
import { Platform, MockupType, StatusBarConfig, ChatState } from '../useChatStore';
import { getPlatformColors } from '@/lib/platform-colors';
import { getPlatform, platformsFor } from '@/lib/platforms';

export type EditorTab = 'content' | 'design' | 'library';

export interface AppSlice {
  mockupType: MockupType;
  platform: Platform;
  statusBar: StatusBarConfig;
  isDarkMode: boolean;
  showWatermark: boolean;
  isMobileSheetOpen: boolean;

  setMockupType: (type: MockupType) => void;
  setPlatform: (platform: Platform) => void;
  updateStatusBar: (updates: Partial<StatusBarConfig>) => void;
  toggleDarkMode: (isDark: boolean) => void;
  toggleWatermark: (show: boolean) => void;
  wallpaper: string | null;
  setWallpaper: (url: string | null) => void;
  showKeyboard: boolean;
  toggleKeyboard: (show: boolean) => void;
  phoneStyle: 'default' | 'mini' | 'pro';
  setPhoneStyle: (style: 'default' | 'mini' | 'pro') => void;
  setMobileSheetOpen: (open: boolean) => void;
  /** Which editor panel is showing. The design panel has its own column on wide screens. */
  editorTab: EditorTab;
  setEditorTab: (tab: EditorTab) => void;
  /** Keep the status bar time in step with the real clock */
  liveTime: boolean;
  setLiveTime: (live: boolean) => void;
  /** Keep the phone's light/dark mode in step with the editor theme */
  syncTheme: boolean;
  setSyncTheme: (sync: boolean) => void;
}

export const createAppSlice: StateCreator<ChatState, [], [], AppSlice> = (set, get) => ({
  mockupType: 'chat',
  platform: 'signal',
  statusBar: {
    time: '9:41',
    batteryLevel: 100,
    showBatteryPercentage: true,
    signalStrength: 4,
    wifi: true,
  },
  isDarkMode: false,
  showWatermark: true,
  wallpaper: null,
  showKeyboard: false,
  phoneStyle: 'default',
  isMobileSheetOpen: false,
  editorTab: 'content',
  liveTime: false,
  syncTheme: false,

  setMockupType: (type) => {
    set({ mockupType: type });

    // Not every app has both a chat and a post design, so land on one that does
    if (!getPlatform(get().platform)?.types.includes(type)) {
      get().setPlatform(platformsFor(type)[0].id);
    }
  },
  setPlatform: (platform) => {
    const types = getPlatform(platform)?.types ?? [];
    const { mockupType } = get();
    set({ platform, mockupType: types.length && !types.includes(mockupType) ? types[0] : mockupType });

    // Update bubble colors according to new platform if custom colors are enabled
    const state = get();
    if (state.useCustomColors) {
      const colors = getPlatformColors(platform, state.isDarkMode);
      state.setMeBubbleColor(colors.me);
      state.setThemBubbleColor(colors.them);
    }
  },
  updateStatusBar: (updates) =>
    set((state) => ({ statusBar: { ...state.statusBar, ...updates } })),
  toggleDarkMode: (isDark) => {
    set({ isDarkMode: isDark });
    
    // Update colors if dark mode changes
    const state = get();
    if (state.useCustomColors) {
      const colors = getPlatformColors(state.platform, isDark);
      state.setMeBubbleColor(colors.me);
      state.setThemBubbleColor(colors.them);
    }
  },
  toggleWatermark: (show) => set({ showWatermark: show }),
  setWallpaper: (url) => set({ wallpaper: url }),
  toggleKeyboard: (show) => set({ showKeyboard: show }),
  setPhoneStyle: (style) => set({ phoneStyle: style }),
  setMobileSheetOpen: (open) => set({ isMobileSheetOpen: open }),
  setEditorTab: (tab) => set({ editorTab: tab }),
  setLiveTime: (live) => set({ liveTime: live }),
  setSyncTheme: (sync) => set({ syncTheme: sync }),
});

