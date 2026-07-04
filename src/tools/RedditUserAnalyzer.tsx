import { useState } from "react";
import { bgFetch } from "../lib/messaging";
import { Btn, Empty, Hint, Row, Section, Spinner, TextInput } from "../ui/kit";

interface UserInfo {
  name: string;
  totalKarma: number;
  linkKarma: number;
  commentKarma: number;
  createdUtc: number;
}

interface SubActivity {
  sub: string;
  count: number;
}

function usernameFromUrl(): string {
  const m = /reddit\.com\/(?:user|u)\/([A-Za-z0-9_-]+)/.exec(location.href);
  return m?.[1] ?? "";
}

export default function RedditUserAnalyzer() {
  const [name, setName] = useState(usernameFromUrl());
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState<UserInfo | null>(null);
  const [activity, setActivity] = useState<SubActivity[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const user = name.trim().replace(/^u\//, "");
    if (!user) return;
    setBusy(true);
    setError(null);
    setInfo(null);
    setActivity([]);
    try {
      const about = await bgFetch(`https://www.reddit.com/user/${user}/about.json`);
      if (about.status !== 200) throw new Error(`Reddit returned HTTP ${about.status} — user may not exist`);
      const d = JSON.parse(about.body).data;
      setInfo({
        name: d.name,
        totalKarma: d.total_karma ?? 0,
        linkKarma: d.link_karma ?? 0,
        commentKarma: d.comment_karma ?? 0,
        createdUtc: d.created_utc,
      });

      const counts = new Map<string, number>();
      for (const endpoint of ["comments", "submitted"]) {
        const res = await bgFetch(
          `https://www.reddit.com/user/${user}/${endpoint}.json?limit=100`,
        );
        if (res.status !== 200) continue;
        for (const c of JSON.parse(res.body).data.children) {
          const sub = c.data.subreddit;
          if (sub) counts.set(sub, (counts.get(sub) ?? 0) + 1);
        }
      }
      setActivity(
        Array.from(counts, ([sub, count]) => ({ sub, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 12),
      );
    } catch (e) {
      setError(String((e as Error).message ?? e));
    } finally {
      setBusy(false);
    }
  };

  const accountAge = (utc: number) => {
    const years = (Date.now() / 1000 - utc) / (365.25 * 24 * 3600);
    return years >= 1 ? `${years.toFixed(1)} years` : `${Math.round(years * 12)} months`;
  };

  const maxCount = activity[0]?.count ?? 1;

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex gap-2">
        <TextInput
          placeholder="reddit username (without u/)"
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
          <Section title={`u/${info.name}`}>
            <div className="rounded-tool border border-white/[0.06] px-3 py-1">
              <Row label="Total karma" value={info.totalKarma.toLocaleString()} />
              <Row label="Post karma" value={info.linkKarma.toLocaleString()} />
              <Row label="Comment karma" value={info.commentKarma.toLocaleString()} />
              <Row label="Account age" value={accountAge(info.createdUtc)} />
            </div>
          </Section>

          <Section title="Most active subreddits (last ~200 items)">
            {activity.length === 0 ? (
              <Empty>No recent public activity.</Empty>
            ) : (
              <div className="flex flex-col gap-1">
                {activity.map((a) => (
                  <div key={a.sub} className="flex items-center gap-2">
                    <span className="w-32 shrink-0 truncate text-[11px] text-mist-400">
                      r/{a.sub}
                    </span>
                    <div className="h-3 flex-1 overflow-hidden rounded bg-white/[0.05]">
                      <div
                        className="h-full rounded"
                        style={{
                          width: `${(a.count / maxCount) * 100}%`,
                          background: "var(--wdp-accent)",
                          opacity: 0.7,
                        }}
                      />
                    </div>
                    <span className="w-7 text-right font-code text-[10px] text-mist-500">
                      {a.count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Section>
        </>
      )}

      {!info && !busy && !error && (
        <Hint>
          Karma breakdown and subreddit activity from Reddit's public JSON API.
          Auto-fills when you're on a Reddit profile page.
        </Hint>
      )}
    </div>
  );
}
