import { ridge } from './signal.js';

const LAYERS = [
  { d: ridge({ seed: 11, base: 285, rough: 250 }) },
  { d: ridge({ seed: 29, base: 385, rough: 200 }) },
  { d: ridge({ seed: 53, base: 465, rough: 150 }) },
  { d: ridge({ seed: 71, base: 550, rough: 90 }) }
];

/* Layered ridgelines. Children stand behind the nearest ridge and in front of the others. */
export default function Ridges({ colors, children }) {
  const layer = (l, i) => (
    <svg key={i} className={`ridge r${i}`} viewBox="0 0 2400 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d={l.d} fill={colors[i]} />
      <rect y="598" width="2400" height="600" fill={colors[i]} />
    </svg>
  );
  return <>{LAYERS.slice(0, 3).map(layer)}{children}{layer(LAYERS[3], 3)}</>;
}
