import { useEffect } from 'react';

/* Loose shapes behind a card's content. `d` is depth: a bigger number moves further,
   when the pointer moves. Negative numbers move the other way. */
const SETS = {
  home: [
    { is: 'ring', d: 26, right: '3.5%', top: '7%', w: 33 }, { is: 'dots', d: -34, right: '5%', top: '20%', w: 9 },
    { is: 'half', d: 48, right: '40%', top: '34%', w: 7, turn: -20 }, { is: 'disc', d: 66, right: '6%', top: '11%', w: 2.6 }, { is: 'pill', d: -52, right: '37%', top: '15%', w: 6, turn: 35 }
  ],
  experience: [{ is: 'disc', d: 20, left: '-7%', top: '62%', w: 24 }, { is: 'dots', d: -40, right: '2%', top: '87%', w: 9 }, { is: 'half', d: 60, left: '31%', top: '5%', w: 5, turn: 25 }],
  projects: [{ is: 'disc', d: 24, right: '-6%', top: '-24%', w: 24 }, { is: 'pill', d: -50, right: '24%', top: '9%', w: 8, turn: -30 }, { is: 'dots', d: 40, right: '2%', top: '86%', w: 9 }],
  teaching: [{ is: 'half', d: 34, left: '-4%', top: '-6%', w: 20, turn: 150 }, { is: 'ring', d: -30, left: '19%', top: '80%', w: 15 }, { is: 'disc', d: 40, left: '9%', top: '88%', w: 3.5 }],
  education: [{ is: 'disc', d: 22, right: '-5%', top: '-18%', w: 22 }, { is: 'dots', d: -42, right: '19%', top: '4%', w: 8 }, { is: 'pill', d: 56, left: '40%', top: '7%', w: 6, turn: 30 }],
  skills: [{ is: 'ring', d: 28, right: '-4%', top: '-16%', w: 24 }, { is: 'half', d: -46, right: '17%', top: '8%', w: 6, turn: -25 }, { is: 'disc', d: 40, left: '-6%', top: '76%', w: 16 }],
  moments: [{ is: 'disc', d: 24, right: '-5%', top: '-20%', w: 22 }, { is: 'pill', d: -54, left: '28%', top: '6%', w: 7, turn: -28 }, { is: 'dots', d: 40, right: '20%', top: '3%', w: 7 }]
};

export default function Shapes({ card }) {
  return (
    <div className="shapes" aria-hidden="true">
      {SETS[card].map(({ is, d, w, turn = 0, ...place }, i) => (
        <i key={i} className={`shape ${is}`} style={{ ...place, '--d': d, '--w': `${w}rem`, rotate: `${turn}deg` }} />
      ))}
    </div>
  );
}

/* Shares the pointer's position, from -1 to 1 across the window, with the CSS that moves the shapes. */
export function usePointer(ref) {
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
    let frame = 0;
    const onMove = (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        ref.current.style.setProperty('--mx', ((e.clientX / innerWidth) * 2 - 1).toFixed(3));
        ref.current.style.setProperty('--my', ((e.clientY / innerHeight) * 2 - 1).toFixed(3));
      });
    };
    addEventListener('pointermove', onMove);
    return () => { cancelAnimationFrame(frame); removeEventListener('pointermove', onMove); };
  }, []);
}
