const ICONS = {
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  projects: 'M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5',
  experience: 'M3 8h18v12H3zM9 8V4h6v4M3 13h18',
  teaching: 'M2 4h20M4 4v12h16V4M12 16v2M8 21l4-3 4 3M8 9h8M8 12h5',
  skills: 'M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16',
  education: 'M2 9l10-5 10 5-10 5zM6 11.5V17c3 2.6 9 2.6 12 0v-5.5M22 9v6',
  moments: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M16 9h.01'
};

const Arrow = ({ d }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

export default function Nav({ sections, active, go }) {
  return (
    <nav className="menu" aria-label="Sections">
      <button className="step-to" aria-label="Previous section" disabled={active === 0} onClick={() => go(active - 1)}><Arrow d="M15 5l-7 7 7 7" /></button>
      {sections.map((s, i) => (
        <a
          key={s.id} href={`#${s.id}`} aria-label={s.title} aria-current={i === active ? 'true' : undefined}
          onClick={(e) => { e.preventDefault(); go(i); }}
        >
          <Arrow d={ICONS[s.id]} />
          <span className="tip" aria-hidden="true">{s.title}</span>
        </a>
      ))}
      <button className="step-to" aria-label="Next section" disabled={active === sections.length - 1} onClick={() => go(active + 1)}><Arrow d="M9 5l7 7-7 7" /></button>
    </nav>
  );
}
