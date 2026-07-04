import { createRoot, type Root } from "react-dom/client";
import App from "../ui/App";
import css from "../styles.css?inline";

export const HOST_ID = "webdev-pro-root";

let host: HTMLDivElement | null = null;
let reactRoot: Root | null = null;
let overlayRoot: HTMLDivElement | null = null;

/**
 * Portal target for page overlays (highlight box, guide rulers, hover card).
 * Lives directly under the ShadowRoot — NOT inside the floating panel — so
 * `position: fixed` children anchor to the viewport. Inside the panel they
 * would anchor to the panel itself, because its `backdrop-filter` makes it
 * a containing block for fixed descendants.
 */
export function getOverlayRoot(): HTMLElement | null {
  return overlayRoot;
}

function mount() {
  if (host) return;

  host = document.createElement("div");
  host.id = HOST_ID;
  // Zero-footprint host: fixed children inside the shadow tree position
  // against the viewport, so the host itself never affects page layout.
  host.style.cssText =
    "all:initial; position:fixed; top:0; left:0; width:0; height:0; z-index:2147483647;";

  const shadow = host.attachShadow({ mode: "open" });

  const style = document.createElement("style");
  style.textContent = css;
  shadow.appendChild(style);

  overlayRoot = document.createElement("div");
  shadow.appendChild(overlayRoot);

  const container = document.createElement("div");
  shadow.appendChild(container);

  document.documentElement.appendChild(host);

  reactRoot = createRoot(container);
  reactRoot.render(<App onRequestClose={unmount} />);
}

function unmount() {
  reactRoot?.unmount();
  reactRoot = null;
  host?.remove();
  host = null;
  overlayRoot = null;
}

function toggle() {
  host ? unmount() : mount();
}

chrome.runtime.onMessage.addListener((message) => {
  if (message?.type === "WDP_TOGGLE") toggle();
});

// Re-apply Dark Mode on load for sites the user persisted it on.
chrome.storage?.local
  ?.get("wdp-dark-domains")
  .then((r) => {
    const domains = r?.["wdp-dark-domains"];
    if (Array.isArray(domains) && domains.includes(location.hostname)) {
      void import("../tools/DarkMode").then(({ applyDarkMode }) => applyDarkMode(true));
    }
  })
  .catch(() => {});
