# Contributing to MockSocial

Thank you for your interest in contributing to MockSocial! We want to make it as easy as possible for you to join the mission of building the ultimate social media mockup generator.

## Getting Started

### Prerequisites
- Node.js 18+
- npm

### Installation
1.  **Clone the repository**
    ```bash
    git clone https://github.com/ashishguleria04/MockSocial.git
    cd MockSocial
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Set up environment variables** (optional, for AI features)
    ```bash
    cp .env.local.example .env.local
    ```
    Add your [Gemini API key](https://aistudio.google.com/apikey) to enable the AI Conversation Generator.

4.  **Run Development Server**
    ```bash
    npm run dev
    ```
    Visit `http://localhost:3000` to view the application.

## Project Structure

MockSocial uses **Next.js 16 (App Router)** and **Zustand** for state management.

- `src/app`: Page routes.
- `src/components/editor`: The editor. `Editor.tsx` lays out the app dock, the Content, Design and Library panels, and the `Stage` that holds the phone.
- `src/components/phone`: The device. `Phone.tsx` draws the frame and picks the skin; `skin-data.tsx` provides `useSkin()`.
- `src/components/skins`: Where all the platform-specific UIs live (e.g., `WhatsAppSkin.tsx`), with shared parts in `kit.tsx`.
- `src/components/landing`: Sections of the home page. They render the same skins with sample data from `src/lib/demo.ts`.
- `src/store`: Global state management.
- `src/lib`: Core utilities:
  - `url-state.ts` — URL sharing engine
  - `platforms.ts` — every supported app: name, icon, and whether it does chats, posts, or both
  - `autofill-utils.ts` — random data generator
  - `export-utils.ts` — GIF frame capture + encode pipeline
  - `templates.ts` — 6 pre-built chat template scenarios
- `src/app/api/generate-chat`: AI conversation generator API route (Google Gemini).
- `src/components/shared/ai-chat-dialog.tsx`: AI conversation generator modal UI.

## How to Add a New Skin

We use a Strategy Pattern to make adding new platforms easy. Follow these 4 steps:

### 1. Define the Platform
Open `src/store/useChatStore.ts` and add your new platform ID to the `Platform` type.

```typescript
export type Platform = 
  | 'whatsapp' 
  // ... existing platforms
  | 'your-new-platform';
```

### 2. Create the Skin Component
Create a new file in `src/components/skins/YourNewPlatformSkin.tsx`.
- Copy an existing skin (like `SignalSkin.tsx` or `WhatsAppSkin.tsx`) to get started.
- Read data with `useSkin()`, not from the store directly. That lets the home page and tests draw your skin with sample data.
- Put `data-message` on each message. GIF export uses it to reveal the chat one message at a time.

```tsx
import { useSkin } from "@/components/phone/skin-data";
import { StatusBar } from "@/components/phone/StatusBar";
import { MessageList } from "./kit";

export const YourNewPlatformSkin = () => {
  const { contact, messages, isDarkMode } = useSkin();

  return (
    <div className="flex h-full flex-col font-phone">
      <StatusBar />
      {/* Header with contact.name */}
      <MessageList>
        {messages.map((msg) => <div key={msg.id} data-message>{msg.text}</div>)}
      </MessageList>
    </div>
  );
};
```

### 3. Register the Skin
Open `src/components/phone/Phone.tsx` and add it to `CHAT_SKINS` or `POST_SKINS`.

```tsx
"your-new-platform": dynamic(() => import("../skins/YourNewPlatformSkin").then((m) => m.YourNewPlatformSkin)),
```

### 4. List the Platform
Open `src/lib/platforms.ts` and add it to `PLATFORMS`. The editor's app dock, the home page and the skin tests all read this list. Its native bubble colors go in `src/lib/platform-colors.ts`.

```tsx
{ id: "your-new-platform", name: "New Platform", types: ["chat"], Icon: Icons.YourIcon, tile: "#3b82f6" },
```

Also add the ID to `validPlatforms` in `src/lib/url-state.ts`, or share links for it will be rejected.

### 5. Update State Persistence (If needed)
If your new skin requires **new top-level state fields** in the Zustand store (beyond `messages`, `contact`, etc.), you **must** update `src/lib/url-state.ts`.
- Add your new field to the `ShareableState` type.
- This ensures your new feature is preserved when users share a link.

## Mobile Responsiveness

MockSocial is fully mobile-responsive. Please ensure your contributions do not break the mobile experience:

### How it works
- **`< 1024px`**: The app dock is a strip along the top. A bar at the bottom opens the Content, Design and Library panels as a sheet, and the phone shrinks to stay visible above it.
- **`≥ 1024px`**: The dock and the panels sit to the left of the phone.
- **`≥ 1280px`**: Design gets its own column on the right.
- The phone always scales to fit the space the `Stage` has left.

### Testing checklist for contributors

Before opening a PR, open Chrome DevTools → Toggle device toolbar (Ctrl+Shift+M) and verify:

- [ ] At **375px**: The whole phone is visible, and the page does not scroll sideways
- [ ] Each button in the bottom bar opens its panel; tapping it again, or the handle, closes it
- [ ] Everything in a panel can be reached by scrolling inside it
- [ ] At **1280px**: Content on the left, phone in the middle, Design on the right
- [ ] Download PNG and GIF still work at both breakpoints

### Key mobile files

| File | Role |
|---|---|
| `src/components/editor/Editor.tsx` | Layout at each width, the bottom bar and the sheet |
| `src/components/editor/Stage.tsx` | Scales the phone to the room it has |
| `src/store/slices/createAppSlice.ts` | `isMobileSheetOpen` state + `setMobileSheetOpen` action |

### Screenshots

| Editor | Content panel open |
|:---:|:---:|
| ![Mobile canvas](public/screenshots/mobile-canvas.png) | ![Mobile sheet open](public/screenshots/mobile-sheet-open.png) |

## Pull Request Guidelines

1.  **Fork the repo** and create your branch from `main`.
2.  **Lint your code**: Run `npm run lint` before committing to ensure everything looks good.
3.  **Run tests**: Run `npm test` (Vitest) before committing. Tests live alongside source files and use `@testing-library/react`.
4.  **Test your changes**: verify that the new skin renders correctly in the browser and that switching between skins works smoothly.
5.  **Screenshots**: If you are adding a visual feature or skin, please include screenshots or a video in your PR description.

## Export Quality

MockSocial supports configurable PNG export quality (`1×`, `2×`, `3×` pixel-ratio). The setting is exposed via the `exportQuality` field in the Zustand store (`ExportQuality = 1 | 2 | 3`) and persisted to `localStorage`. The default is `2×`.

If you are extending the export pipeline, pass `exportQuality` as the `pixelRatio` of `renderPng` in `src/lib/export-utils.ts`.

## Chat Templates

Pre-built starter conversations live in `src/lib/templates.ts` as a `CHAT_TEMPLATES` array. Each template defines a `platform`, `contact`, and `messages` array.

To add a new template, simply append a new `ChatTemplate` object to `CHAT_TEMPLATES`. The Library panel will automatically pick it up.

## Asking for Help

If you get stuck, feel free to open a draft PR or an issue labeled "question". We're happy to help you get your contribution merged!
