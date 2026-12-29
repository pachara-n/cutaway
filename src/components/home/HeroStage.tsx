import { useEffect, useRef, useState } from 'react';
import { Stage } from '@/stage/Stage';
import { HERO_BEATS, heroStory } from './heroStory';

const BEAT_MS = 4200;

/** Plays by itself while visible. Stops for good once the visitor takes over. */
export default function HeroStage() {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const taken = useRef(false);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(([e]) => setAuto(!taken.current && e!.isIntersecting), { threshold: 0.35 });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => setI((n) => (n + 1) % HERO_BEATS.length), BEAT_MS);
    return () => clearTimeout(t);
  }, [auto, i]);
  const take = () => { taken.current = true; setAuto(false); };
  const beat = HERO_BEATS[i]!;

  return (
    <div ref={root} className="hs" data-auto={auto || undefined}>
      <div className="hs-stage">
        <Stage story={heroStory} step={beat.step} selected={picked} onPick={(id) => { take(); setPicked((p) => (p === id ? null : id)); }} label={beat.captionTh} />
        {picked && <div className="rd-what" key={picked}><span>{heroStory.cast[picked]!.what}</span></div>}
      </div>
      <ol className="hs-beats">
        {HERO_BEATS.map((b, n) => (
          <li key={b.step} data-state={n === i ? 'now' : n < i ? 'done' : undefined}>
            <button type="button" onClick={() => { take(); setPicked(null); setI(n); }} aria-label={b.captionTh} aria-current={n === i || undefined}><i /></button>
          </li>
        ))}
      </ol>
      <p className="hs-cap" key={i}><span>{beat.captionTh}</span><a href={`/learn/${beat.lesson}`}>อ่านเรื่องนี้</a></p>
    </div>
  );
}
