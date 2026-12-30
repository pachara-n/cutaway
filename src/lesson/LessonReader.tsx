import Phrases from '../components/text/Phrases';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Stage } from '@/stage/Stage';
import { resolveFrame } from '@/stage/geometry';
import type { HudItem, Story } from '@/stage/types';
import { LABS } from '@/data/labs';
import { ROUTE } from '@/data/route';
import { LayerStack } from '@/components/LayerStack';
import { GlossaryText } from '@/components/text/GlossaryText';
import { $progress, isRead, setLessonStatus, toggleRead } from '@/stores/progress';
import { setLastStep } from '@/stores/reading';
import type { LessonData, LessonStep } from './schema';

export interface ReaderProps {
  slug: string;
  pillar: string;
  lesson: Pick<LessonData, 'titleTh' | 'summaryTh' | 'steps' | 'objectives' | 'sources' | 'estimatedMinutes' | 'level'>;
  story: Story;
  crumb: string;
  next?: { slug: string; title: string };
  practiceHref?: string;
  /** Set when this lesson is on the short starting route of the home page */
  route?: { at: number; next?: { slug: string; title: string } };
}

const KIND: Record<LessonStep['kind'], { label: string; tone: string }> = {
  problem: { label: 'ปัญหา', tone: 'red' },
  idea: { label: 'แนวคิด', tone: 'blue' },
  how: { label: 'วิธีทำงาน', tone: 'brand' },
  watch: { label: 'ระวังตรงนี้', tone: 'amber' },
  example: { label: 'ตัวอย่าง', tone: 'violet' },
  recap: { label: 'สรุป', tone: 'brand' },
};
const TIP = {
  key: { label: 'จำง่ายๆ', cls: 'rd-tip--key' },
  watch: { label: 'ระวัง', cls: 'rd-tip--watch' },
  good: { label: 'รู้ไว้ก็ดี', cls: 'rd-tip--good' },
} as const;

export const Icon = ({ d, size = 16 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export function Hud({ items }: { items: HudItem[] }) {
  if (!items.length) return null;
  return (
    <dl className="rd-hud">
      {items.map((h, i) => (
        <div key={h.label} data-tone={undefined} data-h={h.tone} style={{ '--i': i } as CSSProperties}>
          <dt>{h.label}</dt>
          <dd key={h.value}>{h.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function typing(t: EventTarget | null) {
  return t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
}

/** Seconds a step stays open when the lesson plays by itself: time to read the text, plus a look at the picture */
export function stayFor(s: LessonStep) {
  const text = [s.headingTh, s.bodyTh, s.tip?.textTh, ...(s.bullets ?? [])].join('');
  return Math.min(32, Math.max(8, Math.round(text.length / 16 + 3)));
}

export default function LessonReader({ slug, pillar, lesson, story, crumb, next, practiceHref, route }: ReaderProps) {
  const { steps } = lesson;
  const last = steps.length - 1;
  const [idx, setIdx] = useState(0);
  // 0 until the reader changes step: the first text comes with the page, so it must not wait for an entrance
  const [dir, setDir] = useState(0);
  const [paused, setPaused] = useState(false);
  const [replay, setReplay] = useState(0);
  const [auto, setAuto] = useState(false);
  const [full, setFull] = useState(false);
  const [zoom, setZoom] = useState(false);
  const panRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [pointed, setPointed] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLOListElement>(null);
  const arrived = useRef(false);
  const [read, setRead] = useState(false);
  useEffect(() => $progress.subscribe((p) => setRead(isRead(p, slug))), [slug]);

  const move = useCallback((n: number) => {
    const to = Math.max(0, Math.min(last, n));
    setIdx((cur) => {
      if (to !== cur) setDir(to > cur ? 1 : -1);
      return to;
    });
    setPicked(null);
    setPointed(null);
  }, [last]);
  // Any step the reader picks by hand hands the pace back to them
  const go = useCallback((n: number) => { setAuto(false); move(n); }, [move]);

  useEffect(() => {
    if (!auto || idx === last) { setAuto(false); return; }
    const t = setTimeout(() => move(idx + 1), stayFor(steps[idx]!) * 1000);
    const stop = () => { if (document.hidden) setAuto(false); };
    document.addEventListener('visibilitychange', stop);
    return () => { clearTimeout(t); document.removeEventListener('visibilitychange', stop); };
  }, [auto, idx, last, move, steps]);
  useEffect(() => { if (picked || paused) setAuto(false); }, [picked, paused]);

  // The address always points at the open step
  useEffect(() => {
    const read = () => {
      const n = Number(location.hash.slice(1));
      const byId = steps.findIndex((s) => s.id === location.hash.slice(1));
      if (byId >= 0) go(byId);
      else if (Number.isInteger(n) && n >= 1) go(n - 1);
    };
    read();
    setReady(true);
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, [go, steps]);

  useEffect(() => {
    if (!ready) return;
    const want = idx === 0 ? '' : `#${idx + 1}`;
    if (location.hash !== want) history.replaceState(history.state, '', location.pathname + location.search + want);
    setLastStep(slug, idx);
    // Opening or reloading the page on the last step must not tick a lesson the reader has unticked
    const moved = arrived.current;
    arrived.current = true;
    if (idx === last) { if (moved && !isRead($progress.get(), slug)) setLessonStatus(slug, 'mastered'); }
    else if (idx === 1 && ($progress.get().lessons[slug]?.status ?? 'not_started') === 'not_started') setLessonStatus(slug, 'learning');
    bodyRef.current?.scrollTo({ top: 0 });
    // Phones scroll the whole page: bring the new picture back into view
    const top = stageRef.current?.getBoundingClientRect().top ?? 0;
    if (moved && top < 66 && window.matchMedia('(max-width: 1023px)').matches) window.scrollBy({ top: top - 76 });
    const rail = railRef.current;
    const el = rail?.children[idx] as HTMLElement | undefined;
    if (rail && el) rail.scrollTo({ left: el.offsetLeft - rail.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' });
  }, [idx, ready, slug, last]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (typing(e.target) || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open], [data-search-modal][data-open="true"]')) return;
      const onButton = e.target instanceof Element && e.target.closest('button, a, summary, [role="button"]');
      if (e.key === 'ArrowRight') go(idx + 1);
      else if (e.key === 'ArrowLeft') go(idx - 1);
      else if (e.key === 'r' || e.key === 'R') setReplay((n) => n + 1);
      else if (e.key === 'f' || e.key === 'F') setFull((v) => !v);
      else if (e.key === 'Escape') { setFull(false); setPicked(null); }
      else if (e.key === ' ' && !onButton) { e.preventDefault(); setPaused((p) => !p); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, idx]);

  // The enlarged picture covers the page, so the page behind it must not scroll
  useEffect(() => {
    if (!full) { setZoom(false); return; }
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    return () => { root.style.overflow = ''; };
  }, [full]);
  useEffect(() => {
    const pan = panRef.current;
    if (pan && zoom) pan.scrollTo({ left: (pan.scrollWidth - pan.clientWidth) / 2, top: (pan.scrollHeight - pan.clientHeight) / 2 });
  }, [zoom]);

  const step = steps[idx]!;
  const frame = resolveFrame(story, step.id);
  const pickedActor = picked ? frame.actors[picked] : undefined;
  const nameOf = (id: string) => {
    const a = frame.actors[id]!;
    const title = 'title' in a ? a.title : undefined;
    // A caption under a table often reads as a result, so its title names it better
    return (a.kind === 'screen' ? a.label || title : title || a.label) || '';
  };
  const autoplay = idx < last && (
    <button type="button" className="rd-auto" aria-pressed={auto} onClick={() => { setPaused(false); setPicked(null); setAuto((v) => !v); }}>
      <Icon d={auto ? 'M8 5v14M16 5v14' : 'M7 4l13 8-13 8z'} size={12} />{auto ? 'หยุดเล่น' : 'เล่นต่อเอง'}
    </button>
  );
  // What the objects in the picture are. The first and last steps have lists of their own
  const legend = idx === 0 || idx === last ? [] : [...new Set([...frame.focus, ...frame.show])].filter((id) => frame.show.includes(id) && frame.actors[id]?.what && nameOf(id)).slice(0, 4);
  const nav = (
    <div className="rd-nav">
      <button type="button" className="rd-back" onClick={() => go(idx - 1)} disabled={idx === 0} aria-label="ย้อนกลับ">
        <Icon d="M15 18l-6-6 6-6" size={18} />
      </button>
      {idx < last ? (
        <button type="button" className="dts-btn-pop rd-next" data-next onClick={() => go(idx + 1)}>
          {auto && <i className="rd-fill" key={idx} style={{ animationDuration: `${stayFor(step)}s` }} />}
          <span className="truncate">{steps[idx + 1]!.shortTh}</span>
          <Icon d="M5 12h14M13 6l6 6-6 6" />
        </button>
      ) : next ? (
        <a className="dts-btn-pop rd-next" data-next href={`/learn/${next.slug}`}>
          <span className="rd-nextup"><small>บทถัดไป</small><span className="truncate">{next.title}</span></span>
          <Icon d="M5 12h14M13 6l6 6-6 6" />
        </a>
      ) : (
        <a className="dts-btn-pop rd-next" data-next href="/practice">
          <span>ไปทำโจทย์</span>
          <Icon d="M5 12h14M13 6l6 6-6 6" />
        </a>
      )}
    </div>
  );

  return (
    <div className="rd" data-reader-ready={ready || undefined} data-full={full || undefined}>
      <section className="rd-main">
        <header className="rd-head">
          <LayerStack pillar={pillar} size={44} />
          <p>{crumb}{lesson.level === 'next' && ' · ต่อยอด'}</p>
          <h1><Phrases text={lesson.titleTh} /></h1>
        </header>

        <div className="rd-stage" ref={stageRef}>
          <div className="rd-pan" ref={panRef} data-zoom={zoom || undefined} onClick={(e) => { if (picked && !(e.target as Element).closest('.st-actor')) setPicked(null); }}>
          <Stage
            story={story}
            step={step.id}
            paused={paused}
            replay={replay}
            selected={pointed ?? picked}
            near={picked && !zoom ? { id: picked, foot: !pickedActor?.what || (legend.includes(picked) && !full) ? 20 : 126 } : null}
            onPick={(id) => setPicked((p) => (p === id ? null : id))}
            label={`ภาพประกอบ: ${step.headingTh}`}
          />
          </div>
          <Hud items={frame.hud} />
          <div className="rd-tools">
            <button type="button" onClick={() => { setPaused(false); setReplay((n) => n + 1); }} title="เล่นภาพใหม่ (R)" aria-label="เล่นภาพใหม่"><Icon d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" size={15} /></button>
            <button type="button" onClick={() => setPaused((p) => !p)} aria-pressed={paused} title={paused ? 'เล่นต่อ (Space)' : 'หยุดภาพ (Space)'} aria-label={paused ? 'เล่นต่อ' : 'หยุดภาพ'}><Icon d={paused ? 'M7 4l13 8-13 8z' : 'M8 5v14M16 5v14'} size={15} /></button>
            {full && <button type="button" className="rd-zoom" onClick={() => setZoom((v) => !v)} aria-pressed={zoom} aria-label={zoom ? 'ดูทั้งภาพ' : 'ซูมเข้า'}><Icon d={zoom ? 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M20 20l-4-4M8 11h6' : 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M20 20l-4-4M8 11h6M11 8v6'} size={16} /></button>}
            <button type="button" onClick={() => setFull((v) => !v)} aria-pressed={full} title={full ? 'ย่อภาพ (F)' : 'ขยายภาพ (F)'} aria-label={full ? 'ย่อภาพ' : 'ขยายภาพ'}><Icon d={full ? 'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5' : 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5'} size={15} /></button>
          </div>
          {pickedActor?.what ? (
            <div className="rd-what" key={picked} role="status" data-listed={legend.includes(picked!) || undefined}>
              <strong>{nameOf(picked!)}</strong>
              <span>{pickedActor.what}</span>
              <button type="button" onClick={() => setPicked(null)} aria-label="ปิดคำอธิบาย"><Icon d="M6 6l12 12M18 6L6 18" size={14} /></button>
            </div>
          ) : zoom ? <p className="rd-hint" key="drag">ลากภาพเพื่อเลื่อนดู</p> : (
            idx === 0 && frame.show.some((id) => frame.actors[id]?.what) && <p className="rd-hint"><span className="near">แตะสิ่งที่อยากดูใกล้ๆ</span><span className="far">แตะในภาพดูได้ว่าแต่ละอย่างคืออะไร</span></p>
          )}
          {full && (
            <div className="rd-fullbar">
              <p>{step.headingTh}</p>
              {autoplay}
              {nav}
            </div>
          )}
        </div>

        <ol className="rd-rail" ref={railRef} aria-label="ขั้นในบทนี้">
          {steps.map((s, i) => (
            <li key={s.id} data-state={i === idx ? 'now' : i < idx ? 'done' : undefined}>
              <button type="button" onClick={() => go(i)} aria-current={i === idx ? 'step' : undefined} aria-label={`ขั้นที่ ${i + 1}: ${s.shortTh}`}>
                <i>{i + 1}</i>
                <span>{s.shortTh}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      <aside className="rd-side">
        <div className="rd-body dts-scroll" ref={bodyRef}>
          <article key={step.id} className="rd-step" data-enter={dir !== 0 || undefined} style={{ '--slide': `${dir * 22}px` } as CSSProperties} aria-live="polite">
            <p className="rd-meta">
              <span className="rd-kind" data-tone={KIND[step.kind].tone}>{KIND[step.kind].label}</span>
              {autoplay}
              <span>{idx + 1} / {steps.length}</span>
            </p>
            <h2><Phrases text={step.headingTh} /></h2>
            {step.bodyTh.split(/\n\s*\n/).map((p, i) => <p key={i} className="rd-p"><GlossaryText lesson={slug} text={p.trim()} /></p>)}
            {step.bullets && (
              <ul className="rd-bullets">
                {step.bullets.map((b, i) => <li key={i} style={{ '--i': i } as CSSProperties}><Icon d="M5 13l4 4L19 7" size={13} /><span>{b}</span></li>)}
              </ul>
            )}
            {step.tip && (
              <div className={`rd-tip ${TIP[step.tip.tone].cls}`}>
                <strong>{TIP[step.tip.tone].label}</strong>
                <p><GlossaryText lesson={slug} text={step.tip.textTh} /></p>
              </div>
            )}
            {step.deep && (
              <details className="rd-deep">
                <summary>อยากรู้ลึกกว่านี้: {step.deep.titleTh}</summary>
                <p>{step.deep.bodyTh}</p>
              </details>
            )}
            {idx === 0 && (
              <div className="rd-goals">
                <h3>อ่านจบแล้วจะรู้ว่า</h3>
                <ul>
                  {lesson.objectives.map((o) => (
                    <li key={o.step + o.textTh}>
                      <button type="button" onClick={() => go(steps.findIndex((s) => s.id === o.step))}>{o.textTh}</button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {legend.length > 0 && (
              <div className="rd-legend">
                <h3>ในภาพ</h3>
                <ul>
                  {legend.map((id) => (
                    <li key={id}>
                      <button type="button" aria-pressed={picked === id} data-tone={frame.actors[id]!.color ?? 'slate'} onClick={() => setPicked((p) => (p === id ? null : id))} onMouseEnter={() => setPointed(id)} onMouseLeave={() => setPointed(null)}>
                        <strong>{nameOf(id)}</strong>
                        <span>{frame.actors[id]!.what}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {idx === last && (
              <div className="rd-end">
                <button type="button" className="rd-read" aria-pressed={read} onClick={() => toggleRead(slug)}>
                  <b><Icon d="M5 13l4 4L19 7" size={12} /></b><span>{read ? 'อ่านบทนี้แล้ว' : 'ยังไม่ได้ติ๊กว่าอ่านแล้ว'}</span><small>{read ? 'ยกเลิก' : 'ติ๊กว่าอ่านแล้ว'}</small>
                </button>
                {route && (
                  <a href={route.next ? `/learn/${route.next.slug}` : '/practice'} className="rd-practice" data-route>
                    <span>
                      <strong>{route.next ? route.next.title : 'เลือกโจทย์มาลองสักหมวด'}</strong>
                      <small>{route.next ? `บทที่ ${route.at + 1} จาก ${ROUTE.length} ในชุดเริ่มต้นจากหน้าแรก` : 'บทนี้เป็นบทสุดท้ายของชุดห้าบทจากหน้าแรก'}</small>
                    </span>
                    <Icon d="M5 12h14M13 6l6 6-6 6" />
                  </a>
                )}
                {LABS[slug] && <a href={LABS[slug].href} className="rd-practice"><span><strong>{LABS[slug].titleTh}</strong><small>{LABS[slug].noteTh}</small></span><Icon d="M5 12h14M13 6l6 6-6 6" /></a>}
                {practiceHref && <a href={practiceHref} className="rd-practice"><span><strong>ลองทำโจทย์หมวดนี้</strong><small>ข้อสั้นๆ ตอบแล้วเห็นผลในภาพเลย</small></span><Icon d="M5 12h14M13 6l6 6-6 6" /></a>}
                <details className="rd-deep rd-src">
                  <summary>อ่านเพิ่มเติมจากต้นทาง {lesson.sources.length} แห่ง</summary>
                  <ul>{lesson.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></li>)}</ul>
                </details>
              </div>
            )}
          </article>
        </div>
        <footer className="rd-foot">{nav}</footer>
      </aside>
    </div>
  );
}
