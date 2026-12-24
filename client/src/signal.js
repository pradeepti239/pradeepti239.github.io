// Shared maths for the mountains and the heartbeat picture. The random numbers are seeded, so every visit looks the same.
export function random(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const bump = (p, c, w, h) => h * Math.exp(-(((p - c) / w) ** 2));
export const beat = (p, t = 0.22) =>
  bump(p, 0.2, 0.035, 0.13) - bump(p, 0.345, 0.013, 0.15) + bump(p, 0.375, 0.014, 1) - bump(p, 0.41, 0.014, 0.3) + bump(p, 0.62, 0.06, t);
export const ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

// A mountain ridge: jagged noise at several scales.
export function ridge({ seed, base, rough, width = 2400, height = 600 }) {
  const rnd = random(seed), octaves = [300, 130, 56, 22].map((step, i) => ({
    step, gain: rough / 2.1 ** i, points: Array.from({ length: Math.ceil(width / step) + 2 }, () => rnd() - 0.5)
  }));
  let d = `M0 ${height}`;
  for (let x = 0; x <= width; x += 6) {
    let y = 0;
    for (const o of octaves) { const k = Math.floor(x / o.step), f = x / o.step - k; y += o.gain * (o.points[k] * (1 - f) + o.points[k + 1] * f); }
    d += `L${x} ${(base - y).toFixed(1)}`;
  }
  return `${d}L${width} ${height}Z`;
}
