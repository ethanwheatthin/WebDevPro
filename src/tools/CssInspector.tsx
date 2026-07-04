import {
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { getOverlayRoot } from "../content/index";
import { useElementPicker } from "../hooks/useElementPicker";
import {
  ENUM_OPTIONS,
  SLIDER_PROPS,
  COLOR_PROPS,
  UNITS,
  TAB_PROPS,
  getAuthoredProps,
  buildFullSelector,
  shortLabel,
  parsePx,
  isColorValue,
  toHexColor,
} from "../lib/cssEdit";
import {
  CursorIcon,
  CopyIcon,
  PowerIcon,
  BracesIcon,
  HashIcon,
  TypeIcon,
  DropletIcon,
  RowsIcon,
  GridIcon,
  PlusIcon,
} from "../ui/Icons";

export default function CssInspector({ active }: { active: boolean }) {
  const { mode, element, rect, reset } = useElementPicker(active);
  const locked = mode === "selected";
  const overlayRoot = getOverlayRoot();

  // The overlays must escape the floating panel: its backdrop-filter makes
  // it the containing block for `position: fixed`, which would pin them
  // inside the panel instead of over the page. Portal them to the
  // ShadowRoot-level overlay layer so they anchor to the real viewport.
  const overlays =
    rect && element ? (
      <>
        <GuideLines rect={rect} locked={locked} />
        <HighlightBox rect={rect} element={element} locked={locked} />
        {!locked && <HoverCard element={element} rect={rect} />}
      </>
    ) : null;

  return (
    <>
      {overlayRoot && overlays && createPortal(overlays, overlayRoot)}
      {element ? (
        <InspectorEditor element={element} locked={locked} onUnlock={reset} />
      ) : (
        <SearchingState />
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Overlay pieces                                                      */
/* ------------------------------------------------------------------ */

function GuideLines({ rect, locked }: { rect: DOMRect; locked: boolean }) {
  const color = locked ? "var(--wdp-select-guide)" : "var(--wdp-guide)";
  const line = (style: React.CSSProperties, vertical: boolean) => (
    <div
      className="pointer-events-none fixed"
      style={{
        zIndex: 10,
        ...style,
        [vertical ? "borderLeft" : "borderTop"]: `1px dashed ${color}`,
        [vertical ? "width" : "height"]: 0,
      }}
    />
  );
  return (
    <>
      {line({ left: 0, right: 0, top: rect.top }, false)}
      {line({ left: 0, right: 0, top: rect.bottom }, false)}
      {line({ top: 0, bottom: 0, left: rect.left }, true)}
      {line({ top: 0, bottom: 0, left: rect.right }, true)}
    </>
  );
}

function HighlightBox({
  rect,
  element,
  locked,
}: {
  rect: DOMRect;
  element: Element;
  locked: boolean;
}) {
  const handle = (style: React.CSSProperties) => (
    <span
      className="absolute h-1.5 w-1.5 rounded-[1px]"
      style={{
        background: "var(--wdp-select)",
        boxShadow: "0 0 4px var(--wdp-select-glow)",
        ...style,
      }}
    />
  );

  return (
    <div
      className="pointer-events-none fixed"
      style={
        locked
          ? {
              // Locked: solid green "inspecting" border with glow + handles.
              zIndex: 20,
              left: rect.left - 2,
              top: rect.top - 2,
              width: rect.width + 4,
              height: rect.height + 4,
              border: "2px solid var(--wdp-select)",
              borderRadius: 3,
              boxShadow:
                "0 0 0 4px var(--wdp-select-soft), 0 0 14px var(--wdp-select-glow)",
            }
          : {
              // Hover: dashed accent outline with a soft tint fill.
              zIndex: 20,
              left: rect.left - 2,
              top: rect.top - 2,
              width: rect.width + 4,
              height: rect.height + 4,
              border: "1.5px dashed var(--wdp-accent)",
              borderRadius: 3,
              background: "var(--wdp-accent-soft)",
              boxShadow: "0 0 0 4px var(--wdp-accent-soft)",
            }
      }
    >
      {locked && (
        <>
          {handle({ left: -4, top: -4 })}
          {handle({ right: -4, top: -4 })}
          {handle({ left: -4, bottom: -4 })}
          {handle({ right: -4, bottom: -4 })}
          <div
            className="absolute left-0 flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 font-code text-[10.5px] font-medium"
            style={{
              top: rect.top < 40 ? rect.height + 12 : -30,
              background: "var(--wdp-select)",
              color: "#04140a",
              boxShadow: "0 2px 8px rgba(0,0,0,0.4)",
            }}
          >
            {shortLabel(element, 36)}
            <span className="opacity-70">
              {Math.round(rect.width)} × {Math.round(rect.height)}
            </span>
          </div>
        </>
      )}
    </div>
  );
}

const CARD_W = 320;
const CARD_EST_H = 300;

/** Floating context card shown next to the hovered element. */
function HoverCard({ element, rect }: { element: Element; rect: DOMRect }) {
  const cs = getComputedStyle(element);
  const props = getAuthoredProps(element).slice(0, 8);
  const family = cs.fontFamily.split(",")[0].replace(/["']/g, "").trim();

  const x = Math.min(Math.max(rect.left + 16, 8), window.innerWidth - CARD_W - 16);
  let y = rect.bottom + 12;
  if (y + CARD_EST_H > window.innerHeight) y = rect.top - CARD_EST_H - 12;
  if (y < 8) y = 8;

  const crumb = (el: Element | null, current = false) =>
    el && (
      <div
        className={`truncate font-code text-[10.5px] leading-[1.6] ${
          current ? "wdp-accent-text font-semibold" : "text-mist-500"
        }`}
      >
        {!current && <span className="mr-1 text-mist-500/50">└</span>}
        {shortLabel(el)}
      </div>
    );

  return (
    <div
      className="wdp-glass pointer-events-none fixed rounded-tool p-3"
      style={{ zIndex: 30, left: x, top: y, width: CARD_W }}
    >
      {/* Ancestry breadcrumb: parent → current → first child */}
      <div className="mb-2 border-b border-white/[0.06] pb-2">
        {crumb(element.parentElement)}
        {crumb(element, true)}
        {crumb(element.firstElementChild)}
      </div>

      {/* Identity */}
      <div className="wdp-accent-text font-code text-[13px] font-semibold">
        {element.tagName.toLowerCase()}
      </div>
      <div className="mt-1 flex flex-col gap-0.5 text-[10.5px] text-mist-500">
        <span>
          ▣ {Math.round(rect.width)}×{Math.round(rect.height)}
        </span>
        <span>
          A {family} {cs.fontSize} · {cs.fontWeight}
        </span>
      </div>

      {/* Authored styles */}
      <div className="mt-2 flex flex-col gap-0.5 border-t border-white/[0.06] pt-2">
        {props.map((p) => {
          const v = cs.getPropertyValue(p);
          return (
            <div key={p} className="flex gap-1.5 font-code text-[10.5px] leading-[1.55]">
              <span className="shrink-0 text-sky-300">{p}:</span>
              <span className="flex min-w-0 items-center gap-1 truncate text-mist-300">
                {isColorValue(v) && (
                  <span
                    className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm border border-white/20"
                    style={{ background: v }}
                  />
                )}
                <span className="truncate">{v};</span>
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-2 border-t border-white/[0.06] pt-1.5 text-[10px] text-mist-500">
        Click to lock · ↑↓ navigate · Esc to exit
      </div>
    </div>
  );
}

function SearchingState() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-8 text-center">
      <span className="text-mist-500 opacity-70">
        <CursorIcon size={34} />
      </span>
      <div>
        <p className="text-[14px] font-medium text-mist-300">
          Move your cursor over the page
        </p>
        <p className="mt-1.5 text-[12px] leading-relaxed text-mist-500">
          Click any element to inspect. ↑↓ to navigate siblings. Esc to exit.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Editable panel                                                      */
/* ------------------------------------------------------------------ */

type TabId = "authored" | "layout" | "typography" | "appearance" | "spacing" | "flexgrid";

const TABS: Array<{ id: TabId; title: string; icon: ReactNode }> = [
  { id: "authored", title: "Authored styles", icon: <BracesIcon size={13} /> },
  { id: "layout", title: "Layout", icon: <HashIcon size={13} /> },
  { id: "typography", title: "Typography", icon: <TypeIcon size={13} /> },
  { id: "appearance", title: "Appearance", icon: <DropletIcon size={13} /> },
  { id: "spacing", title: "Spacing", icon: <RowsIcon size={13} /> },
  { id: "flexgrid", title: "Flex / Grid", icon: <GridIcon size={13} /> },
];

interface EditorProps {
  element: Element;
  locked: boolean;
  onUnlock: () => void;
}

function InspectorEditor({ element, locked, onUnlock }: EditorProps) {
  const [tab, setTab] = useState<TabId>("authored");
  const [extraProps, setExtraProps] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);
  const [copied, setCopied] = useState(false);
  const [, bump] = useReducer((x: number) => x + 1, 0);
  // prop -> the element's original *inline* value, so Reset can undo edits.
  const originals = useRef(new Map<string, string>());

  useEffect(() => {
    originals.current = new Map();
    setExtraProps([]);
    setAdding(false);
  }, [element]);

  const cs = getComputedStyle(element);
  const authored = useMemo(
    () => getAuthoredProps(element),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [element],
  );
  const significant = useMemo(
    () => Array.from(new Set([...authored, ...extraProps])).sort(),
    [authored, extraProps],
  );
  const shownProps = tab === "authored" ? significant : TAB_PROPS[tab];
  const selector = buildFullSelector(element);
  const rect = element.getBoundingClientRect();
  const styleTarget = element instanceof HTMLElement ? element : null;

  const apply = (prop: string, value: string) => {
    if (!styleTarget) return;
    if (!originals.current.has(prop))
      originals.current.set(prop, styleTarget.style.getPropertyValue(prop));
    styleTarget.style.setProperty(prop, value);
    bump();
  };

  const resetAll = () => {
    if (!styleTarget) return;
    originals.current.forEach((orig, prop) => {
      if (orig) styleTarget.style.setProperty(prop, orig);
      else styleTarget.style.removeProperty(prop);
    });
    originals.current.clear();
    bump();
  };

  const ruleText = () =>
    `${selector} {\n` +
    significant.map((p) => `  ${p}: ${cs.getPropertyValue(p)};`).join("\n") +
    "\n}";

  const copyRule = () => {
    navigator.clipboard?.writeText(ruleText()).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-col gap-2.5 px-3.5 pt-3">
        {/* Identity row */}
        <div className="flex items-center gap-2">
          <span className="wdp-accent-text font-code text-[14px] font-semibold">
            {element.tagName.toLowerCase()}
          </span>
          {!locked && (
            <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-mist-500">
              hover
            </span>
          )}
          <span className="ml-auto font-code text-[11px] text-mist-500">
            {Math.round(rect.width)} × {Math.round(rect.height)}
          </span>
          <IconBtn title={copied ? "Copied!" : "Copy CSS rule"} onClick={copyRule}>
            <CopyIcon size={13} />
          </IconBtn>
          {locked && (
            <IconBtn title="Unlock — pick another element" onClick={onUnlock}>
              <PowerIcon size={13} />
            </IconBtn>
          )}
        </div>

        {/* Selector box */}
        <input
          readOnly
          value={selector}
          onFocus={(e) => e.currentTarget.select()}
          className="w-full rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1.5 font-code text-[11px] text-mist-300 outline-none focus:border-[var(--wdp-accent)]"
        />

        {/* Category tabs */}
        <div className="flex items-center gap-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              title={t.title}
              onClick={() => setTab(t.id)}
              className={`flex h-7 w-8 items-center justify-center rounded-lg transition-colors ${
                tab === t.id
                  ? "wdp-active-tool"
                  : "text-mist-500 hover:bg-white/5 hover:text-mist-300"
              }`}
            >
              {t.icon}
            </button>
          ))}
        </div>
      </div>

      {/* Property editors */}
      <div className="flex flex-col gap-1 px-3.5 py-2.5">
        {shownProps.map((prop) => (
          <PropertyRow
            key={prop}
            prop={prop}
            value={cs.getPropertyValue(prop)}
            onApply={(v) => apply(prop, v)}
            disabled={!styleTarget}
          />
        ))}

        {adding ? (
          <AddPropertyRow
            onCommit={(prop, value) => {
              apply(prop, value);
              setExtraProps((xs) => (xs.includes(prop) ? xs : [...xs, prop]));
              setAdding(false);
            }}
            onCancel={() => setAdding(false)}
          />
        ) : (
          <button
            onClick={() => setAdding(true)}
            className="mt-1 flex items-center gap-1.5 self-start rounded-lg px-1.5 py-1 text-[11.5px] wdp-accent-text hover:bg-white/[0.05]"
          >
            <PlusIcon size={11} /> Add property
          </button>
        )}
      </div>

      {/* CSS output */}
      <div className="mt-auto border-t border-white/[0.06] px-3.5 py-3">
        <div className="mb-2 flex items-center gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-mist-500">
            CSS
          </span>
          <div className="ml-auto flex items-center gap-1.5">
            <SmallBtn onClick={resetAll}>Reset</SmallBtn>
            <SmallBtn onClick={copyRule}>{copied ? "Copied!" : "Copy"}</SmallBtn>
          </div>
        </div>
        <div className="wdp-scroll max-h-44 overflow-auto rounded-tool border border-white/[0.06] bg-black/30 p-2.5 font-code text-[10.5px] leading-[1.7]">
          <span className="wdp-accent-text break-all">{selector}</span>
          <span className="text-mist-500"> {"{"}</span>
          {significant.map((p) => {
            const v = cs.getPropertyValue(p);
            return (
              <div key={p} className="pl-3">
                <span className="text-sky-300">{p}</span>
                <span className="text-mist-500">: </span>
                {isColorValue(v) && (
                  <span
                    className="mr-1 inline-block h-2 w-2 rounded-sm border border-white/20"
                    style={{ background: v }}
                  />
                )}
                <span className="break-all text-mist-300">{v}</span>
                <span className="text-mist-500">;</span>
              </div>
            );
          })}
          <span className="text-mist-500">{"}"}</span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Editor rows                                                         */
/* ------------------------------------------------------------------ */

interface RowProps {
  prop: string;
  value: string;
  onApply: (value: string) => void;
  disabled: boolean;
}

function PropertyRow({ prop, value, onApply, disabled }: RowProps) {
  const parsed = parsePx(value);
  const options = ENUM_OPTIONS[prop];

  let control: ReactNode;
  if (options) {
    const opts = options.includes(value) ? options : [value, ...options];
    control = (
      <select
        value={value}
        disabled={disabled}
        onChange={(e) => onApply(e.target.value)}
        className="w-full cursor-pointer rounded-md border border-white/[0.08] bg-ink-850 px-1.5 py-1 font-code text-[10.5px] text-mist-300 outline-none focus:border-[var(--wdp-accent)]"
      >
        {opts.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    );
  } else if (SLIDER_PROPS.has(prop) && parsed) {
    control = <SliderControl parsed={parsed} onApply={onApply} disabled={disabled} />;
  } else if (COLOR_PROPS.has(prop) || isColorValue(value)) {
    control = (
      <span className="flex w-full items-center gap-1.5">
        <input
          type="color"
          value={toHexColor(value)}
          disabled={disabled}
          onChange={(e) => onApply(e.target.value)}
          className="h-6 w-7 shrink-0 cursor-pointer rounded border border-white/[0.12] bg-transparent p-0.5"
        />
        <TextControl value={value} onApply={onApply} disabled={disabled} />
      </span>
    );
  } else {
    control = <TextControl value={value} onApply={onApply} disabled={disabled} />;
  }

  return (
    <div className="grid grid-cols-[110px_1fr] items-center gap-2">
      <span className="flex min-w-0 items-center gap-1.5">
        <span className="h-1 w-1 shrink-0 rounded-full bg-mist-500/50" />
        <span className="truncate font-code text-[10.5px] text-mist-500" title={prop}>
          {prop}
        </span>
      </span>
      {control}
    </div>
  );
}

function TextControl({
  value,
  onApply,
  disabled,
}: {
  value: string;
  onApply: (v: string) => void;
  disabled: boolean;
}) {
  const [draft, setDraft] = useState(value);
  const editing = useRef(false);
  useEffect(() => {
    if (!editing.current) setDraft(value);
  }, [value]);

  return (
    <input
      value={draft}
      disabled={disabled}
      onFocus={() => (editing.current = true)}
      onBlur={() => {
        editing.current = false;
        if (draft !== value) onApply(draft);
      }}
      onChange={(e) => setDraft(e.target.value)}
      onKeyDown={(e) => e.key === "Enter" && onApply(draft)}
      className="w-full rounded-md border border-white/[0.08] bg-ink-850 px-1.5 py-1 font-code text-[10.5px] text-mist-300 outline-none focus:border-[var(--wdp-accent)]"
    />
  );
}

function SliderControl({
  parsed,
  onApply,
  disabled,
}: {
  parsed: { num: number; unit: string };
  onApply: (v: string) => void;
  disabled: boolean;
}) {
  const [unit, setUnit] = useState(parsed.unit);
  const max = Math.max(Math.ceil(Math.abs(parsed.num) * 3), 48);
  const min = parsed.num < 0 ? -max : 0;

  return (
    <span className="flex w-full items-center gap-1.5">
      <input
        type="range"
        min={min}
        max={max}
        step={0.5}
        value={parsed.num}
        disabled={disabled}
        onChange={(e) => onApply(`${e.target.value}${unit}`)}
        className="min-w-0 flex-1 accent-[var(--wdp-accent)]"
      />
      <input
        type="number"
        value={parsed.num}
        disabled={disabled}
        onChange={(e) => onApply(`${e.target.value || 0}${unit}`)}
        className="w-12 shrink-0 rounded-md border border-white/[0.08] bg-ink-850 px-1 py-1 text-center font-code text-[10.5px] text-mist-300 outline-none focus:border-[var(--wdp-accent)]"
      />
      <select
        value={unit}
        disabled={disabled}
        onChange={(e) => {
          setUnit(e.target.value);
          onApply(`${parsed.num}${e.target.value}`);
        }}
        className="shrink-0 cursor-pointer rounded-md border border-white/[0.08] bg-ink-850 px-1 py-1 font-code text-[10px] text-mist-500 outline-none"
      >
        {UNITS.map((u) => (
          <option key={u} value={u}>
            {u}
          </option>
        ))}
      </select>
    </span>
  );
}

function AddPropertyRow({
  onCommit,
  onCancel,
}: {
  onCommit: (prop: string, value: string) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState("");
  const [value, setValue] = useState("");

  const commit = () => {
    const prop = name.trim().toLowerCase();
    if (prop && value.trim()) onCommit(prop, value.trim());
    else onCancel();
  };

  return (
    <div className="grid grid-cols-[110px_1fr] items-center gap-2">
      <input
        autoFocus
        placeholder="property"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && onCancel()}
        className="rounded-md border border-white/[0.08] bg-ink-850 px-1.5 py-1 font-code text-[10.5px] text-mist-300 outline-none focus:border-[var(--wdp-accent)]"
      />
      <input
        placeholder="value — Enter to apply"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
          if (e.key === "Escape") onCancel();
        }}
        onBlur={() => name.trim() && value.trim() && commit()}
        className="rounded-md border border-white/[0.08] bg-ink-850 px-1.5 py-1 font-code text-[10.5px] text-mist-300 outline-none focus:border-[var(--wdp-accent)]"
      />
    </div>
  );
}

function IconBtn({
  title,
  onClick,
  children,
}: {
  title: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      className="flex h-6 w-6 items-center justify-center rounded-md text-mist-500 hover:bg-white/[0.06] hover:text-mist-300"
    >
      {children}
    </button>
  );
}

function SmallBtn({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[10.5px] text-mist-400 hover:bg-white/[0.08] hover:text-mist-300"
    >
      {children}
    </button>
  );
}
