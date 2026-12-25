import { useEffect, useRef, useState } from 'react';

const GAP = 10;
const CAPTION = 56; // height of the caption under an open photo, the same as in styles.css

/* Splits the photos into rows, in order, so that every photo shows whole and each row fills the width.
   Tries every way to split them and keeps the one that fills the space best with the most even rows. */
function arrange(ratios, W, H) {
  const n = ratios.length;
  let best;
  for (let cuts = 0; cuts < 1 << (n - 1); cuts++) {
    const rows = [[]];
    ratios.forEach((r, i) => { rows[rows.length - 1].push(r); if (cuts & (1 << i) && i < n - 1) rows.push([]); });
    const heights = rows.map((row) => (W - GAP * (row.length - 1)) / row.reduce((a, b) => a + b, 0));
    const total = heights.reduce((a, b) => a + b, 0) + GAP * (rows.length - 1);
    const uneven = Math.max(...heights) / Math.min(...heights) - 1;
    const fill = H ? (total <= H ? total / H : H / total - 0.05) : -Math.abs(total / rows.length - 150) / 150;
    const score = fill - uneven * (H ? 0.4 : 0.15);
    if (!best || score > best.score) best = { score, rows, heights, total };
  }
  const scale = H ? Math.min(1, H / best.total) : 1; // too tall: shrink every row a little
  const boxes = [];
  let top = H ? (H - best.total * scale) / 2 : 0;
  best.rows.forEach((row, k) => {
    let left = (W - W * scale) / 2;
    const height = best.heights[k] * scale;
    row.forEach((r) => { boxes.push({ left, top, width: r * height, height }); left += r * height + GAP * scale; });
    top += height + GAP * scale;
  });
  return { boxes, height: H || best.total };
}

/* An album of whole photos. The one you point at, tap or tab to opens larger on top of the others. */
export default function Moments({ items }) {
  const grid = useRef(null);
  const tap = useRef(-1); // the photo last touched by a finger, so taps can open and close it
  const [at, setAt] = useState(-1);
  const [ratios, setRatios] = useState({});
  const [[W, H], setSize] = useState([1200, 480]); // on phones H is 0, and the album is as tall as it needs

  useEffect(() => {
    const el = grid.current;
    const watcher = new ResizeObserver(() => setSize([el.clientWidth, matchMedia('(max-width:820px)').matches ? 0 : el.clientHeight]));
    watcher.observe(el);
    return () => watcher.disconnect();
  }, []);

  const shape = items.map((m, i) => ratios[i] || 1.4);
  const { boxes, height } = arrange(shape, W, H);

  // The larger size keeps the photo's own shape, and is moved so it always stays inside the album
  const large = (i) => {
    const b = boxes[i];
    const width = Math.min(H ? W * 0.62 : W, (height - CAPTION) * shape[i]);
    const tall = width / shape[i] + CAPTION;
    const inside = (start, room, own, big) => Math.max(0, Math.min(room - big, start + own / 2 - big / 2));
    return { width, height: tall, left: inside(b.left, W, b.width, width) - b.left, top: inside(b.top, height, b.height, tall) - b.top };
  };

  // Goes by the small photos underneath, so sliding across an open photo moves on to its neighbour
  const onPointerMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const g = grid.current.getBoundingClientRect();
    const x = e.clientX - g.left, y = e.clientY - g.top;
    const over = boxes.findIndex((b) => x >= b.left && x <= b.left + b.width && y >= b.top && y <= b.top + b.height);
    if (over >= 0) setAt(over);
  };

  return (
    <ul
      ref={grid} className={at < 0 ? 'photos' : 'photos opened'} style={H ? undefined : { height }}
      onPointerMove={onPointerMove} onPointerLeave={(e) => e.pointerType === 'mouse' && setAt(-1)}
    >
      {items.map((m, i) => (
        <li
          key={m.title} tabIndex={0} className={i === at ? 'open' : undefined} style={boxes[i]}
          onPointerUp={(e) => { if (e.pointerType !== 'mouse') tap.current = i; }}
          onClick={() => { if (tap.current === i) setAt(at === i ? -1 : i); tap.current = -1; }}
          onFocus={(e) => e.target.matches(':focus-visible') && setAt(i)}
          onBlur={() => setAt(-1)}
        >
          <figure style={i === at ? large(i) : undefined}>
            {m.photo
              ? <img src={`photos/${m.photo}`} alt={m.title} onLoad={({ target: t }) => setRatios((r) => ({ ...r, [i]: t.naturalWidth / t.naturalHeight }))} />
              : <div className="no-photo" />}
            <figcaption><strong>{m.title}</strong>{m.note && <span>{m.note}</span>}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
