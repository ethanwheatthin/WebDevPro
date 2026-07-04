import { useCallback, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { getOverlayRoot, HOST_ID } from "../content/index";
import { Hint, TextInput } from "../ui/kit";

interface TreeNodeData {
  el: Element;
  tag: string;
  id: string;
  classes: string[];
  children: TreeNodeData[];
}

function buildTree(el: Element, depth = 0): TreeNodeData | null {
  if (el.id === HOST_ID) return null;
  if (["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"].includes(el.tagName)) return null;
  const children: TreeNodeData[] = [];
  if (depth < 18) {
    for (const child of Array.from(el.children)) {
      const node = buildTree(child, depth + 1);
      if (node) children.push(node);
    }
  }
  return {
    el,
    tag: el.tagName.toLowerCase(),
    id: el.id,
    classes: Array.from(el.classList).slice(0, 3),
    children,
  };
}

function TreeNode({
  node,
  depth,
  filter,
  onHover,
  onLeave,
}: {
  node: TreeNodeData;
  depth: number;
  filter: string;
  onHover: (el: Element) => void;
  onLeave: () => void;
}) {
  const [open, setOpen] = useState(depth < 3);
  const matches = !filter || node.tag.includes(filter);
  const hasVisibleDescendant = useMemo(() => {
    if (!filter) return true;
    const walk = (n: TreeNodeData): boolean =>
      n.tag.includes(filter) || n.children.some(walk);
    return walk(node);
  }, [node, filter]);

  if (!hasVisibleDescendant) return null;

  return (
    <div style={{ paddingLeft: depth === 0 ? 0 : 12 }}>
      <div
        className={`flex cursor-pointer items-center gap-1 rounded px-1 py-0.5 font-code text-[11px] hover:bg-white/[0.06] ${
          matches ? "text-mist-300" : "text-mist-500/60"
        }`}
        onMouseEnter={() => onHover(node.el)}
        onMouseLeave={onLeave}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="w-3 shrink-0 text-mist-500">
          {node.children.length > 0 ? (open ? "▾" : "▸") : ""}
        </span>
        <span className="wdp-accent-text">{node.tag}</span>
        {node.id && <span className="text-amber-300/90">#{node.id}</span>}
        {node.classes.length > 0 && (
          <span className="truncate text-mist-500">.{node.classes.join(".")}</span>
        )}
        {node.children.length > 0 && !open && (
          <span className="text-[9px] text-mist-500">({node.children.length})</span>
        )}
      </div>
      {open &&
        node.children.map((c, i) => (
          <TreeNode
            key={i}
            node={c}
            depth={depth + 1}
            filter={filter}
            onHover={onHover}
            onLeave={onLeave}
          />
        ))}
    </div>
  );
}

export default function PageOutliner() {
  const [filter, setFilter] = useState("");
  const [rect, setRect] = useState<DOMRect | null>(null);
  const tree = useMemo(() => buildTree(document.body), []);

  const onHover = useCallback((el: Element) => {
    setRect(el.getBoundingClientRect());
    el.scrollIntoView({ behavior: "auto", block: "nearest" });
  }, []);
  const onLeave = useCallback(() => setRect(null), []);

  const overlayRoot = getOverlayRoot();
  const overlay = rect && (
    <div
      className="fixed border-2"
      style={{
        zIndex: 2147482000,
        pointerEvents: "none",
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        borderColor: "var(--wdp-accent)",
        background: "var(--wdp-accent-soft)",
      }}
    />
  );

  return (
    <div className="flex h-full flex-col gap-3 p-4">
      {overlayRoot && overlay && createPortal(overlay, overlayRoot)}
      <TextInput
        placeholder="Filter by tag (div, section, img…)"
        value={filter}
        onChange={(e) => setFilter(e.target.value.trim().toLowerCase())}
      />
      <Hint>Hover a node to highlight it on the page; click to expand/collapse.</Hint>
      <div className="wdp-scroll min-h-0 flex-1 overflow-auto rounded-tool border border-white/[0.06] bg-white/[0.02] p-2">
        {tree && (
          <TreeNode node={tree} depth={0} filter={filter} onHover={onHover} onLeave={onLeave} />
        )}
      </div>
    </div>
  );
}
