import { useCallback, useEffect, useRef, useState } from "react";
import { HOST_ID } from "../content/index";

export type PickerMode = "picking" | "selected";

export interface PickerState {
  mode: PickerMode;
  element: Element | null;
  rect: DOMRect | null;
}

const CURSOR_STYLE_ID = "wdp-inspect-cursor";

function isOurUi(node: EventTarget | null): boolean {
  const host = document.getElementById(HOST_ID);
  return !!host && node instanceof Node && (node === host || host.contains(node));
}

function isInspectable(el: Element | null): el is Element {
  return (
    !!el &&
    el !== document.documentElement &&
    el !== document.body &&
    !isOurUi(el)
  );
}

/**
 * Hover-highlight / click-select picker for the CSS Inspector.
 *
 * - While `mode === "picking"`, mousemove (capture phase) tracks the hovered
 *   element and a click freezes the selection without triggering the page's
 *   own handlers.
 * - Arrow keys walk the DOM: ↑ parent, ↓ first child, ←/→ siblings.
 * - Esc while selected returns to picking; Esc while picking is left for the
 *   app shell (closes the tool).
 */
export function useElementPicker(active: boolean) {
  const [state, setState] = useState<PickerState>({
    mode: "picking",
    element: null,
    rect: null,
  });
  const stateRef = useRef(state);
  stateRef.current = state;

  const setElement = useCallback((element: Element | null, mode: PickerMode) => {
    setState({
      mode,
      element,
      rect: element ? element.getBoundingClientRect() : null,
    });
  }, []);

  // Page cursor: crosshair while picking.
  useEffect(() => {
    if (!active || state.mode !== "picking") return;
    const style = document.createElement("style");
    style.id = CURSOR_STYLE_ID;
    style.textContent = "html, html * { cursor: crosshair !important; }";
    document.head.appendChild(style);
    return () => style.remove();
  }, [active, state.mode]);

  // Hover tracking + click-to-freeze while picking.
  useEffect(() => {
    if (!active || state.mode !== "picking") return;

    const onMove = (e: MouseEvent) => {
      if (isOurUi(e.target)) {
        if (stateRef.current.element) setElement(null, "picking");
        return;
      }
      const el = e.target instanceof Element ? e.target : null;
      if (isInspectable(el) && el !== stateRef.current.element) {
        setElement(el, "picking");
      }
    };

    const swallow = (e: MouseEvent) => {
      if (isOurUi(e.target)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    };

    const onClick = (e: MouseEvent) => {
      if (isOurUi(e.target)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const el = e.target instanceof Element ? e.target : null;
      if (isInspectable(el)) setElement(el, "selected");
    };

    window.addEventListener("mousemove", onMove, true);
    window.addEventListener("mousedown", swallow, true);
    window.addEventListener("mouseup", swallow, true);
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("mousemove", onMove, true);
      window.removeEventListener("mousedown", swallow, true);
      window.removeEventListener("mouseup", swallow, true);
      window.removeEventListener("click", onClick, true);
    };
  }, [active, state.mode, setElement]);

  // Keyboard navigation + Esc handling (capture phase so it wins over the
  // app shell's bubble-phase Esc listener).
  useEffect(() => {
    if (!active) return;

    const onKey = (e: KeyboardEvent) => {
      // Keys typed inside our own panel (inputs, selects, sliders) must not
      // hijack DOM navigation.
      if (isOurUi(e.target)) return;
      const { mode, element } = stateRef.current;

      if (e.key === "Escape") {
        if (mode === "selected") {
          e.preventDefault();
          e.stopImmediatePropagation();
          setElement(null, "picking");
        }
        return; // picking-mode Esc bubbles up to close the tool
      }

      if (!element) return;
      let next: Element | null = null;
      switch (e.key) {
        case "ArrowUp":
          next = element.parentElement;
          break;
        case "ArrowDown":
          next = element.firstElementChild;
          break;
        case "ArrowLeft":
          next = element.previousElementSibling;
          break;
        case "ArrowRight":
          next = element.nextElementSibling;
          break;
        default:
          return;
      }
      e.preventDefault();
      e.stopImmediatePropagation();
      if (isInspectable(next)) setElement(next, "selected");
    };

    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [active, setElement]);

  // Keep the highlight rect glued to the element through scroll/resize.
  useEffect(() => {
    if (!active || !state.element) return;
    const el = state.element;
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (!el.isConnected) {
          setElement(null, "picking");
          return;
        }
        setState((s) =>
          s.element === el ? { ...s, rect: el.getBoundingClientRect() } : s,
        );
      });
    };
    window.addEventListener("scroll", update, { capture: true, passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [active, state.element, setElement]);

  const reset = useCallback(() => setElement(null, "picking"), [setElement]);

  return { ...state, reset };
}
