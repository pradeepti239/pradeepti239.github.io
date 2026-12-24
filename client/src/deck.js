import { useCallback, useEffect, useRef, useState } from 'react';

const SWAP = 1150; // milliseconds a swap takes, as long as the zoom in styles.css

/* One card at a time. Move with the menu, arrow keys, a swipe, or the mouse wheel.
   `active` is the card on show and `leaving` is the one on its way out. */
export function useDeck(ids) {
  const fromHash = () => Math.max(0, ids.indexOf(location.hash.slice(1)));
  const [{ active, leaving }, setState] = useState(() => ({ active: fromHash(), leaving: -1 }));
  const now = useRef(active);
  const deck = useRef(null);

  const go = useCallback((to) => {
    const next = Math.max(0, Math.min(ids.length - 1, to));
    if (next === now.current) return;
    setState({ active: next, leaving: now.current });
    now.current = next;
    history.replaceState(null, '', `#${ids[next]}`);
  }, [ids.length]);

  useEffect(() => {
    if (leaving < 0) return;
    const t = setTimeout(() => setState((s) => ({ ...s, leaving: -1 })), SWAP);
    return () => clearTimeout(t);
  }, [active, leaving]);

  // Tells the card it has arrived: an "arrive" event runs from 0 to 1, which the heartbeat graphic uses.
  useEffect(() => {
    const card = deck.current.children[active];
    card.scrollTop = 0;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame, start;
    const step = (t) => {
      start ??= t;
      const p = Math.min(1, (t - start) / 2100);
      card.dispatchEvent(new CustomEvent('arrive', { detail: p }));
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [active]);

  useEffect(() => {
    const root = deck.current;
    const step = (by) => go(now.current + by);
    const onKey = (e) => {
      if (e.target.matches('input') || e.altKey || e.ctrlKey || e.metaKey) return;
      const by = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
      if (by) { e.preventDefault(); step(by); }
    };
    // One wheel gesture swaps one card. A card with more to show scrolls first.
    let last = 0, moved = -SWAP, spent = false, total = 0;
    const onWheel = (e) => {
      if (e.ctrlKey) return;
      const t = performance.now(), card = root.children[now.current];
      if (t - last > 180) { spent = false; total = 0; }
      last = t;
      const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY), d = sideways ? e.deltaX : e.deltaY;
      if (sideways) e.preventDefault();
      else {
        const room = getComputedStyle(card).overflowY === 'hidden' ? 0 : d > 0 ? card.scrollHeight - card.clientHeight - card.scrollTop : card.scrollTop;
        if (room > 16) { spent = true; return; }
      }
      if (spent || t - moved < SWAP * 0.75) return;
      total += d;
      if (Math.abs(total) > 50) { spent = true; moved = t; step(Math.sign(total)); }
    };
    let from = null;
    const onTouchStart = (e) => { from = e.touches.length > 1 || e.target.matches('input') ? null : e.touches[0]; };
    const onTouchEnd = (e) => {
      if (!from) return;
      const x = e.changedTouches[0].clientX - from.clientX, y = e.changedTouches[0].clientY - from.clientY;
      from = null;
      if (Math.abs(x) > 50 && Math.abs(x) > 1.5 * Math.abs(y)) step(x < 0 ? 1 : -1);
    };
    const onHash = () => go(fromHash());
    addEventListener('keydown', onKey);
    addEventListener('hashchange', onHash);
    root.addEventListener('wheel', onWheel, { passive: false });
    root.addEventListener('touchstart', onTouchStart, { passive: true });
    root.addEventListener('touchend', onTouchEnd);
    return () => {
      removeEventListener('keydown', onKey); removeEventListener('hashchange', onHash);
      root.removeEventListener('wheel', onWheel);
      root.removeEventListener('touchstart', onTouchStart); root.removeEventListener('touchend', onTouchEnd);
    };
  }, [go]);

  return { deck, active, leaving, go };
}
