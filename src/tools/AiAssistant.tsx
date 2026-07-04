import { useEffect, useRef, useState } from "react";
import { bgFetch } from "../lib/messaging";
import { Btn, Hint, Section, Spinner, TextArea, TextInput } from "../ui/kit";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const KEY_STORE = "wdp-ai-key";
const MODEL = "claude-sonnet-5";

function pageContext(): string {
  const desc =
    document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content ?? "";
  const selection = window.getSelection()?.toString().slice(0, 1500) ?? "";
  return [
    `Page title: ${document.title}`,
    `URL: ${location.href}`,
    desc && `Meta description: ${desc}`,
    selection && `User's selected text:\n${selection}`,
  ]
    .filter(Boolean)
    .join("\n");
}

export default function AiAssistant() {
  const [apiKey, setApiKey] = useState("");
  const [keySaved, setKeySaved] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chrome.storage?.local?.get(KEY_STORE).then((r) => {
      if (typeof r?.[KEY_STORE] === "string" && r[KEY_STORE]) {
        setApiKey(r[KEY_STORE]);
        setKeySaved(true);
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, busy]);

  const saveKey = () => {
    chrome.storage?.local?.set({ [KEY_STORE]: apiKey }).catch(() => {});
    setKeySaved(true);
  };

  const send = async () => {
    const question = input.trim();
    if (!question || busy) return;
    setInput("");
    setError(null);
    const nextMessages: ChatMessage[] = [...messages, { role: "user", content: question }];
    setMessages(nextMessages);
    setBusy(true);
    try {
      const res = await bgFetch(
        "https://api.anthropic.com/v1/messages",
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-api-key": apiKey,
            "anthropic-version": "2023-06-01",
            "anthropic-dangerous-direct-browser-access": "true",
          },
          body: JSON.stringify({
            model: MODEL,
            max_tokens: 1024,
            system:
              "You are a concise web-development assistant embedded in a browser extension. " +
              "You can see context about the page the user is currently viewing:\n\n" +
              pageContext(),
            messages: nextMessages,
          }),
        },
        { timeoutMs: 60_000 },
      );
      const json = JSON.parse(res.body);
      if (res.status !== 200) {
        throw new Error(json?.error?.message ?? `API returned HTTP ${res.status}`);
      }
      const text = (json.content ?? [])
        .filter((b: { type: string }) => b.type === "text")
        .map((b: { text: string }) => b.text)
        .join("");
      setMessages((m) => [...m, { role: "assistant", content: text }]);
    } catch (e) {
      setError(String((e as Error).message ?? e));
      setMessages(messages); // roll back the optimistic user message
      setInput(question);
    } finally {
      setBusy(false);
    }
  };

  if (!keySaved) {
    return (
      <div className="flex flex-col gap-4 p-4">
        <Section title="Anthropic API key">
          <TextInput
            type="password"
            placeholder="sk-ant-…"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
          />
        </Section>
        <Btn variant="primary" onClick={saveKey} disabled={!apiKey.trim()}>
          Save key locally
        </Btn>
        <Hint>
          The key is stored only in chrome.storage.local on this machine and sent
          only to api.anthropic.com. Get one at console.anthropic.com.
        </Hint>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col p-4">
      <div ref={scrollRef} className="wdp-scroll min-h-0 flex-1 overflow-y-auto">
        {messages.length === 0 && (
          <Hint>
            Ask anything about this page — it has the title, URL, meta description
            and your current text selection as context.
          </Hint>
        )}
        <div className="flex flex-col gap-2.5 py-2">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`max-w-[90%] whitespace-pre-wrap rounded-tool px-3 py-2 text-[12px] leading-relaxed ${
                m.role === "user"
                  ? "self-end bg-[var(--wdp-accent-soft)] text-mist-300"
                  : "self-start border border-white/[0.06] bg-white/[0.03] text-mist-300"
              }`}
            >
              {m.content}
            </div>
          ))}
          {busy && (
            <div className="self-start px-3 py-2">
              <Spinner />
            </div>
          )}
        </div>
      </div>

      {error && <p className="py-1 text-[11px] text-rose-300">{error}</p>}

      <div className="flex gap-2 pt-2">
        <TextArea
          rows={2}
          placeholder="Ask about this page… (Enter to send)"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void send();
            }
          }}
          className="flex-1 resize-none"
        />
        <div className="flex flex-col gap-1">
          <Btn variant="primary" onClick={send} disabled={busy || !input.trim()}>
            Send
          </Btn>
          <Btn onClick={() => setMessages([])} disabled={messages.length === 0}>
            Clear
          </Btn>
        </div>
      </div>
      <button
        onClick={() => setKeySaved(false)}
        className="mt-1.5 self-start text-[9.5px] text-mist-500 hover:text-mist-300"
      >
        change API key
      </button>
    </div>
  );
}
