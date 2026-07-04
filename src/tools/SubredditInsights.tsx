import { useEffect, useState } from "react";
import { bgFetch } from "../lib/messaging";
import { Btn, Empty, Hint, Row, Section, Spinner, TextInput } from "../ui/kit";

interface SubInfo {
  name: string;
  title: string;
  subscribers: number;
  active: number;
  description: string;
  createdUtc: number;
  over18: boolean;
}

interface TopPost {
  title: string;
  score: number;
  comments: number;
  permalink: string;
  author: string;
}

function subredditFromUrl(): string {
  const m = /reddit\.com\/r\/([A-Za-z0-9_]+)/.exec(location.href);
  return m?.[1] ?? "";
}

export default function SubredditInsights() {
  const [name, setName] = useState(subredditFromUrl() || "webdev");
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState<SubInfo | null>(null);
  const [posts, setPosts] = useState<TopPost[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const sub = name.trim().replace(/^r\//, "");
    if (!sub) return;
    setBusy(true);
    setError(null);
    setInfo(null);
    setPosts([]);
    try {
      const about = await bgFetch(`https://www.reddit.com/r/${sub}/about.json`);
      if (about.status !== 200) throw new Error(`Reddit returned HTTP ${about.status}`);
      const d = JSON.parse(about.body).data;
      setInfo({
        name: d.display_name,
        title: d.title,
        subscribers: d.subscribers ?? 0,
        active: d.accounts_active ?? d.active_user_count ?? 0,
        description: d.public_description ?? "",
        createdUtc: d.created_utc,
        over18: d.over18,
      });
      const top = await bgFetch(`https://www.reddit.com/r/${sub}/top.json?t=week&limit=8`);
      if (top.status === 200) {
        setPosts(
          JSON.parse(top.body).data.children.map((c: any) => ({
            title: c.data.title,
            score: c.data.score,
            comments: c.data.num_comments,
            permalink: `https://www.reddit.com${c.data.permalink}`,
            author: c.data.author,
          })),
        );
      }
    } catch (e) {
      setError(String((e as Error).message ?? e));
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (subredditFromUrl()) void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex gap-2">
        <TextInput
          placeholder="subreddit (without r/)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && load()}
          className="flex-1"
        />
        <Btn variant="primary" onClick={load} disabled={busy || !name.trim()}>
          {busy ? <Spinner /> : "Analyze"}
        </Btn>
      </div>
      {error && <p className="text-[11.5px] text-rose-300">{error}</p>}

      {info && (
        <>
          <Section title={`r/${info.name}`}>
            <div className="rounded-tool border border-white/[0.06] px-3 py-1">
              <Row label="Title" value={info.title} />
              <Row label="Subscribers" value={info.subscribers.toLocaleString()} />
              <Row label="Active now" value={info.active.toLocaleString()} />
              <Row label="Created" value={new Date(info.createdUtc * 1000).toLocaleDateString()} />
              {info.over18 && <Row label="NSFW" value="yes" />}
            </div>
            {info.description && (
              <p className="mt-2 text-[11.5px] leading-relaxed text-mist-500">
                {info.description}
              </p>
            )}
          </Section>

          <Section title="Top posts this week">
            {posts.length === 0 ? (
              <Empty>No posts available.</Empty>
            ) : (
              <div className="flex flex-col gap-1.5">
                {posts.map((p, i) => (
                  <a
                    key={i}
                    href={p.permalink}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-tool border border-white/[0.06] px-3 py-2 hover:bg-white/[0.04]"
                  >
                    <p className="text-[11.5px] leading-snug text-mist-300">{p.title}</p>
                    <p className="mt-0.5 text-[10px] text-mist-500">
                      ▲ {p.score.toLocaleString()} · {p.comments} comments · u/{p.author}
                    </p>
                  </a>
                ))}
              </div>
            )}
          </Section>
        </>
      )}

      {!info && !busy && !error && (
        <Hint>Public subreddit stats via Reddit's JSON API — no login needed.</Hint>
      )}
    </div>
  );
}
