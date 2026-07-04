import { useCallback, useRef, useState } from "react";

export interface Position {
  x: number;
  y: number;
}

/**
 * Pointer-based dragging for the floating panel. Returns the current
 * position and a pointerdown handler to attach to the drag handle.
 */
export function useDraggable(initial: Position) {
  const [pos, setPos] = useState<Position>(initial);
  const dragState = useRef<{ startX: number; startY: number; baseX: number; baseY: number } | null>(null);

  const onDragHandlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      // Ignore drags starting on interactive controls in the header.
      if ((e.target as HTMLElement).closest("button")) return;
      e.preventDefault();
      dragState.current = {
        startX: e.clientX,
        startY: e.clientY,
        baseX: pos.x,
        baseY: pos.y,
      };

      const onMove = (ev: PointerEvent) => {
        const s = dragState.current;
        if (!s) return;
        const x = Math.min(
          Math.max(s.baseX + ev.clientX - s.startX, -40),
          window.innerWidth - 80,
        );
        const y = Math.min(
          Math.max(s.baseY + ev.clientY - s.startY, 0),
          window.innerHeight - 48,
        );
        setPos({ x, y });
      };
      const onUp = () => {
        dragState.current = null;
        window.removeEventListener("pointermove", onMove, true);
        window.removeEventListener("pointerup", onUp, true);
      };
      window.addEventListener("pointermove", onMove, true);
      window.addEventListener("pointerup", onUp, true);
    },
    [pos],
  );

  return { pos, setPos, onDragHandlePointerDown };
}
