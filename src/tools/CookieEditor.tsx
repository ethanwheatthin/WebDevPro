import { useCallback, useEffect, useState } from "react";
import { bg, type CookieInfo } from "../lib/messaging";
import { Btn, Empty, Hint, Section, TextInput } from "../ui/kit";

interface EditState {
  name: string;
  value: string;
  isNew: boolean;
}

export default function CookieEditor() {
  const [cookies, setCookies] = useState<CookieInfo[]>([]);
  const [search, setSearch] = useState("");
  const [edit, setEdit] = useState<EditState | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setCookies(await bg<CookieInfo[]>({ type: "WDP_COOKIES_GETALL", url: location.href }));
    } catch (e) {
      setError(String((e as Error).message ?? e));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async () => {
    if (!edit) return;
    try {
      await bg({
        type: "WDP_COOKIE_SET",
        details: {
          url: location.origin + "/",
          name: edit.name,
          value: edit.value,
          path: "/",
        },
      });
      setEdit(null);
      await load();
    } catch (e) {
      setError(String((e as Error).message ?? e));
    }
  };

  const remove = async (c: CookieInfo) => {
    try {
      const protocol = c.secure ? "https:" : "http:";
      const url = `${protocol}//${c.domain.replace(/^\./, "")}${c.path}`;
      await bg({ type: "WDP_COOKIE_REMOVE", url, name: c.name });
      await load();
    } catch (e) {
      setError(String((e as Error).message ?? e));
    }
  };

  const filtered = cookies.filter(
    (c) => !search || c.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex items-center gap-2">
        <TextInput
          placeholder="Filter cookies…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1"
        />
        <Btn onClick={load}>Refresh</Btn>
        <Btn variant="primary" onClick={() => setEdit({ name: "", value: "", isNew: true })}>
          + Add
        </Btn>
      </div>
      {error && <p className="text-[11.5px] text-rose-300">{error}</p>}

      {edit && (
        <Section title={edit.isNew ? "New cookie" : `Edit “${edit.name}”`}>
          <div className="flex flex-col gap-2">
            <TextInput
              placeholder="name"
              value={edit.name}
              disabled={!edit.isNew}
              onChange={(e) => setEdit({ ...edit, name: e.target.value })}
            />
            <TextInput
              placeholder="value"
              value={edit.value}
              onChange={(e) => setEdit({ ...edit, value: e.target.value })}
            />
            <div className="flex gap-2">
              <Btn variant="primary" onClick={save} disabled={!edit.name}>
                Save
              </Btn>
              <Btn onClick={() => setEdit(null)}>Cancel</Btn>
            </div>
          </div>
        </Section>
      )}

      {filtered.length === 0 ? (
        <Empty>No cookies for {location.hostname}.</Empty>
      ) : (
        <div className="wdp-scroll max-h-96 overflow-auto rounded-tool border border-white/[0.06]">
          {filtered.map((c) => (
            <div
              key={`${c.domain}|${c.path}|${c.name}`}
              className="border-b border-white/[0.04] px-3 py-2"
            >
              <div className="flex items-center gap-2">
                <span className="min-w-0 flex-1 truncate font-code text-[11px] text-mist-300">
                  {c.name}
                </span>
                <button
                  onClick={() => setEdit({ name: c.name, value: c.value, isNew: false })}
                  className="text-[10px] text-mist-500 hover:text-mist-300"
                >
                  edit
                </button>
                <button
                  onClick={() => remove(c)}
                  className="text-[10px] text-mist-500 hover:text-rose-300"
                >
                  delete
                </button>
              </div>
              <p className="truncate font-code text-[10px] text-mist-500">{c.value}</p>
              <p className="mt-0.5 flex flex-wrap gap-x-3 text-[9.5px] text-mist-500/80">
                <span>{c.domain}{c.path}</span>
                {c.secure && <span>Secure</span>}
                {c.httpOnly && <span>HttpOnly</span>}
                <span>SameSite: {c.sameSite || "unspecified"}</span>
                <span>
                  {c.session
                    ? "session"
                    : c.expirationDate
                      ? `expires ${new Date(c.expirationDate * 1000).toLocaleDateString()}`
                      : ""}
                </span>
              </p>
            </div>
          ))}
        </div>
      )}
      <Hint>{cookies.length} cookies visible to this page (incl. parent domains).</Hint>
    </div>
  );
}
