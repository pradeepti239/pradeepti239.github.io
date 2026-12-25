const month = (d) => { const [y, m] = d.split('-').map(Number); return y * 12 + m; };
const label = (d) => new Date(`${d}-15`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

/* Degrees and the time between them, each as wide as it was long. Dates in the data file are "YYYY-MM". */
export function Degrees({ items }) {
  return (
    <ol className="strip">
      {items.map((e) => (
        <li key={e.name} className={e.school ? undefined : 'between'} style={{ '--months': month(e.end) - month(e.start) + 1 }}>
          <strong>{e.name}</strong>
          {e.school && <span>{e.school}</span>}
          <div className="bar">{e.school && `${label(e.start)} to ${label(e.end)}`}</div>
        </li>
      ))}
    </ol>
  );
}

const people = [[145, 27, '#1467DB'], [200, 67, '#12305E'], [179, 132, '#1467DB'], [111, 132, '#12305E'], [90, 67, '#1467DB']];
const stalls = [[36, '#FFB224'], [116, '#D0E4FA'], [196, '#FFB224']];
const PICTURES = {
  presenting: ['#A8CFF7', <>
    <rect x="70" y="35" width="150" height="100" rx="8" fill="#1467DB" />
    <circle cx="145" cy="72" r="19" fill="#FFB224" />
    <path d="M108 135c0-26 16-38 37-38s37 12 37 38z" fill="#fff" />
    <rect x="70" y="118" width="96" height="17" fill="#FFB224" /><rect x="78" y="124" width="56" height="5" fill="#fff" />
  </>],
  designing: ['#D0E4FA', <>
    <path d="M55 125C75 35 145 25 165 85S225 140 240 50" fill="none" stroke="#1467DB" strokeWidth="6" />
    <path d="M95 40H200" stroke="#12305E" strokeWidth="2" />
    <rect x="48" y="118" width="14" height="14" fill="#12305E" /><rect x="233" y="43" width="14" height="14" fill="#12305E" />
    <circle cx="95" cy="40" r="7" fill="#FFB224" /><circle cx="200" cy="40" r="7" fill="#FFB224" />
  </>],
  inventing: ['#FFDB8F', <>
    <path d="M95 50a60 60 0 000 72M195 50a60 60 0 010 72M72 34a88 88 0 000 104M218 34a88 88 0 010 104" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    <circle cx="145" cy="86" r="32" fill="#12305E" /><circle cx="145" cy="86" r="12" fill="#FFB224" />
  </>],
  organizing: ['#6BAEF0', stalls.map(([x, c]) => (
    <g key={x} transform={`translate(${x} 0)`}>
      <rect y="78" width="58" height="55" fill="#fff" /><path d="M-6 78L4 48H54L64 78z" fill={c} /><rect x="14" y="98" width="30" height="6" fill="#A8CFF7" />
    </g>
  ))],
  leading: ['#1467DB', <>
    <path d="M145 92c-26-17-38-30-38-45 0-12 9-20 19-20 8 0 15 4 19 12 4-8 11-12 19-12 10 0 19 8 19 20 0 15-12 28-38 45z" fill="#FFB224" />
    {[65, 105, 145, 185, 225].map((x) => (
      <g key={x} fill={x === 145 ? '#fff' : '#A8CFF7'}><circle cx={x} cy="121" r="11" /><path d={`M${x - 17} 170c0-22 6-33 17-33s17 11 17 33z`} /></g>
    ))}
  </>],
  mentoring: ['#fff', <>
    <circle cx="145" cy="85" r="58" fill="none" stroke="#A8CFF7" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" />
    <circle cx="145" cy="85" r="24" fill="#FFB224" />
    {people.map(([x, y, c]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="13" fill={c} />)}
  </>]
};

/* With a mouse, the text shows over the picture when someone points at it. On touch screens it sits below the title. */
export function Talents({ items }) {
  return (
    <ul className="talents">
      {items.map((t) => {
        const [background, picture] = PICTURES[t.picture] || PICTURES.designing;
        return (
          <li key={t.talent} tabIndex="0">
            {t.photo
              ? <img src={`photos/${t.photo}`} alt="" />
              : <svg viewBox="0 0 290 170" preserveAspectRatio={t.picture === 'leading' ? 'xMidYMax meet' : 'xMidYMid meet'} style={{ background }} aria-hidden="true">{picture}</svg>}
            <div>
              <h3>{t.talent}</h3>
              <strong>{t.role}</strong>
              {t.dates && <p className="when">{t.dates}</p>}
              <p className="about">{t.text}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
