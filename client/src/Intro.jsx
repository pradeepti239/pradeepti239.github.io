import { useEffect, useState } from 'react';
import Ridges from './Ridges.jsx';

const RIDGES = ['#D5DFE8', '#B9C9D8', '#8AA3BA', '#5B7C99'];
const FIRST = 2400, TURN = 2000; // milliseconds: how long the first line stays, then each one after it

// Holds the portrait's place until photos/portrait.png is there
const Silhouette = () => (
  <svg viewBox="0 0 400 560" aria-hidden="true">
    <path d="M118 210C110 92 150 40 204 40s92 50 86 166c-2 50 12 84 26 120H92c18-36 28-72 26-116z" fill="#2B4560" />
    <path d="M166 250h72v70l-36 26-36-26z" fill="#F3C3AE" />
    <path d="M144 158c0-50 24-80 59-80s59 30 59 80c0 60-28 104-59 104s-59-44-59-104z" fill="#FBD6C6" />
    <path d="M144 158c4-44 26-66 66-64 30 2 48 24 52 60 6-56-18-86-58-86s-66 34-60 90z" fill="#2B4560" />
    <path d="M20 560c0-150 34-214 118-236l64 40 62-40c84 22 118 86 118 236z" fill="#0F5F96" />
    <path d="M138 324l64 40 62-40 14 20-76 74-78-74z" fill="#fff" />
  </svg>
);

/* The line under the name changes to show each side of her work, and the matching fact lights up.
   Pointing at a fact holds its line; clicking it goes to the card with the full story. */
export default function Intro({ data, showing, open }) {
  const { sides } = data;
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);
  const [turns, setTurns] = useState(0);

  useEffect(() => {
    // Stops after three rounds, so it doesn't keep moving while someone reads
    if (!showing || held || turns >= sides.length * 3 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => { setAt((at + 1) % sides.length); setTurns(turns + 1); }, turns ? TURN : FIRST);
    return () => clearTimeout(t);
  }, [showing, held, turns, at]);

  const hold = (i) => ({
    onPointerEnter: (e) => { if (e.pointerType === 'mouse') { setHeld(true); setAt(i); } }, onPointerLeave: () => setHeld(false),
    onFocus: () => { setHeld(true); setAt(i); }, onBlur: () => setHeld(false)
  });

  return (
    <>
      <div className={data.portrait ? 'sun behind' : 'sun'} />
      <Ridges colors={RIDGES}>
        {data.portrait && (
          <div className="portrait">
            {data.portrait === 'missing' ? <Silhouette /> : <img src={`photos/${data.portrait}`} alt={data.name} />}
          </div>
        )}
      </Ridges>
      <div className="title">
        <h1>{data.name}</h1>
        <p className="says" aria-label={sides.map((s) => s.line).join('. ')}>
          {sides.map((s, i) => <span key={s.line} aria-hidden="true" className={i === at ? 'on' : i === (at + sides.length - 1) % sides.length ? 'gone' : undefined}>{s.line}</span>)}
        </p>
        <p>{data.summary}</p>
        <div className="reach">
          <a className="mail" href={`mailto:${data.email}`}>{data.email}</a>
          {data.links.map((l) => <a key={l.url} href={l.url}>{l.label}</a>)}
        </div>
      </div>
      <div className="facts">
        {sides.map((s, i) => (
          <button key={s.fact} className={`fact f${i}${i === at ? ' on' : ''}`} onClick={() => open(s.card)} {...hold(i)}>
            <strong>{s.fact}</strong><span>{s.note}</span>
          </button>
        ))}
      </div>
    </>
  );
}
