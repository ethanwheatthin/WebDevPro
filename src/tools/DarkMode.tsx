import { useEffect, useState } from "react";
import { Btn, Hint, Section } from "../ui/kit";

export const DARK_STYLE_ID = "wdp-dark-mode";
const STORE_KEY = "wdp-dark-domains";

export function darkModeCss(): string {
  return `
    html { filter: invert(1) hue-rotate(180deg) !important; background: #fff !important; }
    img, video, iframe, canvas, svg image, [style*="background-image"] {
      filter: invert(1) hue-rotate(180deg) !important;
    }
    #webdev-pro-root { filter: invert(1) hue-rotate(180deg) !important; }
  `;
}

export function applyDarkMode(on: boolean) {
  document.getElementById(DARK_STYLE_ID)?.remove();
  if (on) {
    const style = document.createElement("style");
    style.id = DARK_STYLE_ID;
    style.textContent = darkModeCss();
    document.head.appendChild(style);
  }
}

async function getDomains(): Promise<string[]> {
  try {
    const r = await chrome.storage.local.get(STORE_KEY);
    return Array.isArray(r[STORE_KEY]) ? r[STORE_KEY] : [];
  } catch {
    return [];
  }
}

export default function DarkMode() {
  const [on, setOn] = useState(!!document.getElementById(DARK_STYLE_ID));
  const [persisted, setPersisted] = useState(false);

  useEffect(() => {
    void getDomains().then((d) => setPersisted(d.includes(location.hostname)));
  }, []);

  const toggle = () => {
    const next = !on;
    setOn(next);
    applyDarkMode(next);
  };

  const togglePersist = async () => {
    const domains = await getDomains();
    const next = persisted
      ? domains.filter((d) => d !== location.hostname)
      : [...domains, location.hostname];
    await chrome.storage.local.set({ [STORE_KEY]: next }).catch(() => {});
    setPersisted(!persisted);
    if (!persisted && !on) {
      setOn(true);
      applyDarkMode(true);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <Btn variant={on ? "primary" : "ghost"} onClick={toggle}>
        {on ? "Dark mode is ON — click to disable" : "Enable dark mode"}
      </Btn>

      <Section title="Per-site preference">
        <label className="flex cursor-pointer items-center gap-2.5 rounded-tool border border-white/[0.06] px-3 py-2 text-[12px] text-mist-400 hover:bg-white/[0.04]">
          <input
            type="checkbox"
            checked={persisted}
            onChange={togglePersist}
            className="accent-[var(--wdp-accent)]"
          />
          Always dark on {location.hostname}
        </label>
      </Section>

      <Hint>
        Uses an invert + hue-rotate filter with images, videos and canvases
        counter-inverted so they keep natural colors. Persisted sites re-apply
        automatically when the page loads.
      </Hint>
    </div>
  );
}
