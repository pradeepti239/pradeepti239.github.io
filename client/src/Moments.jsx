import { useRef, useState } from 'react';

/* A still grid of small pictures. The one you point at, tap or tab to opens larger on top of the others. */
export default function Moments({ items }) {
  const grid = useRef(null);
  const tap = useRef(-1); // the photo last touched by a finger, so taps can open and close it
  const [open, setOpen] = useState({ at: -1 });

  // Prefer a grid the photos fill exactly; otherwise the last one stretches over the gap
  const count = items.length;
  const columns = [5, 4, 3].find((c) => count % c === 0 && count / c <= 3) || Math.min(count, Math.ceil(count / 2));
  const rows = Math.ceil(count / columns), gap = columns * rows - count;

  // Works out the larger size, and shifts it so it always stays inside the grid
  const show = (at) => {
    if (at === open.at) return;
    const tile = grid.current.children[at];
    if (!tile) { setOpen({ at: -1 }); return; }
    const W = grid.current.clientWidth, H = grid.current.clientHeight, w = tile.offsetWidth, h = tile.offsetHeight;
    const width = Math.max(w, Math.min(W, Math.max(W * 0.47, 330)));
    const height = Math.max(h, Math.min(H * 0.8, width * 0.72));
    const shift = (start, size, large, room) => (room > size ? -((large - size) * start) / (room - size) : 0);
    setOpen({ at, style: { width, height, left: shift(tile.offsetLeft, w, width, W), top: shift(tile.offsetTop, h, height, H) } });
  };
  // Goes by the small tiles underneath, so sliding across an open photo moves on to its neighbour
  const onPointerMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const at = [...grid.current.children].findIndex((li) => {
      const b = li.getBoundingClientRect();
      return e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom;
    });
    if (at >= 0) show(at);
  };

  return (
    <ul
      ref={grid} className={open.at < 0 ? 'photos' : 'photos opened'} style={{ '--columns': columns, '--rows': rows }}
      onPointerMove={onPointerMove} onPointerLeave={(e) => e.pointerType === 'mouse' && show(-1)}
    >
      {items.map((m, i) => (
        <li
          key={m.title} tabIndex={0} className={i === open.at ? 'open' : undefined}
          style={gap && i === count - 1 ? { '--span': gap + 1 } : undefined}
          onPointerUp={(e) => { if (e.pointerType !== 'mouse') tap.current = i; }}
          onClick={() => { if (tap.current === i) show(open.at === i ? -1 : i); tap.current = -1; }}
          onFocus={(e) => e.target.matches(':focus-visible') && show(i)}
          onBlur={() => show(-1)}
        >
          <figure style={i === open.at ? open.style : undefined}>
            {m.photo ? <img src={`photos/${m.photo}`} alt={m.title} /> : <div className="no-photo" />}
            <figcaption><strong>{m.title}</strong>{m.note && <span>{m.note}</span>}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
