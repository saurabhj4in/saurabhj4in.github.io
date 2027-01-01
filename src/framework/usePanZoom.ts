import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';

export interface View { x: number; y: number; k: number }
export const MIN = 0.4;
export const MAX = 1.5;
const clamp = (k: number) => Math.min(MAX, Math.max(MIN, k));
const zoomAt = (v: View, k: number, px: number, py: number): View => {
  const next = clamp(k);
  return { k: next, x: px - ((px - v.x) / v.k) * next, y: py - ((py - v.y) / v.k) * next };
};

/** The view follows `auto` (everything fitted) until the visitor pans or zooms. */
export function usePanZoom(ref: RefObject<HTMLElement>, enabled: boolean, auto: View) {
  const [manual, setManual] = useState<View | null>(null);
  const autoRef = useRef(auto);
  autoRef.current = auto;
  const setView = (change: (v: View) => View) => setManual((m) => change(m ?? autoRef.current));
  const [dragging, setDragging] = useState(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const moved = useRef(false);

  // Wheel needs a non-passive listener so the page does not scroll or zoom underneath.
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    const onWheel = (e: WheelEvent) => {
      if ((e.target as Element).closest('.no-pan')) return;
      e.preventDefault();
      const box = el.getBoundingClientRect();
      setView((v) => e.ctrlKey || e.metaKey
        ? zoomAt(v, v.k * Math.exp(-e.deltaY * 0.005), e.clientX - box.left, e.clientY - box.top)
        : { ...v, x: v.x - e.deltaX, y: v.y - e.deltaY });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [ref, enabled]);

  const end = (e: PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (!pointers.current.size) setDragging(false);
  };

  const handlers = enabled ? {
    onPointerDown: (e: PointerEvent) => {
      if ((e.target as Element).closest('.no-pan')) return;
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      moved.current = false;
    },
    onPointerMove: (e: PointerEvent) => {
      const last = pointers.current.get(e.pointerId);
      if (!last) return;
      if (e.buttons === 0) return end(e);
      const now = { x: e.clientX, y: e.clientY };
      if (!moved.current && Math.hypot(now.x - last.x, now.y - last.y) < 4) return; // still a click
      moved.current = true;
      setDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
      const other = [...pointers.current].find(([id]) => id !== e.pointerId)?.[1];
      pointers.current.set(e.pointerId, now);
      const box = e.currentTarget.getBoundingClientRect();
      if (other) {
        const before = Math.hypot(last.x - other.x, last.y - other.y);
        const after = Math.hypot(now.x - other.x, now.y - other.y);
        if (before) setView((v) => zoomAt(v, v.k * (after / before), (now.x + other.x) / 2 - box.left, (now.y + other.y) / 2 - box.top));
      } else setView((v) => ({ ...v, x: v.x + now.x - last.x, y: v.y + now.y - last.y }));
    },
    onPointerUp: end,
    onPointerCancel: end,
  } : {};

  const zoom = (factor: number) => {
    const el = ref.current!;
    setView((v) => zoomAt(v, v.k * factor, el.clientWidth / 2, el.clientHeight / 2));
  };
  return { view: manual ?? auto, fit: () => setManual(null), dragging, handlers, zoom };
}
