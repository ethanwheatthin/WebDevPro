import { useEffect, useState } from "react";
import { Btn, Hint, Section, TextArea } from "../ui/kit";

const CSS_STYLE_ID = "wdp-injected-css";
const HISTORY_KEY = "wdp-inject-history";

type Tab = "css" | "js";

interface Snippet {
  lang: Tab;
  code: string;
  at: number;
}

export default function CodeInjection() {
  const [tab, setTab] = useState<Tab>("css");
  const [css, setCss] = useState("");
  const [js, setJs] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<Snippet[]>([]);

  useEffect(() => {
    chrome.storage?.local?.get(HISTORY_KEY).then((r) => {
      if (Array.isArray(r?.[HISTORY_KEY])) setHistory(r[HISTORY_KEY]);
    }).catch(() => {});
  }, []);

  const remember = (lang: Tab, code: string) => {
    const next = [{ lang, code, at: Date.now() }, ...history.filter((h) => h.code !== code)].slice(0, 15);
    setHistory(next);
    chrome.storage?.local?.set({ [HISTORY_KEY]: next }).catch(() => {});
  };

  const runCss = () => {
    setError(null);
    let style = document.getElementById(CSS_STYLE_ID) as HTMLStyleElement | null;
    if (!style) {
      style = document.createElement("style");
      style.id = CSS_STYLE_ID;
      document.head.appendChild(style);
    }
    style.textContent = css;
    setMessage("CSS injected — persists until cleared or the page reloads.");
    remember("css", css);
  };

  const clearCss = () => {
    document.getElementById(CSS_STYLE_ID)?.remove();
    setMessage("Injected CSS removed.");
  };

  const runJs = () => {
    setError(null);
    setMessage(null);
    try {
      // Runs in the content-script's isolated world. `new Function` instead of
      // eval keeps the scope clean; the user is deliberately executing code.
      const result = new Function(js)();
      setMessage(`Executed. Return value: ${result === undefined ? "undefined" : JSON.stringify(result)?.slice(0, 200)}`);
      remember("js", js);
    } catch (e) {
      setError(String((e as Error).message ?? e));
    }
  };

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex gap-1 overflow-hidden rounded-lg border border-white/[0.08] p-0.5">
        {(["css", "js"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 rounded-md px-2 py-1.5 text-[11px] uppercase transition-colors ${
              tab === t ? "wdp-active-tool" : "text-mist-500 hover:text-mist-300"
            }`}
          >
            {t === "css" ? "CSS injection" : "JavaScript"}
          </button>
        ))}
      </div>

      {tab === "css" ? (
        <>
          <TextArea
            rows={9}
            placeholder={"/* Injected into the page */\nbody { border-top: 4px solid cyan; }"}
            value={css}
            onChange={(e) => setCss(e.target.value)}
            spellCheck={false}
          />
          <div className="flex gap-2">
            <Btn variant="primary" onClick={runCss} disabled={!css.trim()}>Inject CSS</Btn>
            <Btn onClick={clearCss}>Clear injected</Btn>
          </div>
        </>
      ) : (
        <>
          <TextArea
            rows={9}
            placeholder={"// Runs in the extension's isolated world\ndocument.title = 'hello';"}
            value={js}
            onChange={(e) => setJs(e.target.value)}
            spellCheck={false}
          />
          <div className="flex items-center gap-2">
            <Btn variant="primary" onClick={runJs} disabled={!js.trim()}>Run JS</Btn>
            <Hint>⚠ Executes with page access — only run code you trust.</Hint>
          </div>
        </>
      )}

      {message && <p className="text-[11.5px] text-emerald-300">{message}</p>}
      {error && <p className="font-code text-[11px] text-rose-300">{error}</p>}

      {history.length > 0 && (
        <Section title="History">
          <div className="flex flex-col gap-1">
            {history.map((h, i) => (
              <button
                key={i}
                onClick={() => {
                  setTab(h.lang);
                  h.lang === "css" ? setCss(h.code) : setJs(h.code);
                }}
                className="flex items-center gap-2 rounded-lg px-2 py-1 text-left hover:bg-white/[0.05]"
              >
                <span className="w-8 shrink-0 font-code text-[9px] font-bold uppercase wdp-accent-text">
                  {h.lang}
                </span>
                <span className="truncate font-code text-[10px] text-mist-500">
                  {h.code.replace(/\s+/g, " ").slice(0, 70)}
                </span>
              </button>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}
