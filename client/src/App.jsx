import Nav from './Nav.jsx';
import { useEffect, useState } from 'react';
import Intro from './Intro.jsx';
import Art from './Art.jsx';
import { Degrees, Talents } from './Education.jsx';
import Federation from './Federation.jsx';
import Pipeline from './Pipeline.jsx';
import Moments from './Moments.jsx';
import Shapes, { usePointer } from './Shapes.jsx';
import { useDeck } from './deck.js';

const SECTIONS = [
  { id: 'home', title: 'Introduction' },
  { id: 'experience', title: 'Experience' },
  { id: 'projects', title: 'Projects' },
  { id: 'teaching', title: 'Teaching' },
  { id: 'education', title: 'Education and beyond' },
  { id: 'skills', title: 'Skills' },
  { id: 'moments', title: 'Moments' }
];

const Roles = ({ items }) => (
  <ul className="roles">
    {items.map((r) => (
      <li key={r.role}>
        <h3>{r.role}</h3>
        <p className="when">{r.dates}</p>
        <p className="place">{r.place}</p>
        <p className="what">{r.text}</p>
      </li>
    ))}
  </ul>
);

export default function App({ data }) {
  const { teaching } = data;
  const moments = data.moments.length > 2 ? data.moments : []; // fewer than three photos can't fill the card
  // Moments stays off the page until there are photos for it
  const sections = SECTIONS.filter((s) => s.id !== 'moments' || moments.length > 0);
  const { deck, active, leaving, go } = useDeck(sections.map((s) => s.id));

  usePointer(deck);

  // The sunrise plays once, when the site opens on the intro
  const [opening, setOpening] = useState(active === 0);
  useEffect(() => { const t = setTimeout(() => setOpening(false), 3000); return () => clearTimeout(t); }, []);

  const card = (id, children) => {
    const i = sections.findIndex((s) => s.id === id);
    return (
      <section
        key={id} id={id} inert={i !== active} aria-label={sections[i].title}
        className={`card ${id}${i === active ? ' active' : ''}${i === leaving ? ' leaving' : ''}`}
      >
        <Shapes card={id} />
        {children}
        {i === sections.length - 1 && (
          <button className="restart" onClick={() => go(0)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11.500 5.500L5 12l6.500 6.500" /></svg>
            Go to introduction
          </button>
        )}
      </section>
    );
  };
  return (
    <>
      <main ref={deck} className={`deck${opening ? ' opening' : ''}${leaving < 0 ? '' : active > leaving ? ' next' : ' previous'}`}>
        {card('home', <Intro data={data} showing={active === 0} open={(id) => go(sections.findIndex((s) => s.id === id))} />)}

        {card('experience', <>
          <div className="lead">
            <h2>Experience</h2>
            <Federation {...data.illustration} />
          </div>
          <Roles items={data.experience} />
        </>)}

        {card('projects', <>
          <h2>Projects</h2>
          <div className="plist">
            {data.projects.map((p) => (
              <article key={p.title}>
                <Art kind={p.art} />
                <h3>{p.title}</h3>
                <ul className="points">{p.points.map((t) => <li key={t}>{t}</li>)}</ul>
                <p className="tools">{p.tools.split(', ').map((t) => <span key={t}>{t}</span>)}</p>
                {p.url && <p><a href={p.url}>View the code</a></p>}
              </article>
            ))}
          </div>
        </>)}

        {card('teaching', <>
          <div className="lead">
            <h2>{teaching.title}</h2>
            <p className="big">{teaching.intro}</p>
          </div>
          <Roles items={teaching.roles} />
        </>)}

        {card('education', <>
          <h2>Education and beyond</h2>
          <Degrees items={data.education} />
          <Talents items={data.talents} />
        </>)}

        {card('skills', <>
          <h2>{data.skills.title}</h2>
          <Pipeline {...data.skills} />
        </>)}

        {moments.length > 0 && card('moments', <>
            <h2>Moments</h2>
            <Moments items={moments} />
        </>)}
      </main>
      <Nav sections={sections} active={active} go={go} />
    </>
  );
}
