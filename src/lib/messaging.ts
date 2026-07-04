// Content-side helper for talking to the MV3 service worker.
// Every privileged call (cross-origin fetch, chrome.tabs, chrome.cookies, …)
// goes through here so tools never touch chrome.* APIs directly.

interface BgOk<T> {
  ok: true;
  data: T;
}
interface BgErr {
  ok: false;
  error: string;
}

export async function bg<T = unknown>(
  msg: Record<string, unknown>,
): Promise<T> {
  const res = (await chrome.runtime.sendMessage(msg)) as
    | BgOk<T>
    | BgErr
    | undefined;
  if (!res) throw new Error("No response from the background service worker");
  if (!res.ok) throw new Error(res.error);
  return res.data;
}

export interface BgFetchResult {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
  url: string;
  redirected: boolean;
  timeMs: number;
}

/** Cross-origin fetch proxied through the background worker (bypasses page CORS). */
export function bgFetch(
  url: string,
  init?: { method?: string; headers?: Record<string, string>; body?: string },
  opts?: { bodyType?: "text" | "base64" | "none"; timeoutMs?: number },
): Promise<BgFetchResult> {
  return bg<BgFetchResult>({ type: "WDP_FETCH", url, init, ...opts });
}

export interface TabInfo {
  id: number;
  title: string;
  url: string;
  favIconUrl?: string;
  active: boolean;
  audible?: boolean;
  mutedInfo?: { muted: boolean };
  windowId: number;
}

export interface CookieInfo {
  name: string;
  value: string;
  domain: string;
  path: string;
  secure: boolean;
  httpOnly: boolean;
  sameSite: string;
  session: boolean;
  expirationDate?: number;
}
