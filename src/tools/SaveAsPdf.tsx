import { useState } from "react";
import { Btn, Hint, Section } from "../ui/kit";

const STYLE_ID = "wdp-print-style";

interface Options {
  paper: "A4" | "Letter";
  backgrounds: boolean;
  hideChrome: boolean; // hide nav/footer/aside in print
}

export default function SaveAsPdf() {
  const [opts, setOpts] = useState<Options>({
    paper: "A4",
    backgrounds: true,
    hideChrome: true,
  });

  const print = () => {
    document.getElementById(STYLE_ID)?.remove();
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.media = "print";
    style.textContent = `
      @page { size: ${opts.paper}; margin: 14mm; }
      ${opts.backgrounds ? "html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }" : ""}
      ${opts.hideChrome ? "nav, footer, aside, [role='navigation'], [role='banner'] { display: none !important; }" : ""}
      #webdev-pro-root { display: none !important; }
    `;
    document.head.appendChild(style);
    // Chrome's print dialog has a "Save as PDF" destination built in.
    window.print();
    setTimeout(() => style.remove(), 2000);
  };

  const toggle = (key: "backgrounds" | "hideChrome", label: string) => (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-tool border border-white/[0.06] px-3 py-2 text-[12px] text-mist-400 hover:bg-white/[0.04]">
      <input
        type="checkbox"
        checked={opts[key]}
        onChange={(e) => setOpts((o) => ({ ...o, [key]: e.target.checked }))}
        className="accent-[var(--wdp-accent)]"
      />
      {label}
    </label>
  );

  return (
    <div className="flex flex-col gap-4 p-4">
      <Section title="Paper size">
        <div className="flex gap-2">
          {(["A4", "Letter"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setOpts((o) => ({ ...o, paper: p }))}
              className={`flex-1 rounded-tool border px-3 py-2 text-[12px] transition-colors ${
                opts.paper === p
                  ? "border-[var(--wdp-accent)] wdp-accent-text bg-white/[0.05]"
                  : "border-white/[0.08] text-mist-500 hover:bg-white/[0.04]"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Options">
        <div className="flex flex-col gap-1.5">
          {toggle("backgrounds", "Print background colors & images")}
          {toggle("hideChrome", "Hide navigation, footer & sidebars")}
        </div>
      </Section>

      <Btn variant="primary" onClick={print}>
        Save as PDF…
      </Btn>
      <Hint>
        Opens Chrome's print dialog with a tuned print stylesheet — choose
        “Save as PDF” as the destination. The WebDev Pro overlay is
        automatically excluded.
      </Hint>
    </div>
  );
}
