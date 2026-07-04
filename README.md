# WebDev Pro

An all-in-one web development multi-tool Chrome extension (Manifest V3) with
**50+ tools**, built with React, TypeScript, Tailwind CSS, and Vite. The entire
UI is injected into the host page inside a **ShadowRoot**, so page CSS never
touches the extension UI and Tailwind never leaks into the page.

**Theme:** "Aurora" — deep slate glassmorphism with a cyan accent (switchable
to amber / green / pink in Settings).

## Tools

Press the **grid button** at the top of the toolbar (or `⌘K`/`Ctrl+K` to cycle)
for a searchable launcher of every tool.

### Core
| Tool | What it does |
| --- | --- |
| **CSS Inspector** | Hover-highlight, click-freeze, computed styles, class chips, box-model diagram, a11y info, arrow-key DOM walking. |
| **Responsive Viewer** | Side-by-side scaled iframes with per-device rotate/reload/close, preset dropdown, scroll sync. |
| **Color Palette** | Top background/text colors on the page, click-to-copy hex. |
| **Color Picker** | EyeDropper-based pixel sampling with HEX/RGB/HSL/CSS output and history. |
| **Extract Images** | Collects `<img>`, srcset, CSS backgrounds and inline SVGs; filter, select, download. |
| **Take Screenshot** | Visible area, stitched full-page, or drag-selected region; PNG/JPEG/WebP; copy or download. |
| **Page Ruler** | Crosshair guides, drag-to-measure boxes, instant element dimensions; px/rem/%. |
| **Fonts Changer** | Swap page fonts live from a Google Fonts list; scoped targets; undo. |
| **Site Stack** | Detects frameworks, CSS libs, analytics, CMS, payments and CDNs. |
| **Asset Explorer** | Grid of every image with natural dimensions. |
| **Typography Audit** | Every font family with sizes, weights, element counts. |

### Content & Editing
Live Text Editor · Move Element · Delete Element · Export Element (HTML/CSS/CodePen) ·
Image Replacer · Page Outliner (DOM tree) · Web Scraper (CSS selectors → JSON/CSV/Excel) ·
Webpage to Markdown

### Analysis & Audit
SEO Meta Inspector · Accessibility Tools (WCAG checks + score) · List All Fonts ·
Page Speed Insights · Meta Tags Preview (FB/X/LinkedIn/WhatsApp cards) ·
Broken Link Checker · Redirect Path · Cookie Editor · Clear Browsing Data · Table Capture

### Productivity
Reader Mode · API Tester · Email Finder · Currency Converter · Save as PDF ·
Sticky Notes (per-URL, persistent) · Tab Manager · UTM Builder · QR Code Generator ·
JSON Formatter (tree view) · Encoder/Decoder (Base64/URL/HTML/JWT/SHA) · World Clock ·
Open Multiple URLs · Todo Tasks

### Visual & Design
Layout Tools (grid/flex overlays) · AI Assistant (bring your own Anthropic key) ·
Pattern Background · Dark Mode (per-site persistence) · Code Injection (CSS/JS) ·
Picture-in-Picture · Google Fonts browser

### Social
Subreddit Insights · Reddit User Analyzer · Cross-Post Finder · Stripe Analytics

**Free tier** mirrors SuperDev Pro's 11 free tools (CSS Inspector, Responsive
Viewer, Color Palette, Color Picker, Screenshot, Page Ruler, Fonts Changer,
Site Stack, Live Text Editor, SEO Meta Inspector, Accessibility Tools); the
rest carry a cosmetic "pro" badge. Everything works — this is an open-source
clone.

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
  background.ts          Service worker — toggle relay + privileged message
                         router (CORS-free fetch, tabs, cookies, screenshots,
                         browsing-data clearing)
  content/index.tsx      Creates the ShadowRoot host + mounts the React app
  styles.css             Tailwind + Aurora theme tokens (scoped via :host)
  ui/
    App.tsx              Tool state, accent theme, global shortcuts
    registry.tsx         Central tool registry (metadata + component map)
    Toolbar.tsx          Pill toolbar fixed to the right edge (scrollable)
    Launcher.tsx         Searchable all-tools grid
    FloatingPanel.tsx    Draggable glass window (header / body / footer)
    kit.tsx              Shared Aurora UI primitives (Btn, Section, inputs…)
    Icons.tsx            Hand-drawn SVG icon set (one per tool)
  hooks/
    useDraggable.ts      Pointer-based panel dragging
    useElementPicker.ts  Hover-highlight / click-select / arrow-key DOM walking
  tools/                 One component per tool (50+)
  lib/                   Device presets, style readers, messaging + download
                         helpers
```

Two Vite configs run in sequence: `vite.content.config.ts` bundles the React
content script as a single IIFE (CSS imported `?inline` and injected into the
ShadowRoot), and `vite.background.config.ts` emits the ES-module service
worker without wiping `dist/`.

Privileged operations (cross-origin fetch, `chrome.tabs.*`, `chrome.cookies.*`,
`chrome.browsingData.*`, tab capture) go through a typed message router in the
service worker — tools call `bg()` / `bgFetch()` from `src/lib/messaging.ts`.

**Privacy:** 100% local. No telemetry, no analytics, no phone-home. Network
requests happen only when a tool explicitly needs one (PageSpeed API, exchange
rates, Google Fonts, Reddit JSON, QR service, or your own AI API key).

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
- Full-page screenshots respect Chrome's capture rate limit, so long pages
  take a few seconds to stitch.
- Redirect Path shows start → final hop; intermediate hops are opaque to
  extension `fetch` by browser design.
