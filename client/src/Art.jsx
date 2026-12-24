import { beat } from './signal.js';

/* Project pictures. Layers fill the frame; fit="meet" shows everything, and fit="left" also lines it up with the text. */
const Layer = ({ fit = 'slice', box = '0 64 440 232', children }) => (
  <svg className={fit === 'left' ? 'chart' : undefined} viewBox={box} preserveAspectRatio={fit === 'slice' ? 'xMidYMid slice' : fit === 'meet' ? 'xMidYMid meet' : 'xMinYMid meet'} aria-hidden="true">{children}</svg>
);

// A real breadth-first search on a small map
const COLS = 15, ROWS = 13, CELL = 34, START = '3,6', GOAL = '11,6';
const walls = new Set('5,3 5,4 5,5 5,6 5,7 9,8 9,7 9,6 9,5 9,4 7,6 7,7 3,3 12,8 11,3 6,10 2,9'.split(' '));
const cameFrom = { [START]: null }, queue = [START];
while (queue.length) {
  const cell = queue.shift();
  if (cell === GOAL) break;
  const [x, y] = cell.split(',').map(Number);
  for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
    const nx = x + dx, ny = y + dy, next = `${nx},${ny}`;
    if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS || walls.has(next) || next in cameFrom) continue;
    cameFrom[next] = cell; queue.push(next);
  }
}
const route = [];
for (let c = GOAL; c; c = cameFrom[c]) route.push(c);
const centre = (c) => { const [x, y] = c.split(',').map(Number); return [x * CELL - 38 + 16, y * CELL - 56 + 16]; };

const Grid = () => (
  <>
    <Layer>
      {Array.from({ length: COLS * ROWS }, (_, i) => {
        const c = `${i % COLS},${Math.floor(i / COLS)}`, [x, y] = centre(c);
        return <rect key={c} x={x - 16} y={y - 16} width="32" height="32" fill={walls.has(c) ? '#12263A' : c in cameFrom ? '#B9C9D8' : '#fff'} />;
      })}
      <polyline points={route.map((c) => centre(c).join()).join(' ')} fill="none" stroke="#DB9A2F" strokeWidth="8" strokeLinejoin="round" strokeLinecap="round" />
      {[START, GOAL].map((c) => <circle key={c} cx={centre(c)[0]} cy={centre(c)[1]} r="14" fill="#DB9A2F" />)}
    </Layer>
  </>
);
const NODES = [[90, 215], [205, 95], [345, 190], [200, 265]];
const Network = () => (
  <>
    <Layer>{NODES.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="118" fill="#8AA3BA" fillOpacity=".3" />)}</Layer>
    <Layer>
      <path d="M90 215L205 95L345 190" fill="none" stroke="#12263A" strokeWidth="6" />
      <path d="M90 215L200 265L345 190" fill="none" stroke="#12263A" strokeWidth="4" strokeDasharray="2 12" strokeLinecap="round" />
      {NODES.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === 3 ? 12 : 18} fill={i === 3 ? '#0F5F96' : '#DB9A2F'} />)}
    </Layer>
  </>
);
const Table = ({ x, y, h, rows }) => (
  <g>
    <rect x={x} y={y} width="135" height={h} fill="#fff" /><rect x={x} y={y} width="135" height="28" fill="#12263A" />
    {rows.map((w, i) => <rect key={i} x={x + 16} y={y + 46 + i * 24} width={w} height="6" fill="#0F5F96" />)}
  </g>
);
const Tables = () => (
  <>
    <Layer><circle cx="330" cy="80" r="150" fill="#D5DFE8" /><circle cx="60" cy="330" r="120" fill="#D5DFE8" /></Layer>
    <Layer fit="meet">
      <path d="M175 130H220V95H265M175 175H220V240H265" fill="none" stroke="#12263A" strokeWidth="5" />
      <Table x={45} y={85} h={150} rows={[90, 64, 98, 52]} /><Table x={265} y={50} h={100} rows={[78, 56]} /><Table x={265} y={188} h={100} rows={[88, 50]} />
    </Layer>
  </>
);
// A heartbeat trace with one irregular beat picked out, which is what the ECG classifier looks for
const heartbeat = Array.from({ length: 295 }, (_, i) => {
  const x = i * 1.5, early = x > 200 && x < 300;
  const y = early ? 30 * beat((x - 200) / 100) - 58 * Math.exp(-(((x - 252) / 13) ** 2)) + 35 * Math.exp(-(((x - 280) / 12) ** 2)) : 72 * beat((x % 100) / 100);
  return `${x},${(185 - (early ? -y : y)).toFixed(1)}`;
}).join(' ');
const Signal = () => (
  <>
    <Layer><rect x="205" y="0" width="95" height="330" fill="#DB9A2F" fillOpacity=".45" /></Layer>
    <Layer><polyline points={heartbeat} fill="none" stroke="#12263A" strokeWidth="5" strokeLinejoin="round" /></Layer>
  </>
);
/* Two charts of real results from the projects */

// Average PM2.5 AQI, 2018 to 2022, in the five counties with the highest asthma rates. The first two are in the Central Valley.
const COUNTIES = [['Madera', 51], ['Fresno', 49], ['Butte', 41], ['Shasta', 29], ['Lake', 27]];
const AirQuality = () => (
  <Layer fit="left" box="0 0 280 150">
    {COUNTIES.map(([name, aqi], i) => (
      <g key={name} transform={`translate(0 ${i * 24})`}>
        <text className="name" y="16">{name}</text>
        <rect x="62" y="3" width={aqi * 3.6} height="17" fill={i < 2 ? '#0F5F96' : '#B9C9D8'} />
        <text x={68 + aqi * 3.6} y="16">{aqi}</text>
      </g>
    ))}
    <text y="143">Average PM2.5 air quality index</text>
  </Layer>
);

// Packets received each second around a route break at 90 seconds, out of 20 sent
const FROM = 84, FOUND = [20, 20, 20, 20, 20, 20, 20, 1, 15, 20, 20, 20, 20, 20, 20, 20, 20], LOST = [20, 20, 20, 20, 20, 20, 20, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const at = (second, packets) => `${24 + (second - FROM) * 15.8},${112 - packets * 4.9}`;
const line = (packets) => packets.map((p, i) => at(FROM + i, p)).join(' ');
const Delivery = () => (
  <Layer fit="left" box="0 0 280 150">
    <path d="M24 14H277M24 112H277" stroke="#D5DFE8" />
    <text y="18">20</text><text x="8" y="116">0</text>
    <polyline points={line(LOST)} fill="none" stroke="#8AA3BA" strokeWidth="3" strokeLinejoin="round" />
    <polyline points={line(FOUND)} fill="none" stroke="#0F5F96" strokeWidth="3" strokeLinejoin="round" />
    <text className="name" x="176" y="34">Another path</text><text x="176" y="103">No other path</text>
    <text x="0" y="143">Packets received per second</text>
  </Layer>
);
const ART = { signal: ['#fff', Signal], grid: ['#fff', Grid], airquality: ['#fff', AirQuality], delivery: ['#fff', Delivery], network: ['#EEF3F7', Network], tables: ['#D5DFE8', Tables] };

export default function Art({ kind }) {
  const [background, Picture] = ART[kind] || ART.network;
  return <div className="art" style={{ background }}><Picture /></div>;
}
