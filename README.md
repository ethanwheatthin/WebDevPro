# WebDev Pro

An all-in-one web development multi-tool Chrome extension (Manifest V3), built
with React, TypeScript, Tailwind CSS, and Vite. The entire UI is injected into
the host page inside a **ShadowRoot**, so page CSS never touches the extension
UI and Tailwind never leaks into the page.

**Theme:** "Aurora" — deep slate glassmorphism with a cyan accent (switchable
to amber / green / pink in Settings).

## Tools

| Tool | What it does |
| --- | --- |
| **CSS Inspector** (default) | Hover to highlight any element, click to freeze. Shows computed styles, class chips, an interactive box-model diagram, and accessibility info. `↑` parent, `↓` first child, `←`/`→` siblings, `Esc` back/exit. |
| **Responsive Viewer** | Side-by-side scaled iframes of the current page (iPhone 14 Pro, iPad Pro 12.9", MacBook Air by default). Per-device rotate / reload / close, `+ Add` preset dropdown, optional scroll sync. |
| **Color Palette** | Scans the page's computed styles and shows the top background/text colors. Click a swatch to copy its hex. |
| **Asset Explorer** | Grid of every image on the page with natural dimensions; click to open. |
| **Typography Audit** | Every font family in use, with its sizes, weights, and element counts. |
| **Settings** | Accent theme picker, shortcut reference, quit. |

## Global shortcuts

- **Alt+Shift+W** (or click the extension icon) — toggle the overlay
- **⌘K / Ctrl+K** — cycle tools
- **Esc** — close the active tool

## Build & install

```bash
npm install
npm run build      # outputs the unpacked extension to dist/
npm run typecheck  # optional: strict TS check
```

Then in Chrome:

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. **Load unpacked** → select the `dist/` folder
4. Visit any http(s) page and click the WebDev Pro icon

## Architecture

```
public/
  manifest.json          MV3 manifest
  rules.json             declarativeNetRequest: allows sub-frame embedding
src/
  background.ts          Service worker — relays icon click / hotkey to the tab
  content/index.tsx      Creates the ShadowRoot host + mounts the React app
  styles.css             Tailwind + Aurora theme tokens (scoped via :host)
  ui/
    App.tsx              Tool state, accent theme, global shortcuts
    Toolbar.tsx          Pill toolbar fixed to the right edge
    FloatingPanel.tsx    Draggable glass window (header / body / footer)
    Icons.tsx            Hand-drawn SVG icon set
  hooks/
    useDraggable.ts      Pointer-based panel dragging
    useElementPicker.ts  Hover-highlight / click-select / arrow-key DOM walking
  tools/                 One component per tool
  lib/                   Device presets + computed-style/a11y readers
```

Two Vite configs run in sequence: `vite.content.config.ts` bundles the React
content script as a single IIFE (CSS imported `?inline` and injected into the
ShadowRoot), and `vite.background.config.ts` emits the ES-module service
worker without wiping `dist/`.

## Notes & caveats

- `rules.json` strips `X-Frame-Options` / `Content-Security-Policy` response
  headers **on sub-frames only** so the Responsive Viewer can embed sites that
  normally refuse framing. This is standard for responsive-preview extensions
  but does relax frame protections while the extension is enabled — use it as
  a development tool, not a daily driver.
- Scroll sync only works for same-origin frames (which is the normal case,
  since each frame loads the current page's own URL).
- The content script matches `http(s)` pages only; `chrome://` pages and the
  Web Store are off-limits to extensions.
