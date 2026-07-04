import { useState } from "react";
import { bg } from "../lib/messaging";
import { Btn, Hint, Section } from "../ui/kit";

interface Options {
  cookies: boolean;
  cache: boolean;
  localStorage: boolean;
  sessionStorage: boolean;
  indexedDB: boolean;
  serviceWorkers: boolean;
}

const LABELS: Record<keyof Options, string> = {
  cookies: "Cookies",
  cache: "HTTP cache (global — Chrome can't clear per-site)",
  localStorage: "localStorage",
  sessionStorage: "sessionStorage",
  indexedDB: "IndexedDB",
  serviceWorkers: "Service workers",
};

export default function ClearBrowsingData() {
  const [opts, setOpts] = useState<Options>({
    cookies: true,
    cache: false,
    localStorage: true,
    sessionStorage: true,
    indexedDB: false,
    serviceWorkers: false,
  });
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    setConfirming(false);
    setError(null);
    const cleared: string[] = [];
    try {
      // Page-context storages first (background can't reach sessionStorage).
      if (opts.sessionStorage) {
        sessionStorage.clear();
        cleared.push("sessionStorage");
      }
      if (opts.localStorage) {
        localStorage.clear();
        cleared.push("localStorage");
      }
      if (opts.indexedDB && indexedDB.databases) {
        const dbs = await indexedDB.databases();
        dbs.forEach((db) => db.name && indexedDB.deleteDatabase(db.name));
        cleared.push(`IndexedDB (${dbs.length} databases)`);
      }
      if (opts.cookies || opts.cache || opts.serviceWorkers) {
        await bg({
          type: "WDP_CLEAR_DATA",
          origin: location.origin,
          options: {
            cookies: opts.cookies,
            cache: opts.cache,
            serviceWorkers: opts.serviceWorkers,
          },
        });
        if (opts.cookies) cleared.push("cookies");
        if (opts.cache) cleared.push("HTTP cache");
        if (opts.serviceWorkers) cleared.push("service workers");
      }
      setDone(cleared);
    } catch (e) {
      setError(String((e as Error).message ?? e));
    }
  };

  const anySelected = Object.values(opts).some(Boolean);

  return (
    <div className="flex flex-col gap-4 p-4">
      <Section title={`Clear data for ${location.hostname}`}>
        <div className="flex flex-col gap-1.5">
          {(Object.keys(LABELS) as (keyof Options)[]).map((key) => (
            <label
              key={key}
              className="flex cursor-pointer items-center gap-2.5 rounded-tool border border-white/[0.06] px-3 py-2 text-[12px] text-mist-400 hover:bg-white/[0.04]"
            >
              <input
                type="checkbox"
                checked={opts[key]}
                onChange={(e) => setOpts((o) => ({ ...o, [key]: e.target.checked }))}
                className="accent-[var(--wdp-accent)]"
              />
              {LABELS[key]}
            </label>
          ))}
        </div>
      </Section>

      {!confirming ? (
        <Btn variant="danger" onClick={() => setConfirming(true)} disabled={!anySelected}>
          Clear selected…
        </Btn>
      ) : (
        <div className="flex items-center gap-2 rounded-tool border border-rose-500/30 bg-rose-500/[0.07] px-3 py-2.5">
          <span className="flex-1 text-[11.5px] text-rose-200">
            This cannot be undone. Clear now?
          </span>
          <Btn variant="danger" onClick={run}>Yes, clear</Btn>
          <Btn onClick={() => setConfirming(false)}>Cancel</Btn>
        </div>
      )}

      {done && (
        <Hint>
          ✓ Cleared: {done.length > 0 ? done.join(", ") : "nothing selected"}. Reload
          the page to see the effect.
        </Hint>
      )}
      {error && <p className="text-[11.5px] text-rose-300">{error}</p>}
    </div>
  );
}
