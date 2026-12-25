import { useEffect, useRef, useState } from 'react';
import { beat, ease, random } from './signal.js';

/* Four hospitals' heartbeat signals merge into one average.
   The merge point sweeps across as the card arrives, and the slider adds noise. */
const N = 420, AMP = [0.8, 1.15, 0.95, 1.1], T = [0.25, 0.16, 0.32, 0.2];
const COLORS = ['#FFB224', '#A8CFF7', '#6BAEF0', '#5C8FC7'];
const rnd = random(7);
const gauss = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());
const NOISE = AMP.map(() => Array.from({ length: N + 1 }, gauss));

export default function Federation({ caption, label }) {
  const svg = useRef(null), merge = useRef(0.52), draw = useRef(() => {});
  const [noise, setNoise] = useState(8);

  draw.current = () => {
    const el = svg.current, W = el.clientWidth, H = el.clientHeight;
    const at = merge.current, d = ['', '', '', '', ''], mid = H * 0.56;
    for (let k = 0; k <= N; k++) {
      const f = k / N, x = f * W, m = ease((f - at + 0.2) / 0.2);
      let sum = 0;
      for (let i = 0; i < 4; i++) {
        const v = beat((x / 105) % 1, T[i]) * AMP[i] + NOISE[i][k] * (noise / 100) * 0.42;
        sum += v;
        const y = H * (0.2 + i * 0.235) * (1 - m) + mid * m - v * H * 0.16;
        if (f <= at) d[i] += `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      if (f >= at - 0.004) {
        const a = H * (0.16 + 0.26 * ease((f - at) / 0.08));
        d[4] += `${d[4] ? 'L' : 'M'}${x.toFixed(1)} ${(mid - (sum / 4) * a).toFixed(1)}`;
      }
    }
    el.setAttribute('viewBox', `0 0 ${W} ${H}`);
    [...el.children].forEach((p, i) => p.setAttribute('d', d[i]));
  };
  useEffect(() => { draw.current(); }, [noise]);
  useEffect(() => {
    const card = svg.current.closest('.card');
    const onArrive = (e) => { merge.current = 1 - 0.48 * ease(e.detail); draw.current(); };
    const watcher = new ResizeObserver(() => draw.current());
    card.addEventListener('arrive', onArrive);
    watcher.observe(svg.current);
    return () => { card.removeEventListener('arrive', onArrive); watcher.disconnect(); };
  }, []);

  return (
    <div className="federation">
      <svg ref={svg} role="img" aria-label="Four heartbeat traces merge into one averaged trace">
        {[...COLORS, '#12305E'].map((c, i) => <path key={i} stroke={c} strokeWidth={i < 4 ? 1.75 : 3.5} />)}
      </svg>
      <p>{caption}</p>
      <label>{label}
        <input type="range" min="0" max="100" value={noise} onChange={(e) => setNoise(+e.target.value)} />
      </label>
    </div>
  );
}
