// WebDev Pro — MV3 service worker.
//
// Two jobs:
//  1. Relay toolbar-icon clicks / the keyboard command to the content script,
//     which owns all UI state.
//  2. Serve privileged requests from tools via a typed message router:
//     cross-origin fetch (bypasses page CORS), tab management, cookies,
//     screenshots, browsing-data clearing. 100% local — nothing phones home.

const TOGGLE = { type: "WDP_TOGGLE" } as const;

function toggleInTab(tabId?: number) {
  if (typeof tabId !== "number") return;
  // The content script may not exist on restricted pages (chrome://, web store).
  chrome.tabs.sendMessage(tabId, TOGGLE).catch(() => {});
}

chrome.action.onClicked.addListener((tab) => toggleInTab(tab.id));

chrome.commands.onCommand.addListener((command, tab) => {
  if (command === "toggle-ui") toggleInTab(tab?.id);
});

/* ------------------------------------------------------------------ */
/* Privileged message router                                          */
/* ------------------------------------------------------------------ */

type Msg = { type: string } & Record<string, unknown>;
type Handler = (
  msg: Msg,
  sender: chrome.runtime.MessageSender,
) => Promise<unknown>;

function bufToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

const handlers: Record<string, Handler> = {
  /** Cross-origin fetch. Returns status/headers/body (+base64 for binary). */
  WDP_FETCH: async (m) => {
    const t0 = Date.now();
    const ctrl = new AbortController();
    const timer = setTimeout(
      () => ctrl.abort(),
      typeof m.timeoutMs === "number" ? m.timeoutMs : 20_000,
    );
    try {
      const init = (m.init ?? {}) as RequestInit;
      const res = await fetch(String(m.url), { ...init, signal: ctrl.signal });
      const headers: Record<string, string> = {};
      res.headers.forEach((v, k) => (headers[k] = v));
      let body = "";
      if (m.bodyType === "base64") body = bufToBase64(await res.arrayBuffer());
      else if (m.bodyType !== "none") body = await res.text();
      return {
        status: res.status,
        statusText: res.statusText,
        headers,
        body,
        url: res.url,
        redirected: res.redirected,
        timeMs: Date.now() - t0,
      };
    } finally {
      clearTimeout(timer);
    }
  },

  /** PNG data-URL screenshot of the sender's visible viewport. */
  WDP_CAPTURE: async (_m, sender) => {
    const windowId = sender.tab?.windowId ?? chrome.windows.WINDOW_ID_CURRENT;
    return chrome.tabs.captureVisibleTab(windowId, { format: "png" });
  },

  WDP_TABS_QUERY: async () => {
    const tabs = await chrome.tabs.query({});
    return tabs.map((t) => ({
      id: t.id ?? -1,
      title: t.title ?? "",
      url: t.url ?? "",
      favIconUrl: t.favIconUrl,
      active: t.active,
      audible: t.audible,
      mutedInfo: t.mutedInfo,
      windowId: t.windowId,
    }));
  },
  WDP_TAB_ACTIVATE: async (m) => {
    const tab = await chrome.tabs.update(Number(m.tabId), { active: true });
    if (tab?.windowId != null)
      await chrome.windows.update(tab.windowId, { focused: true });
    return true;
  },
  WDP_TAB_CLOSE: async (m) => {
    await chrome.tabs.remove(m.tabIds as number[]);
    return true;
  },
  WDP_TAB_CREATE: async (m) => {
    await chrome.tabs.create({ url: String(m.url), active: m.active === true });
    return true;
  },
  WDP_TAB_DUPLICATE: async (m) => {
    await chrome.tabs.duplicate(Number(m.tabId));
    return true;
  },
  WDP_TAB_MUTE: async (m) => {
    await chrome.tabs.update(Number(m.tabId), { muted: m.muted === true });
    return true;
  },

  WDP_COOKIES_GETALL: async (m) =>
    chrome.cookies.getAll({ url: String(m.url) }),
  WDP_COOKIE_SET: async (m) =>
    chrome.cookies.set(m.details as chrome.cookies.SetDetails),
  WDP_COOKIE_REMOVE: async (m) =>
    chrome.cookies.remove({ url: String(m.url), name: String(m.name) }),

  /** Targeted clear for one origin (cache clearing is global in Chrome). */
  WDP_CLEAR_DATA: async (m) => {
    const opts = m.options as {
      cookies?: boolean;
      cache?: boolean;
      localStorage?: boolean;
      indexedDB?: boolean;
      serviceWorkers?: boolean;
    };
    const origin = String(m.origin);
    const dataToRemove: chrome.browsingData.DataTypeSet = {
      cookies: opts.cookies,
      localStorage: opts.localStorage,
      indexedDB: opts.indexedDB,
      serviceWorkers: opts.serviceWorkers,
    };
    await chrome.browsingData.remove({ origins: [origin] }, dataToRemove);
    if (opts.cache) await chrome.browsingData.removeCache({});
    return true;
  },
};

chrome.runtime.onMessage.addListener((msg: Msg, sender, sendResponse) => {
  const handler = msg?.type ? handlers[msg.type] : undefined;
  if (!handler) return; // not ours (e.g. WDP_TOGGLE echoes)
  handler(msg, sender).then(
    (data) => sendResponse({ ok: true, data }),
    (err) => sendResponse({ ok: false, error: String(err?.message ?? err) }),
  );
  return true; // keep the message channel open for the async response
});
