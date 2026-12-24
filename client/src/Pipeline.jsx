const ICONS = {
  store: <path d="M22 24a38 13 0 0076 0a38 13 0 00-76 0v54c0 7 17 13 38 13s38-6 38-13V24M22 51c0 7 17 13 38 13s38-6 38-13" />,
  process: <path d="M14 16H106L72 56V92L48 80V56Z" />,
  learn: <>
    <path d="M22 28L60 52M22 80L60 52M60 52L98 28M60 52L98 80M22 28V80M98 28V80" />
    <path d="M22 28h.1M22 80h.1M60 52h.1M98 28h.1M98 80h.1" strokeWidth="21" />
  </>,
  show: <path d="M27 92V56M55 92V36M83 92V16" strokeWidth="18" strokeLinecap="butt" />
};

/* Skills laid out along the path data takes. `icon` in the data file picks the picture. */
export default function Pipeline({ steps, foundation }) {
  return (
    <>
      <ol className="pipeline">
        {steps.map((s) => (
          <li key={s.name}>
            <div className={`tile ${s.icon}`}><svg viewBox="0 0 120 106" aria-hidden="true">{ICONS[s.icon]}</svg></div>
            <div className="step">
              <h3>{s.name}</h3>
              <p>{s.text}</p>
            </div>
            <ul>{s.tools.map((t) => <li key={t}>{t}</li>)}</ul>
          </li>
        ))}
      </ol>
      <div className="foundation">
        {foundation.map((f) => <p key={f.name}><strong>{f.name}</strong> <span>{f.tools.join(', ')}</span></p>)}
      </div>
    </>
  );
}
