// Small download / clipboard helpers shared by the export-style tools.

import { bgFetch } from "./messaging";

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export function downloadText(
  text: string,
  filename: string,
  mime = "text/plain",
) {
  downloadBlob(new Blob([text], { type: mime + ";charset=utf-8" }), filename);
}

export function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function base64ToBlob(b64: string, mime: string): Blob {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

/**
 * Fetch a resource as a Blob. Tries a direct page fetch first (fast, uses the
 * page's cache); falls back to the background worker when CORS blocks it.
 */
export async function fetchAsBlob(url: string): Promise<Blob> {
  try {
    const res = await fetch(url, { credentials: "include" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.blob();
  } catch {
    const r = await bgFetch(url, undefined, { bodyType: "base64" });
    if (r.status >= 400) throw new Error(`HTTP ${r.status}`);
    return base64ToBlob(r.body, r.headers["content-type"] ?? "application/octet-stream");
  }
}

export function filenameFromUrl(url: string, fallback = "file"): string {
  try {
    const path = new URL(url, location.href).pathname;
    const name = path.split("/").filter(Boolean).pop();
    return name ? decodeURIComponent(name.split("?")[0]) : fallback;
  } catch {
    return fallback;
  }
}

export function csvEscape(v: string): string {
  return /[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

export function toCsv(rows: string[][]): string {
  return rows.map((r) => r.map(csvEscape).join(",")).join("\r\n");
}
