# MockSocial Architecture

> Detailed technical documentation of the MockSocial project architecture.

---

## Table of Contents

1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [High-Level Architecture](#high-level-architecture)
4. [Core Components](#core-components)
5. [State Management](#state-management)
6. [Data Flow](#data-flow)
7. [Skin System](#skin-system)
8. [URL-Based State Sharing](#url-based-state-sharing)
9. [Smart Autofill System](#smart-autofill-system)
10. [Mobile Responsiveness](#mobile-responsiveness)
11. [Project Structure](#project-structure)

---

## Overview

MockSocial is a web application that generates high-fidelity social media chat mockups. Users can create realistic simulations of various messaging platforms (WhatsApp, Signal, iMessage, etc.) directly in the browser, export them as images, and share configurations via URL.

### Key Capabilities

- **Multi-platform skins**: Support for 15+ messaging platforms
- **Two mockup types**: Chat conversations and social media posts
- **Real-time editing**: Live visual editing with instant preview including advanced contexts like replies and reactions
- **No database required**: State fully encoded in URL for sharing
- **Smart content generation**: One-click sample content + AI-powered contextual conversations via Gemini
- **Animated Exports**: Generate `.gif` files on the client that play a chat one message at a time
- **Saved Mockups**: Persistent named snapshots of any mockup configuration with one-click restore, stored in `localStorage` via Zustand persist
- **Fully Mobile Responsive**: Panels open as a bottom sheet with the phone still in view above them

---

## Tech Stack

| Technology | Purpose | Version |
|------------|---------|---------|
| **Next.js 16** | Framework & routing | ^16.1.1 |
| **React 19** | UI library | ^19.2.3 |
| **TypeScript** | Type safety | ^5.9.3 |
| **Tailwind CSS v4** | Styling | ^4.1.18 |
| **Zustand** | State management | ^5.0.10 |
| **Framer Motion** | Animations | ^12.26.1 |
| **LZ-String** | URL compression | ^1.5.0 |
| **html-to-image** | Screenshot export | ^1.11.13 |
| **modern-gif** | Animated GIF export | ^2.0.4 |
| **@dnd-kit** | Drag-and-drop | ^6.3.1 / ^10.0.0 |
| **lucide-react** | Icons | ^0.562.0 |
| **@google/generative-ai** | AI conversation generation | ^0.24.1 |
| **emoji-picker-react** | Emoji input (lazy-loaded) | ^4.17.3 |
| **@vercel/analytics** | Page-view analytics | ^2.0.1 |
| **@vercel/speed-insights** | Web vitals monitoring | ^2.0.0 |
| **Vitest** | Unit testing | ^4.0.18 |

---

## High-Level Architecture

```
┌───────────────────────────────┐        ┌──────────────────────────┐
│ Editor panels                 │ writes │ Zustand store            │
│  AppDock       app, chat/post │───────▶│  App    platform, theme  │
│  ContentPanel  messages, post │        │  Chat   messages, contact│
│  DesignPanel   look, export   │        │  Post   postConfig       │
│  LibraryPanel  templates,saves│        │  Saved  savedMockups     │
└───────────────────────────────┘        └────────────┬─────────────┘
                                                      │ useSkin()
                                                      ▼
┌───────────────────────────────────────────────────────────────────┐
│ Stage                                                             │
│  └─ Phone            frame, keyboard, watermark, home indicator   │
│      └─ Skin         WhatsAppSkin / SignalSkin / ...              │
│          └─ StatusBar                                             │
└───────────────────────────────────────────────────────────────────┘
```

The home page draws the same `Phone` with sample data by wrapping it in `SkinDataProvider`, so it never touches the store.

### Data Flow

1. **User Input**: User modifies settings in an editor panel (e.g., changes message, selects platform)
2. **State Update**: The panel calls Zustand store actions to update state
3. **Re-render**: React re-renders affected components with new state
4. **Skin Update**: Phone detects platform change, renders appropriate skin component
5. **Export/Share**: User can export as PNG or generate shareable URL

---

## Core Components

### 1. Phone (`src/components/phone/Phone.tsx`)

The whole device. It picks the skin for the current platform and mockup type, and adds the frame, keyboard, watermark and home indicator.

```tsx
<Phone type="chat" size="default" watermark />
```

`PhoneScale` wraps it wherever it has to shrink, taking its factor from the CSS variable `--scale`.

### 2. Editor (`src/components/editor/Editor.tsx`)

Lays out the workspace and owns the dialogs, the keyboard shortcuts, and the live clock and theme sync.

- **AppDock**: Every app, plus the switch between chat and post
- **ContentPanel**: Messages (add, edit, reorder, react, reply), contact, or post fields
- **DesignPanel**: Light or dark, custom theme, wallpaper, status bar, phone size, export size
- **LibraryPanel**: Templates and saved mockups
- **Stage**: The phone, scaled to fit. Images dropped here go into the mockup

### 3. Skin Components (`src/components/skins/*.tsx`)

Platform-specific UI implementations. Parts they share, such as the message list, quotes, reactions and the composer, live in `kit.tsx`.

**Skin Interface:**
```typescript
// From SkinDataProvider when there is one, otherwise from the store
const { contact, messages, isDarkMode, wallpaper, statusBar, postConfig } = useSkin();
```

**Available Skins:**
| Type | Skins |
|------|-------|
| Chat | Signal, WhatsApp, iMessage, Messenger, Telegram, Discord, Instagram, Slack, Teams, X, Snapchat, TikTok |
| Post | Instagram Post, X Post, LinkedIn Post, Threads Post |

---

## State Management

### Zustand Store Architecture

The store uses a **sliced pattern** to separate concerns and keep code maintainable.

```
useChatStore (Combined Store)
    ├── createAppSlice          → Global app settings
    ├── createChatSlice         → Chat-specific data
    ├── createPostSlice         → Post-specific data
    ├── createSavedMockupsSlice → Named mockup snapshots (save/load/delete)
    ├── exportQuality           → Top-level PNG pixel-ratio (1 | 2 | 3)
    └── Middleware              → Persistence + Actions
```

### Slices Overview

#### 1. App Slice (`src/store/slices/createAppSlice.ts`)

```typescript
interface AppSlice {
  mockupType: 'chat' | 'post';
  platform: Platform;
  statusBar: StatusBarConfig;
  isDarkMode: boolean;
  showWatermark: boolean;
  wallpaper: string | null;
  showKeyboard: boolean;
  isMobileSheetOpen: boolean; // Controls the panel sheet on small screens

  // Actions
  setMockupType: (type: MockupType) => void;
  setPlatform: (platform: Platform) => void;
  updateStatusBar: (updates: Partial<StatusBarConfig>) => void;
  toggleDarkMode: (isDark: boolean) => void;
  toggleWatermark: (show: boolean) => void;
  setWallpaper: (url: string | null) => void;
  toggleKeyboard: (show: boolean) => void;
  setMobileSheetOpen: (open: boolean) => void;
}
```

#### 2. Chat Slice (`src/store/slices/createChatSlice.ts`)

```typescript
interface ChatSlice {
  contact: Contact;
  messages: Message[];

  // Actions
  updateContact: (updates: Partial<Contact>) => void;
  addMessage: (message: Omit<Message, 'id'>) => void;
  setMessages: (messages: Message[]) => void;
  updateMessage: (id: string, updates: Partial<Message>) => void;
  deleteMessage: (id: string) => void;
  reorderMessages: (fromIndex: number, toIndex: number) => void;
}
```

#### 3. Post Slice (`src/store/slices/createPostSlice.ts`)

```typescript
interface PostSlice {
  postConfig: PostConfig;

  // Actions
  updatePostConfig: (updates: Partial<PostConfig>) => void;
}
```

#### 4. Saved Mockups Slice (`src/store/slices/createSavedMockupsSlice.ts`)

```typescript
interface SavedMockup {
  id: string;
  name: string;
  createdAt: number; // unix ms timestamp
  platform: Platform;
  mockupType: MockupType;
  contact: Contact;
  messages: Message[];
  statusBar: StatusBarConfig;
  postConfig: PostConfig;
  isDarkMode: boolean;
  wallpaper: string | null;
  phoneStyle: PhoneStyle; // 'default' | 'mini' | 'pro'
}

interface SavedMockupsSlice {
  savedMockups: SavedMockup[];

  // Actions
  saveMockup: (name: string) => void;  // Snapshot current state
  loadMockup: (id: string) => void;    // Restore a saved snapshot
  deleteMockup: (id: string) => void;
}
```

Saves are **prepended** (newest first) and **fully persisted** to `localStorage` alongside all other state.

### Persistence

The store uses Zustand's `persist` middleware to save to localStorage:

```typescript
export const useChatStore = create<ChatState>()(
  persist(
    (...a) => {
      // Combine all slices
      return {
        ...createAppSlice(...a),
        ...createChatSlice(...a),
        ...createPostSlice(...a),
        ...createSavedMockupsSlice(...a),
        exportQuality: 2,
        setExportQuality: (quality) => set({ exportQuality: quality }),
        generateRandomContent: () => { /* ... */ },
        resetState: () => { /* ... */ },
        importState: (state: Partial<ChatState>) => { /* ... */ },
      };
    },
    {
      name: 'chat-mockup-storage',
      version: 4, // Bumped when collections were added
      migrate: (persistedState, version) => {
        if (version === 0) persistedState.phoneStyle = 'default';
        if (version < 2) persistedState.savedMockups = [];
        if (version < 3) { /* turns the old bubble colors into a customTheme */ }
        if (version < 4) persistedState.collections = [];
        return persistedState;
      },
      partialize: (state) => ({
        // Only persist essential data
        mockupType: state.mockupType,
        platform: state.platform,
        contact: state.contact,
        messages: state.messages,
        statusBar: state.statusBar,
        postConfig: state.postConfig,
        isDarkMode: state.isDarkMode,
        showWatermark: state.showWatermark,
        phoneStyle: state.phoneStyle,
        exportQuality: state.exportQuality, // ← user's preferred pixel ratio
        savedMockups: state.savedMockups,   // ← persisted history
        collections: state.collections,     // ← groups of saved mockups
        customTheme: state.customTheme,
      }),
    }
  )
);
```

---

## Data Flow

### URL State Encoding (Db-Free Sharing)

The application supports sharing via URL without a database using LZ-String compression.

**Flow:**
```
1. User clicks "Share" button
2. encodeState() extracts shareable data
3. Data compressed via LZString.compressToEncodedURIComponent()
4. Encoded string appended to URL: ?s=<compressed>
5. UrlHydrator component reads on page load
6. State imported via importState() action
```

**Implementation** (`src/lib/url-state.ts`):

```typescript
export const encodeState = (state: ChatState): string => {
  const shareableData: ShareableState = {
    mockupType: state.mockupType,
    platform: state.platform,
    contact: state.contact,
    messages: state.messages,
    statusBar: state.statusBar,
    postConfig: state.postConfig,
    isDarkMode: state.isDarkMode,
  };
  const json = JSON.stringify(shareableData);
  return LZString.compressToEncodedURIComponent(json);
};

export const decodeState = (encoded: string): Partial<ChatState> | null => {
  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded);
    if (!json) return null;
    return JSON.parse(json);
  } catch (e) {
    console.error('Failed to decode state', e);
    return null;
  }
};
```

---

## Mobile Responsiveness

MockSocial is fully responsive and works across all device sizes — from narrow phones (360px) to widescreen desktops.

### Layout Strategy

| Breakpoint | Layout |
|---|---|
| `< 1024px` | App dock along the top, phone in the middle, a bar at the bottom that opens Content, Design or Library |
| `≥ 1024px` | App dock and one panel on the left, phone on the right |
| `≥ 1280px` | Design moves to a column of its own on the right |

### Panel Sheet (`Editor.tsx`)

On small screens the panel is part of the layout, not an overlay. Opening it takes 54% of the workspace and the phone rescales into what is left, so edits are always visible. `isMobileSheetOpen` and `setMobileSheetOpen` in `createAppSlice.ts` control it. While closed it is `inert`, so it cannot be tabbed into.

### Phone Scaling (`Stage.tsx`)

`Stage` measures its own size and sets `--scale` so the phone fits both the width and the height. `PhoneScale` applies it. Exports are taken from the unscaled phone, so they come out the same size on every screen.

### Screenshots

| Mobile — Editor | Mobile — Content Open |
|:---:|:---:|
| ![Mobile canvas](public/screenshots/mobile-canvas.png) | ![Mobile sheet open](public/screenshots/mobile-sheet-open.png) |

| Desktop — Light | Desktop — Dark |
|:---:|:---:|
| ![Desktop light](public/screenshots/desktop-light.png) | ![Desktop dark](public/screenshots/desktop-dark.png) |

---

## Smart Autofill System

The Smart Autofill feature generates realistic random content for mockups.

**Implementation** (`src/lib/autofill-utils.ts`):

```typescript
// A person with a matching picture and a status
export const generateRandomContact = (): Partial<Contact> => { /* ... */ };

// A conversation with rising timestamps and no repeated lines
export const generateRandomMessages = (count: number = 5): Message[] => { /* ... */ };

// A caption with a picture that fits it, and believable counts
export const generateRandomPost = (): Partial<PostConfig> => { /* ... */ };
```

All pictures come from `public/demo`, so autofill and export work without reaching another site.

**Triggered via store action:**
```typescript
generateRandomContent: () => {
  const state = get();
  if (state.mockupType === 'chat') {
    state.updateContact(generateRandomContact());
    state.setMessages(generateRandomMessages(3 + Math.floor(Math.random() * 5)));
  } else {
    state.updatePostConfig(generateRandomPost());
  }
}
```

---

## Export Quality System

The export pipeline supports three configurable pixel-ratio levels controlled by the `exportQuality` store field.

```typescript
export type ExportQuality = 1 | 2 | 3;
```

| Setting | Pixel Ratio | Use Case |
|---------|------------|----------|
| `1` | 1× native | Small, fast previews |
| `2` | 2× (default) | Balanced sharpness for most use cases |
| `3` | 3× | Maximum resolution for print / high-DPI screens |

The user selects quality in the Design panel; the value is persisted to `localStorage` alongside all other state.

---

## Chat Templates

Handcrafted starter conversations (`src/lib/templates.ts`) let users jump directly into a polished mockup without having to type any messages manually.

```typescript
export interface ChatTemplate {
  id: string;
  title: string;        // e.g. "Couple Fight"
  description: string;  // e.g. "The silent treatment escalates fast"
  platform: Platform;   // Pre-selects the matching skin
  contact: Partial<Contact>;
  messages: Omit<Message, 'id'>[];
}
```

**Available templates:**

| Template | Platform | Description |
|----------|----------|-------------|
| Couple Fight | iMessage | The silent treatment escalates fast |
| Bestie Recap | WhatsApp | Catching up over absolutely nothing |
| Work Standup | Slack | Corporate chaos in DMs |
| Making Plans | Telegram | Nobody can commit to anything |
| Late Night | Instagram | The 2am totally-friends conversation |
| Post-Party Debrief | WhatsApp | The morning after recap |

Selecting a template calls `importState()` to hydrate the store with the template's `contact` and `messages`, then switches to the correct `platform`.

---

## AI Conversation Generator

The AI Conversation Generator uses **Google Gemini 2.0 Flash** to create realistic, contextual chat conversations from natural language scenario prompts.

### Architecture

```
User ("Write with AI" in the editor)
    │
    ▼
AIChatDialog Modal
    │  prompt, platform, messageCount
    ▼
POST /api/generate-chat
    │  System prompt + platform tone
    ▼
Google Gemini 2.0 Flash
    │  Structured JSON response
    ▼
Response Parsing & Sanitization
    │
    ▼
Zustand Store Hydration
    │  setMessages() + updateContact()
    ▼
Live Preview Update
```

### Platform Tone System

Each platform has a unique communication style injected into the Gemini system prompt:

| Platform | Tone |
|----------|------|
| WhatsApp | Casual, informal, emoji-heavy, short messages |
| Discord | Very informal, internet slang, meme references |
| Slack | Professional but friendly, workplace style |
| Teams | Professional, polite, structured |
| iMessage | Short texts, emojis, read receipts awareness |
| Instagram | Trendy, emoji-heavy, casual and visual |

### API Route (`src/app/api/generate-chat/route.ts`)

```typescript
// POST handler receives:
interface RequestBody {
  prompt: string;       // User's scenario description
  platform: Platform;   // Current platform for tone matching
  messageCount: number; // 3-15 messages
}

// Returns:
interface ResponseBody {
  messages: Message[];  // Ready to hydrate into store
  contact: Contact;     // Generated contact info
}
```

### Frontend Component (`src/components/shared/ai-chat-dialog.tsx`)

A modal dialog featuring:
- Scenario prompt textarea with Ctrl+Enter shortcut
- 5 clickable example prompts for quick starts
- Message count slider (3–15)
- Platform-aware display showing current target platform
- Loading state with disabled controls during generation

---

## Skin System

### Adding a New Platform

To add a new platform skin:

1. **Define Platform Type** (`src/store/useChatStore.ts`):
   ```typescript
   export type Platform = 'signal' | 'imessage' | 'whatsapp' | /* ... */ | 'new-platform';
   ```

2. **Create Skin Component** (`src/components/skins/NewPlatformSkin.tsx`):
   ```typescript
   export const NewPlatformSkin = () => {
     const { contact, messages, isDarkMode, ... } = useSkin();
     return (
       <div className="platform-specific-styles">
         {/* UI implementation, with data-message on each message */}
       </div>
     );
   };
   ```

3. **Register it** in `CHAT_SKINS` or `POST_SKINS` (`src/components/phone/Phone.tsx`):
   ```typescript
   'new-platform': dynamic(() => import('../skins/NewPlatformSkin').then((m) => m.NewPlatformSkin)),
   ```

4. **List it** in `PLATFORMS` (`src/lib/platforms.ts`), give it bubble colors in `src/lib/platform-colors.ts`, and add its ID to `validPlatforms` in `src/lib/url-state.ts`.

### Skin Component Best Practices

- Read all dynamic data from `useSkin()`
- Support both light and dark modes via `isDarkMode`
- Mark each message with `data-message`, which GIF export relies on
- Use consistent message bubble structure
- Include metadata (time, read status) for realism
- Handle empty states gracefully

---

## Project Structure

```
mock-social/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── api/
│   │   │   ├── generate-chat/        # AI conversation endpoint
│   │   │   │   └── route.ts          # Gemini API integration
│   │   │   └── auth/[...nextauth]/   # NextAuth routes
│   │   ├── globals.css               # Global styles
│   │   ├── layout.tsx                # Root layout
│   │   ├── opengraph-image.tsx       # Social preview image
│   │   ├── page.tsx                  # Home page
│   │   └── editor/page.tsx           # Editor page
│   │
│   ├── components/
│   │   ├── editor/                   # The editor at /editor
│   │   │   ├── Editor.tsx            # Layout, shortcuts, clock and theme sync
│   │   │   ├── TopBar.tsx            # Undoable actions, save, share, export
│   │   │   ├── AppDock.tsx           # App picker, chat or post
│   │   │   ├── ContentPanel.tsx      # Messages, contact or post fields
│   │   │   ├── MessageRow.tsx        # One draggable message
│   │   │   ├── DesignPanel.tsx       # Theme, wallpaper, status bar, export size
│   │   │   ├── LibraryPanel.tsx      # Templates and saved mockups
│   │   │   ├── Stage.tsx             # The phone, scaled to fit, with image drop
│   │   │   └── use-export.ts         # PNG and GIF export
│   │   │
│   │   ├── phone/                    # The device itself
│   │   │   ├── Phone.tsx             # Frame, current skin, keyboard, watermark
│   │   │   ├── PhoneFrame.tsx        # Chassis and sizes
│   │   │   ├── PhoneScale.tsx        # Scales a phone with the --scale variable
│   │   │   ├── StatusBar.tsx         # Time, signal, wifi, battery
│   │   │   ├── Keyboard.tsx          # On-screen keyboard
│   │   │   └── skin-data.tsx         # useSkin(): the data every skin draws from
│   │   │
│   │   ├── skins/                    # One file per app, plus shared parts in kit.tsx
│   │   ├── landing/                  # Sections of the home page
│   │   ├── providers/                # Session and theme providers
│   │   ├── shared/                   # Dialogs, icons, brand, toasts, URL hydration
│   │   └── ui/                       # Button, inputs, controls, dialog
│   │
│   ├── store/                        # Zustand state management
│   │   ├── slices/
│   │   │   ├── createAppSlice.ts          # App settings slice
│   │   │   ├── createChatSlice.ts         # Chat data slice
│   │   │   ├── createPostSlice.ts         # Post data slice
│   │   │   └── createSavedMockupsSlice.ts # Saved mockups history slice
│   │   └── useChatStore.ts           # Combined store
│   │
│   ├── lib/                          # Utilities
│   │   ├── utils.ts                  # General utilities (cn function)
│   │   ├── platforms.ts              # Every supported app
│   │   ├── platform-colors.ts        # Native bubble colors, accents and corners
│   │   ├── theme.ts                  # Custom theme on top of the native look
│   │   ├── demo.ts                   # Sample data for the home page
│   │   ├── url-state.ts              # URL encoding/decoding
│   │   ├── autofill-utils.ts         # Random content generation
│   │   ├── export-utils.ts           # PNG and GIF rendering
│   │   └── templates.ts              # Pre-built chat template scenarios
│   │
│   ├── auth.ts                       # NextAuth configuration
│   └── proxy.ts                      # Auth proxy (Next.js middleware)
│
├── package.json                      # Dependencies
├── next.config.ts                    # Next.js configuration
├── tsconfig.json                     # TypeScript configuration
└── README.md                         # Project documentation
```

---

## Key Design Patterns

### 1. Strategy Pattern (Skins)
Each platform uses a dedicated component that can be swapped at runtime based on the selected platform.

### 2. Slice Pattern (State)
Zustand store is split into logical slices (App, Chat, Post, SavedMockups) for maintainability.

### 3. Observer Pattern (Store)
Components subscribe to Zustand store changes and re-render automatically.

### 4. Server-Side Rendering with Client Hydration
Next.js handles initial SSR while client components handle interactivity.

### 5. Memento Pattern (Saved Mockups)
The `SavedMockupsSlice` implements the Memento behavioural pattern: `saveMockup` captures the current store state as an immutable snapshot (memento), and `loadMockup` restores it — without exposing internal state details to the UI layer.

---

## Performance Considerations

1. **Lazy Loading**: Heavy components are dynamically imported to keep the initial bundle lean:
   - All platform skins loaded via `dynamic()` in `Phone.tsx`
   - `emoji-picker-react` lazy-loaded on first emoji-button click
   - `export-utils.ts` (html-to-image, modern-gif) imported on the first export
2. **`optimizePackageImports`**: `next.config.ts` enables Next.js compiler-level tree-shaking for `lucide-react` and `framer-motion`, reducing chunk sizes significantly.
3. **Persistence**: State persisted to `localStorage` to preserve work between sessions.
4. **Memoization**: Components use React hooks for efficient re-renders.
5. **Image Compression**: URL sharing warns if data exceeds ~4000 chars.
6. **Vercel Analytics & Speed Insights**: Real-user performance monitoring integrated via `@vercel/analytics` and `@vercel/speed-insights`.

---

## Future Improvements

- More platform skins (WhatsApp Business, Viber, Line)
- Video support in mockups
- Collaboration features
- AI-generated post content (extend Gemini integration to post mockups)
- Cloud sync for Saved Mockups across devices
- PWA / installable app support for mobile