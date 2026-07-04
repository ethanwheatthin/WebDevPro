import { useState } from "react";
import { bg } from "../lib/messaging";
import { Btn, Hint, Select, TextArea } from "../ui/kit";

export default function OpenMultipleUrls() {
  const [text, setText] = useState("");
  const [delay, setDelay] = useState("300");
  const [foreground, setForeground] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);

  const urls = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => (/^https?:\/\//i.test(l) ? l : `https://${l}`));

  const openAll = async () => {
    setProgress({ done: 0, total: urls.length });
    for (let i = 0; i < urls.length; i++) {
      try {
        await bg({ type: "WDP_TAB_CREATE", url: urls[i], active: foreground && i === 0 });
      } catch {
        /* invalid URL — skip */
      }
      setProgress({ done: i + 1, total: urls.length });
      if (i < urls.length - 1) await new Promise((r) => setTimeout(r, parseInt(delay) || 0));
    }
    setTimeout(() => setProgress(null), 1500);
  };

  return (
    <div className="flex flex-col gap-3 p-4">
      <TextArea
        rows={9}
        placeholder={"One URL per line:\nexample.com\nhttps://github.com\nnews.ycombinator.com"}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="flex items-center gap-2">
        <span className="text-[11px] text-mist-500">Delay</span>
        <Select value={delay} onChange={(e) => setDelay(e.target.value)}>
          <option value="0">none</option>
          <option value="300">300 ms</option>
          <option value="1000">1 s</option>
          <option value="3000">3 s</option>
        </Select>
        <label className="ml-2 flex cursor-pointer items-center gap-1.5 text-[11px] text-mist-400">
          <input
            type="checkbox"
            checked={foreground}
            onChange={(e) => setForeground(e.target.checked)}
            className="accent-[var(--wdp-accent)]"
          />
          Focus first tab
        </label>
      </div>
      <Btn variant="primary" onClick={openAll} disabled={urls.length === 0 || progress !== null}>
        {progress
          ? `Opening ${progress.done}/${progress.total}…`
          : `Open ${urls.length} tab${urls.length === 1 ? "" : "s"}`}
      </Btn>
      <Hint>Lines without a protocol get https:// automatically. Tabs open in the background.</Hint>
    </div>
  );
}
