import Phrases from '../components/text/Phrases';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Stage } from '@/stage/Stage';
import { resolveFrame } from '@/stage/geometry';
import type { Story } from '@/stage/types';
import { Hud, Icon } from '@/lesson/LessonReader';
import { setPracticeDone } from '@/stores/reading';
import type { FixSet, PracticeSet, QuizSet, SpotSet, StepLink, TraceSet } from './types';

export interface RunnerProps {
  set: PracticeSet;
  crumb: string;
  /** Lesson titles by slug, for the links back */
  titles: Record<string, string>;
  /** Pictures for quiz answers, one per question */
  pictures?: Array<{ story: Story; step: string } | null>;
  next?: { href: string; title: string };
}

/** Same order on the server and in the browser, different after each retry */
function order(n: number, seed: string): number[] {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const out = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 13), 1597334677);
    const j = Math.abs(h) % (i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

function LessonLink({ link, titles }: { link: StepLink; titles: Record<string, string> }) {
  return <a className="pr-link" href={`/learn/${link.lesson}#${link.step}`}>อ่านขั้นนี้ในบท {titles[link.lesson] ?? 'เรียน'}</a>;
}

type Mood = 'good' | 'warn' | 'bad';
function Feedback({ mood, title, children }: { mood: Mood; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  // On a phone the reply lands below the edge of the screen: bring it, and the button under it, into view
  useEffect(() => {
    const el = ref.current;
    if (el && el.getBoundingClientRect().bottom > innerHeight - 80) el.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, []);
  return (
    <div className="pr-fb" ref={ref} data-mood={mood} role="status">
      <strong>{title}</strong>
      {children}
    </div>
  );
}

function Choice({ n, text, state, onClick, disabled }: { n: number; text: string; state?: Mood | 'dim'; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" className="pr-choice" data-state={state} onClick={onClick} disabled={disabled} style={{ '--i': n } as CSSProperties}>
      <kbd>{n}</kbd>
      <span>{text}</span>
      {state && state !== 'dim' && (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={state === 'good' ? 'M5 13l4 4L19 7' : state === 'warn' ? 'M5 12h14' : 'M6 6l12 12M18 6L6 18'} />
        </svg>
      )}
    </button>
  );
}

function useDigits(count: number, pick: (i: number) => void, advance?: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA)$/.test(e.target.tagName))) return;
      const n = Number(e.key);
      if (n >= 1 && n <= count) pick(n - 1);
      else if (e.key === 'ArrowRight' && advance) advance();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
}

function Scene({ story, step, children, onPick, ...rest }: { story: Story; step: string; children?: ReactNode } & Partial<Parameters<typeof Stage>[0]>) {
  const [full, setFull] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [near, setNear] = useState<string | null>(null);
  // Where a tap is not an answer, a narrow picture uses it to move in
  const [narrow, setNarrow] = useState(false);
  useEffect(() => setNarrow(matchMedia('(max-width: 600px)').matches), []);
  useEffect(() => setNear(null), [step, zoom]);
  const panRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!full) { setZoom(false); return; }
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setFull(false); };
    window.addEventListener('keydown', onKey);
    return () => { root.style.overflow = ''; window.removeEventListener('keydown', onKey); };
  }, [full]);
  useEffect(() => {
    const pan = panRef.current;
    if (pan && zoom) pan.scrollTo({ left: (pan.scrollWidth - pan.clientWidth) / 2, top: (pan.scrollHeight - pan.clientHeight) / 2 });
  }, [zoom]);
  // The reply to a tap is written beside the picture, so step out of the enlarged view to show it
  const look = narrow && !zoom ? (id: string) => setNear((n) => (n === id ? null : id)) : undefined;
  const pick = !onPick ? look : ((...a: Parameters<NonNullable<typeof onPick>>) => { setFull(false); onPick(...a); });
  return (
    <div className="rd-stage" data-full={full || undefined}>
      <div className="rd-pan" ref={panRef} data-zoom={zoom || undefined} onClick={(e) => { if (near && !(e.target as Element).closest('.st-actor')) setNear(null); }}>
        <Stage story={story} step={step} {...rest} {...(near && { selected: near, near: { id: near, foot: 20 } })} onPick={pick} />
      </div>
      <div className="rd-tools">
        {full && <button type="button" className="rd-zoom" onClick={() => setZoom((v) => !v)} aria-pressed={zoom} aria-label={zoom ? 'ดูทั้งภาพ' : 'ซูมเข้า'}><Icon d={zoom ? 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M20 20l-4-4M8 11h6' : 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M20 20l-4-4M8 11h6M11 8v6'} size={16} /></button>}
        <button type="button" onClick={() => setFull((v) => !v)} aria-pressed={full} aria-label={full ? 'ย่อภาพ' : 'ขยายภาพ'}><Icon d={full ? 'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5' : 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5'} size={15} /></button>
      </div>
      <Hud items={resolveFrame(story, step).hud} />
      {children}
    </div>
  );
}

interface PartProps<T> { set: T; titles: RunnerProps['titles']; attempt: number; done: () => void; finish: ReactNode; frame: (stage: ReactNode, side: ReactNode) => ReactNode }

function Fix({ set, titles, attempt, done, finish, frame }: PartProps<FixSet>) {
  const [sel, setSel] = useState<number | null>(null);
  const [tried, setTried] = useState<number[]>([]);
  const idx = useMemo(() => order(set.options.length, set.id + attempt), [set, attempt]);
  const pick = useCallback((i: number) => {
    const real = idx[i]!;
    setSel(real);
    setTried((t) => (t.includes(real) ? t : [...t, real]));
    if (set.options[real]!.result === 'solved') done();
  }, [idx, set, done]);
  useDigits(idx.length, pick);
  const opt = sel === null ? null : set.options[sel]!;
  const mood = { solved: 'good', partial: 'warn', worse: 'bad' } as const;
  const solved = tried.some((t) => set.options[t]!.result === 'solved');
  return frame(
    <Scene story={set.story} step={opt?.step ?? set.start} label={set.titleTh}>
      {opt && <button type="button" className="pr-before" onClick={() => setSel(null)}>ดูภาพก่อนแก้</button>}
    </Scene>,
    <>
      <p className="rd-p">{set.promptTh}</p>
      <div className="pr-choices">
        {idx.map((real, i) => (
          <Choice key={real} n={i + 1} text={set.options[real]!.textTh} onClick={() => pick(i)} state={sel === real ? mood[set.options[real]!.result] : tried.includes(real) ? 'dim' : undefined} />
        ))}
      </div>
      {opt ? (
        <Feedback key={sel} mood={mood[opt.result]} title={opt.titleTh}>
          <p>{opt.whyTh}</p>
          <LessonLink link={opt.link} titles={titles} />
        </Feedback>
      ) : <p className="pr-note">กดเลือกแล้วดูผลในภาพ จะลองให้ครบทุกข้อก็ได้</p>}
      {solved && finish}
    </>
  );
}

function Spot({ set, titles, done, finish, frame }: PartProps<SpotSet>) {
  const [found, setFound] = useState<number[]>([]);
  const [miss, setMiss] = useState<{ key: string; n: number } | null>(null);
  const [hint, setHint] = useState(false);
  const last = found.at(-1);
  const target = last === undefined ? null : set.targets[last]!;
  const all = found.length === set.targets.length;
  const onPick = (id: string, part?: string) => {
    if (all) return;
    const key = part === undefined ? id : `${id}.${part}`;
    const hit = set.targets.findIndex((t) => t.pick === key || t.pick === id);
    if (hit >= 0) {
      setMiss(null);
      if (!found.includes(hit)) {
        setFound([...found, hit]);
        if (found.length + 1 === set.targets.length) done();
      }
    } else setMiss((m) => ({ key, n: (m?.n ?? 0) + 1 }));
  };
  const nearPart = miss && !miss.key.includes('.') && set.targets.some((t) => t.pick.startsWith(`${miss.key}.`));
  const missId = miss?.key.split('.')[0];
  return frame(
    <Scene
      story={set.story}
      step={(all && target?.step) || set.start}
      onPick={onPick}
      pickParts={!all}
      marks={{ ...(missId && !nearPart ? { [missId]: 'bad' as const } : {}), ...Object.fromEntries(found.map((f) => [set.targets[f]!.pick.split('.')[0]!, 'good' as const])) }}
      label={set.titleTh}
    >
      {!found.length && !miss && <p className="rd-hint">แตะจุดที่คิดว่าผิดในภาพ</p>}
    </Scene>,
    <>
      <p className="rd-p">{set.promptTh}</p>
      <p className="pr-count">เจอแล้ว {found.length} จาก {set.targets.length} จุด</p>
      {miss ? (
        <Feedback key={miss.key + miss.n} mood="warn" title={nearPart ? 'ใกล้แล้ว' : 'ตรงนี้ยังไม่ใช่'}>
          <p>{nearPart ? 'ลองแตะให้ตรงบรรทัดหรือช่องที่สงสัย' : set.misses?.[miss.key] ?? set.misses?.[missId!] ?? 'ส่วนนี้ทำงานถูกแล้ว ลองดูจุดอื่น'}</p>
        </Feedback>
      ) : target ? (
        <Feedback key={last} mood="good" title={target.titleTh}>
          <p>{target.whyTh}</p>
          <LessonLink link={target.link} titles={titles} />
        </Feedback>
      ) : null}
      {!all && (hint ? <p className="pr-hint">{set.hintTh}</p> : <button type="button" className="pr-hintbtn" onClick={() => setHint(true)}>ขอคำใบ้</button>)}
      {all && finish}
    </>
  );
}

function Trace({ set, titles, attempt, done, finish, frame }: PartProps<TraceSet>) {
  const [round, setRound] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const r = set.rounds[round]!;
  const idx = useMemo(() => order(r.choices.length, `${set.id}${round}${attempt}`), [set, round, attempt, r]);
  const lastRound = round === set.rounds.length - 1;
  const pick = (i: number) => {
    if (sel !== null) return;
    setSel(idx[i]!);
    if (lastRound) done();
  };
  const next = () => { if (sel !== null && !lastRound) { setRound(round + 1); setSel(null); } };
  useDigits(idx.length, pick, next);
  return frame(
    <Scene story={set.story} step={sel === null ? r.step : r.after} label={set.titleTh} />,
    <>
      <ol className="pr-dots" aria-label={`รอบที่ ${round + 1} จาก ${set.rounds.length}`}>{set.rounds.map((_, i) => <li key={i} data-on={i <= round} />)}</ol>
      <div key={round} className="pr-q">
        <h2><Phrases text={r.askTh} /></h2>
        <div className="pr-choices">
          {idx.map((real, i) => (
            <Choice key={real} n={i + 1} text={r.choices[real]!} onClick={() => pick(i)} disabled={sel !== null}
              state={sel === null ? undefined : real === r.answer ? 'good' : real === sel ? 'bad' : 'dim'} />
          ))}
        </div>
      </div>
      {sel !== null && (
        <Feedback mood={sel === r.answer ? 'good' : 'warn'} title={sel === r.answer ? 'ใช่แล้ว' : `คำตอบคือ ${r.choices[r.answer]}`}>
          <p>{r.whyTh}</p>
          {lastRound && <LessonLink link={set.link} titles={titles} />}
        </Feedback>
      )}
      {sel !== null && !lastRound && <button type="button" className="dts-btn-pop pr-go" onClick={next}><span>ไปต่อ</span><Arrow /></button>}
      {sel !== null && lastRound && finish}
    </>
  );
}

function Quiz({ set, titles, attempt, done, finish, frame, pictures }: PartProps<QuizSet> & { pictures: RunnerProps['pictures'] }) {
  const [at, setAt] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const q = set.questions[at]!;
  const idx = useMemo(() => order(q.choices.length, `${set.id}${at}${attempt}`), [set, at, attempt, q]);
  const last = at === set.questions.length - 1;
  const pic = pictures?.[at];
  const pick = (i: number) => {
    if (sel !== null) return;
    setSel(idx[i]!);
    if (last) done();
  };
  const next = () => { if (sel !== null && !last) { setAt(at + 1); setSel(null); } };
  useDigits(idx.length, pick, next);
  return frame(
    sel !== null && pic ? <Scene key={at} story={pic.story} step={pic.step} label="ภาพจากบทเรียน" /> : (
      <div className="rd-stage pr-ask"><p key={at}><small>ข้อ {at + 1} จาก {set.questions.length}</small>{q.askTh}</p></div>
    ),
    <>
      <ol className="pr-dots" aria-label={`ข้อ ${at + 1} จาก ${set.questions.length}`}>{set.questions.map((_, i) => <li key={i} data-on={i <= at} />)}</ol>
      <div key={at} className="pr-q">
        <h2 data-quiet={sel === null || undefined}><Phrases text={q.askTh} /></h2>
        <div className="pr-choices">
          {idx.map((real, i) => (
            <Choice key={real} n={i + 1} text={q.choices[real]!} onClick={() => pick(i)} disabled={sel !== null}
              state={sel === null ? undefined : real === q.answer ? 'good' : real === sel ? 'bad' : 'dim'} />
          ))}
        </div>
      </div>
      {sel !== null && (
        <Feedback mood={sel === q.answer ? 'good' : 'warn'} title={sel === q.answer ? 'ใช่แล้ว' : 'ยังไม่ใช่'}>
          <p>{q.whyTh}</p>
          <LessonLink link={q.link} titles={titles} />
        </Feedback>
      )}
      {sel !== null && !last && <button type="button" className="dts-btn-pop pr-go" onClick={next}><span>ข้อต่อไป</span><Arrow /></button>}
      {sel !== null && last && finish}
    </>
  );
}

export const TYPE_LABEL: Record<PracticeSet['type'], string> = { fix: 'แก้ให้หาย', spot: 'หาจุดผิด', trace: 'ไล่ทีละขั้น', quiz: 'ถามตอบ' };

export default function PracticeRunner({ set, crumb, titles, pictures, next }: RunnerProps) {
  const [attempt, setAttempt] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const done = useCallback(() => setPracticeDone(set.id, new Date().toISOString().slice(0, 10)), [set.id]);
  const finish = (
    <div className="pr-end">
      <h3>จำไปใช้</h3>
      <p>{set.takeawayTh}</p>
      <div className="rd-nav">
        <button type="button" className="rd-back" onClick={() => setAttempt((a) => a + 1)} aria-label="ทำอีกครั้ง" title="ทำอีกครั้ง">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" /></svg>
        </button>
        <a className="dts-btn-pop rd-next" href={next?.href ?? '/practice'}><span className="truncate">{next ? `ชุดต่อไป: ${next.title}` : 'กลับไปเลือกชุดอื่น'}</span><Arrow /></a>
      </div>
    </div>
  );
  const frame = (stage: ReactNode, side: ReactNode) => (
    <div className="rd pr" data-type={set.type} data-practice-ready={ready || undefined}>
      <section className="rd-main">
        <header className="rd-head"><p><a href="/practice">Practice</a> · {crumb} · {TYPE_LABEL[set.type]}</p><h1>{set.titleTh}</h1></header>
        {stage}
      </section>
      <aside className="rd-side"><div className="rd-body dts-scroll">{side}</div></aside>
    </div>
  );
  const common = { titles, attempt, done, finish, frame };
  const key = attempt;
  if (set.type === 'fix') return <Fix key={key} set={set} {...common} />;
  if (set.type === 'spot') return <Spot key={key} set={set} {...common} />;
  if (set.type === 'trace') return <Trace key={key} set={set} {...common} />;
  return <Quiz key={key} set={set} pictures={pictures} {...common} />;
}
