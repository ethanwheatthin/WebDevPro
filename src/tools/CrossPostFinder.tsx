import { useState } from "react";
import { bgFetch } from "../lib/messaging";
import { Btn, Empty, Hint, Spinner, TextInput } from "../ui/kit";

interface CrossPost {
  subreddit: string;
  title: string;
  score: number;
  comments: number;
  permalink: string;
  createdUtc: number;
}

export default function CrossPostFinder() {
  const [url, setUrl] = useState(location.href);
  const [busy, setBusy] = useState(false);
  const [posts, setPosts] = useState<CrossPost[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const search = async () => {
    if (!url.trim()) return;
    setBusy(true);
    setError(null);
    setPosts(null);
    try {
      const api = `https://www.reddit.com/search.json?q=url:${encodeURIComponent(url.trim())}&limit=25&sort=top`;
      const res = await bgFetch(api);
      if (res.status !== 200) throw new Error(`Reddit returned HTTP ${res.status}`);
      setPosts(
        JSON.parse(res.body).data.children.map((c: any) => ({
          subreddit: c.data.subreddit,
          title: c.data.title,
          score: c.data.score,
          comments: c.data.num_comments,
          permalink: `https://www.reddit.com${c.data.permalink}`,
          createdUtc: c.data.created_utc,
        })),
      );
    } catch (e) {
      setError(String((e as Error).message ?? e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex gap-2">
        <TextInput
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && search()}
          className="flex-1 font-code"
        />
        <Btn variant="primary" onClick={search} disabled={busy || !url.trim()}>
          {busy ? <Spinner /> : "Find"}
        </Btn>
      </div>

      {error && <p className="text-[11.5px] text-rose-300">{error}</p>}

      {posts &&
        (posts.length === 0 ? (
          <Empty>This URL hasn't been posted to Reddit (or search hasn't indexed it).</Empty>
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
                <div className="flex items-center gap-2">
                  <span className="font-code text-[10.5px] wdp-accent-text">
                    r/{p.subreddit}
                  </span>
                  <span className="ml-auto text-[9.5px] text-mist-500">
                    {new Date(p.createdUtc * 1000).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-0.5 text-[11.5px] leading-snug text-mist-300">{p.title}</p>
                <p className="mt-0.5 text-[10px] text-mist-500">
                  ▲ {p.score.toLocaleString()} · {p.comments} comments
                </p>
              </a>
            ))}
          </div>
        ))}

      {!posts && !busy && !error && (
        <Hint>Finds every subreddit where a URL was shared, with scores and dates.
        Pre-filled with the current page.</Hint>
      )}
    </div>
  );
}
