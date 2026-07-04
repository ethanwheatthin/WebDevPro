import { useMemo, useState } from "react";
import { HOST_ID } from "../content/index";
import { Btn, Empty, Hint } from "../ui/kit";

interface FoundVideo {
  el: HTMLVideoElement;
  label: string;
  duration: string;
  playing: boolean;
}

function fmtDuration(s: number): string {
  if (!isFinite(s)) return "live";
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

function collectVideos(): FoundVideo[] {
  const host = document.getElementById(HOST_ID);
  return Array.from(document.querySelectorAll("video"))
    .filter((v) => !(host && host.contains(v)))
    .map((el, i) => ({
      el,
      label: el.title || el.getAttribute("aria-label") || `Video ${i + 1} (${el.videoWidth}×${el.videoHeight})`,
      duration: fmtDuration(el.duration),
      playing: !el.paused,
    }));
}

export default function PictureInPicture() {
  const [scanToken, setScanToken] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [activePip, setActivePip] = useState(!!document.pictureInPictureElement);
  const videos = useMemo(collectVideos, [scanToken]);

  const popOut = async (v: FoundVideo) => {
    setError(null);
    try {
      await v.el.requestPictureInPicture();
      setActivePip(true);
    } catch (e) {
      setError(String((e as Error).message ?? e));
    }
  };

  const exit = async () => {
    try {
      await document.exitPictureInPicture();
    } catch {
      /* nothing in PiP */
    }
    setActivePip(false);
  };

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex items-center justify-between">
        <Hint>{videos.length} video{videos.length === 1 ? "" : "s"} on this page.</Hint>
        <Btn onClick={() => setScanToken((t) => t + 1)}>Rescan</Btn>
      </div>

      {activePip && (
        <Btn variant="danger" onClick={exit}>
          Close Picture-in-Picture
        </Btn>
      )}
      {error && <p className="text-[11.5px] text-rose-300">{error}</p>}

      {videos.length === 0 ? (
        <Empty>
          No &lt;video&gt; elements found. Some sites (embedded players in
          iframes) keep video out of reach of extensions.
        </Empty>
      ) : (
        <div className="flex flex-col gap-1.5">
          {videos.map((v, i) => (
            <div key={i} className="flex items-center gap-3 rounded-tool border border-white/[0.06] px-3 py-2">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11.5px] text-mist-300">{v.label}</p>
                <p className="text-[10px] text-mist-500">
                  {v.duration} · {v.playing ? "playing" : "paused"}
                </p>
              </div>
              <Btn
                onClick={() => {
                  v.el.scrollIntoView({ behavior: "smooth", block: "center" });
                }}
              >
                Locate
              </Btn>
              <Btn variant="primary" onClick={() => popOut(v)}>
                Pop out
              </Btn>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
