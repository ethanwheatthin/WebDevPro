import { useCallback, useEffect, useState } from "react";
import { HOST_ID } from "../content/index";
import Toolbar, { TOOLS, type ToolId } from "./Toolbar";
import FloatingPanel from "./FloatingPanel";
import CssInspector from "../tools/CssInspector";
import ResponsiveViewer from "../tools/ResponsiveViewer";
import ColorPalette from "../tools/ColorPalette";
import AssetExplorer from "../tools/AssetExplorer";
import TypographyAudit from "../tools/TypographyAudit";
import SettingsPanel, { ACCENTS, type AccentId } from "../tools/SettingsPanel";

interface AppProps {
  onRequestClose: () => void;
}

export default function App({ onRequestClose }: AppProps) {
  const [activeTool, setActiveTool] = useState<ToolId | null>("inspector");
  const [accent, setAccent] = useState<AccentId>(
    () => (localStorage.getItem("wdp-accent") as AccentId) || "aurora",
  );

  const pickAccent = useCallback((id: AccentId) => {
    setAccent(id);
    try {
      localStorage.setItem("wdp-accent", id);
    } catch {
      /* storage may be blocked on some pages */
    }
  }, []);

  // Esc closes the active tool (unless a tool consumed it in capture phase),
  // ⌘K / Ctrl+K cycles to the next tool.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && activeTool) {
        setActiveTool(null);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setActiveTool((cur) => {
          const ids = TOOLS.map((t) => t.id);
          const idx = cur ? ids.indexOf(cur) : -1;
          return ids[(idx + 1) % ids.length];
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeTool]);

  // Accent variables go on the shadow *host* so they inherit into the whole
  // shadow tree — including the overlay layer, which lives outside this
  // component's DOM subtree (it's a portal sibling, not a child).
  useEffect(() => {
    const hostEl = document.getElementById(HOST_ID);
    if (!hostEl) return;
    const a = ACCENTS.find((x) => x.id === accent) ?? ACCENTS[0];
    hostEl.style.setProperty("--wdp-accent", a.color);
    hostEl.style.setProperty("--wdp-accent-strong", a.strong);
    hostEl.style.setProperty("--wdp-accent-soft", a.soft);
    hostEl.style.setProperty("--wdp-accent-glow", a.glow);
  }, [accent]);

  const tool = TOOLS.find((t) => t.id === activeTool) ?? null;

  return (
    <div className="font-ui">
      <Toolbar
        activeTool={activeTool}
        onSelect={(id) => setActiveTool((cur) => (cur === id ? null : id))}
      />

      {tool && (
        <FloatingPanel
          key={tool.id}
          tool={tool}
          onClose={() => setActiveTool(null)}
          wide={tool.id === "responsive"}
        >
          {tool.id === "inspector" && <CssInspector active />}
          {tool.id === "responsive" && <ResponsiveViewer />}
          {tool.id === "palette" && <ColorPalette />}
          {tool.id === "assets" && <AssetExplorer />}
          {tool.id === "typography" && <TypographyAudit />}
          {tool.id === "settings" && (
            <SettingsPanel
              accent={accent}
              onAccentChange={pickAccent}
              onQuitOverlay={onRequestClose}
            />
          )}
        </FloatingPanel>
      )}
    </div>
  );
}
