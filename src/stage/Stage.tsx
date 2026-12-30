import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { CANVAS, DEVICE_SCALE, FONT, bodySize, fullRect, resolveFrame, textW, underlay, wireGeometry, type Rect } from './geometry';
import { DEVICE_KINDS, DeviceArt } from './devices';
import { stackFrame, trimFrame } from './narrow';
import { PanelArt } from './panels';
import type { Actor, DeviceKind, Frame, Story, Tone } from './types';

export interface StageProps {
  story: Story;
  step: string;
  /** Static picture: no motion, no interaction (thumbnails) */
  still?: boolean;
  /** Static picture zoomed in on its objects, for cards */
  thumb?: boolean;
  paused?: boolean;
  /** Change to replay the entrance */
  replay?: number;
  selected?: string | null;
  /** On a narrow stage, move in on this object. `foot` is the height in pixels of what covers the bottom */
  near?: { id: string; foot: number } | null;
  onPick?: (id: string, part?: string) => void;
  /** Let the reader pick single lines, cells and rows */
  pickParts?: boolean;
  /** Marks shown on objects, used by practice */
  marks?: Record<string, 'good' | 'bad'>;
  label?: string;
}

function Pill({ x, y, text, color, bad }: { x: number; y: number; text: string; color?: Tone; bad?: boolean }) {
  const w = textW(text, FONT.sub) + 20;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} className="st-pill" data-tone={bad ? 'rose' : color ?? 'slate'}>
      <rect x={-w / 2} y={-13} width={w} height={26} rx={9} />
      <text x={0} y={4.5} textAnchor="middle" fontSize={FONT.sub} fontWeight={600}>{text}</text>
    </g>
  );
}

function ActorView({ id, a, on, dim, delay, selected, mark, onPick, pickParts }: {
  id: string; a: Actor; on: boolean; dim: boolean; delay: number; selected: boolean; mark?: 'good' | 'bad';
  onPick?: StageProps['onPick']; pickParts?: boolean;
}) {
  const { w, h } = bodySize(a);
  const device = DEVICE_KINDS.has(a.kind);
  const color: Tone = a.fault ? 'rose' : a.color ?? 'slate';
  const under = h / 2 + 7 + underlay(a);
  const tappable = Boolean(onPick && on && (a.what || pickParts));
  const name = a.label ?? ('title' in a ? a.title : undefined) ?? id;
  return (
    <g className="st-move" style={{ transform: `translate(${a.at[0]}px, ${a.at[1]}px)` }}>
      <g
        className="st-actor"
        data-on={on}
        data-dim={dim}
        data-tone={color}
        data-selected={selected || undefined}
        data-mark={mark}
        data-actor={id}
        style={{ '--d': `${delay}ms` } as CSSProperties}
        {...(tappable
          ? {
              role: 'button',
              tabIndex: 0,
              'aria-label': name,
              onClick: () => onPick!(id),
              onKeyDown: (e: React.KeyboardEvent) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  onPick!(id);
                }
              },
            }
          : { 'aria-hidden': !on })}
      >
        {device && (
          <>
            <ellipse cx={0} cy={h / 2 - 20} rx={w * 0.66} ry={h * 0.28} className="st-floor" />
            <ellipse cx={0} cy={h / 2 - 11} rx={w * 0.5} ry={h * 0.2} className="st-cast" />
          </>
        )}
        <rect x={-w / 2 - 8} y={-h / 2 - 8} width={w + 16} height={h + 23} rx={16} className="st-ring" />
        {device ? (
          <g transform={`translate(0 ${14 * DEVICE_SCALE}) scale(${(('scale' in a && a.scale) || 1) * DEVICE_SCALE * 0.9})`}>
            <DeviceArt kind={a.kind as DeviceKind} color={a.color ?? 'slate'} fault={a.fault} />
          </g>
        ) : (
          <PanelArt actor={a} onPart={pickParts && on && onPick ? (p) => onPick(id, p) : undefined} />
        )}
        {a.label && <text key={a.label} x={0} y={under + 17} textAnchor="middle" fontSize={FONT.label} fontWeight={700} className="st-label st-swap">{a.label}</text>}
        {a.sub && <text key={'s' + a.sub} x={0} y={under + (a.label ? 36 : 14)} textAnchor="middle" fontSize={FONT.sub} fontWeight={500} className="st-sub st-swap">{a.sub}</text>}
        {a.badge && <g key={a.badge} className="st-swap"><Pill x={0} y={-h / 2 - 18} text={a.badge} color={a.badgeTone ?? a.color} bad={a.fault && !a.badgeTone} /></g>}
        {mark && (
          <g transform={`translate(${w / 2} ${-h / 2})`} className="st-swap">
            <circle r={13} fill={mark === 'good' ? 'var(--diorama-link-teal)' : 'var(--diorama-link-rose)'} />
            <path d={mark === 'good' ? 'M -6 0 l 4 5 l 8 -9' : 'M -5 -5 l 10 10 M 5 -5 l -10 10'} fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </g>
    </g>
  );
}

const WIDE = { k: 1, x: 0, y: 0, vb: CANVAS };

/** Direction of an arrowhead sitting on the first point of a wire */
function startAngle(pts: Array<{ x: number; y: number }>): number {
  const a = pts[0]!;
  const b = pts.find((p) => Math.hypot(p.x - a.x, p.y - a.y) > 6) ?? pts.at(-1)!;
  return (Math.atan2(a.y - b.y, a.x - b.x) * 180) / Math.PI;
}

function fitRects(rs: Rect[], vb: { w: number; h: number }, pad: number, top = 0, bottom = 0, max = 2.2) {
  if (!rs.length) return WIDE;
  const x1 = Math.min(...rs.map((r) => r.x1)) - pad;
  const x2 = Math.max(...rs.map((r) => r.x2)) + pad;
  const y1 = Math.min(...rs.map((r) => r.y1)) - pad;
  const y2 = Math.max(...rs.map((r) => r.y2)) + pad;
  const room = vb.h - top - bottom;
  const k = Math.min(vb.w / Math.max(x2 - x1, 330), room / Math.max(y2 - y1, 200), max);
  return { k, x: vb.w / 2 - ((x1 + x2) / 2) * k, y: top + room / 2 - ((y1 + y2) / 2) * k, vb };
}

const fit = (ids: string[], frame: Frame, ...rest: [vb: { w: number; h: number }, pad: number, top?: number, bottom?: number, max?: number]) =>
  fitRects(ids.map((id) => fullRect(frame.actors[id]!)), ...rest);

/** Everything a step shows, as large as the canvas allows. `unit` is canvas units per pixel */
function fitAll(frame: Frame, vb: { w: number; h: number }, unit = 0.75) {
  const at = (top: number) => fit(frame.show, frame, vb, 22, top, 14, 1.42);
  if (frame.hud.length) return at(60 * unit);
  const cam = at(14);
  // The buttons sit in the top right corner: move down only when an object would end up under them
  const hit = frame.show.some((id) => {
    const r = fullRect(frame.actors[id]!);
    return r.x2 * cam.k + cam.x > vb.w - 146 * unit && r.y1 * cam.k + cam.y < 56 * unit;
  });
  return hit ? at(60 * unit) : cam;
}

/** Wide stage: frame everything on it. Narrow stage: stack the objects, or zoom to the focused ones, so labels stay readable */
function useCamera(wide: Frame, enabled: boolean, thumb: boolean, near: StageProps['near']) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    const ro = new ResizeObserver(([e]) => e && setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [enabled]);
  const base = useMemo(() => {
    const on = (cam: ReturnType<typeof fit>, frame = wide) => ({ cam, frame });
    if (thumb) return on(fit(wide.show, wide, { w: CANVAS.w, h: 450 }, 26));
    if (!size) return on(fitAll(wide, CANVAS));
    if (size.w >= 560) {
      const w = Math.max(CANVAS.w, (CANVAS.h * size.w) / size.h);
      return on(fitAll(wide, { w, h: Math.max(CANVAS.h, (CANVAS.w * size.h) / size.w) }, w / size.w));
    }
    // The view takes the shape of the container, sized in canvas units. Number chips and buttons sit on top of it.
    const unit = CANVAS.w / size.w;
    const h = size.h * unit;
    const pad = 20;
    const frame = trimFrame(wide);
    const view = (ids: string[]) => fit(ids, frame, { w: CANVAS.w, h }, pad, 56 * unit, 30 * unit);
    const all = view(frame.show);
    const close = frame.focus.length ? view(frame.focus) : all;
    // Cropping the other objects is only worth it when the text gets clearly larger
    const best = close.k > all.k * 1.15 ? close : all;
    const stacked = stackFrame(frame, { w: CANVAS.w, h, pad, top: 56 * unit, bottom: 30 * unit, max: 2.2 }, best.k * 1.12);
    return stacked ? on(fitRects(stacked.rects, { w: CANVAS.w, h }, pad, 56 * unit, 30 * unit), stacked.frame) : on(best, frame);
  }, [size, wide, thumb]);
  const { frame } = base;
  const id = near?.id;
  const foot = near?.foot ?? 0;
  const cam = useMemo(() => {
    if (!id || !size || size.w >= 560 || !frame.show.includes(id)) return base.cam;
    const unit = CANVAS.w / size.w;
    const close = fit([id], frame, base.cam.vb, 14, 56 * unit, foot * unit, 2.6);
    return close.k > base.cam.k * 1.12 ? close : base.cam;
  }, [base, frame, size, id, foot]);
  return { ref, cam, frame };
}

export function Stage({ story, step, thumb = false, still = thumb, paused = false, replay = 0, selected, near, onPick, pickParts, marks, label }: StageProps) {
  const wide = useMemo(() => resolveFrame(story, step), [story, step]);
  const svgRef = useRef<SVGSVGElement>(null);
  const { ref, cam, frame } = useCamera(wide, !still, thumb, near);

  // Objects that were not visible on the previous step enter one after another
  const seen = useRef<{ key: string; show: string[] }>({ key: '', show: [] });
  const entering = useMemo(() => {
    const prev = seen.current.key === `${replay}` ? seen.current.show : [];
    return frame.show.filter((id) => !prev.includes(id));
  }, [frame, replay]);
  useEffect(() => {
    seen.current = { key: `${replay}`, show: frame.show };
  }, [frame, replay]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg?.pauseAnimations) return;
    if (paused) svg.pauseAnimations();
    else svg.unpauseAnimations();
  }, [paused, frame]);

  const ids = Object.keys(story.cast);
  const settle = entering.length ? 260 + entering.length * 70 : 160;
  const wires = Object.entries(frame.wires).map(([id, w]) => ({ id, w, geo: wireGeometry(frame.actors, w) }));

  return (
    <div ref={ref} className="st-root" data-still={still || undefined} data-paused={paused || undefined}>
      <svg
        ref={svgRef}
        key={still ? undefined : replay}
        viewBox={`0 0 ${cam.vb.w} ${cam.vb.h.toFixed(0)}`}
        preserveAspectRatio="xMidYMid meet"
        role={still ? 'presentation' : 'group'}
        aria-label={still ? undefined : label}
        aria-hidden={still || undefined}
      >
        <g className="st-camera" style={{ transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.k})` }}>
          {wires.map(({ id, w, geo }, i) => {
            if (!geo) return null;
            const c = w.bad ? 'rose' : w.color ?? 'teal';
            const flow = w.flow ?? 'forward';
            const dur = Math.max(1.3, Math.min(3.2, geo.len / 130));
            const both = flow === 'both';
            return (
              <g key={`${id}|${geo.d}`} className="st-wire" data-tone={c} data-bad={w.bad || undefined} style={{ '--d': `${settle + i * 90}ms` } as CSSProperties}>
                <path d={geo.d} className="st-wire-bed" />
                <path d={geo.d} className="st-wire-line" pathLength={1} data-dashed={w.dashed || undefined} />
                <g className="st-wire-tip" style={flow === 'none' && !w.bad ? { display: 'none' } : undefined}>
                  {both && <path d="M 0 0 L -10 -5.5 L -10 5.5 Z" transform={`translate(${geo.pts[0]!.x.toFixed(1)} ${geo.pts[0]!.y.toFixed(1)}) rotate(${startAngle(geo.pts).toFixed(1)})`} />}
                  <path d="M 0 0 L -10 -5.5 L -10 5.5 Z" transform={`translate(${geo.end.x.toFixed(1)} ${geo.end.y.toFixed(1)}) rotate(${geo.angle.toFixed(1)})`} />
                  {w.bad && <path d="M -6 -6 L 6 6 M 6 -6 L -6 6" className="st-wire-x" transform={`translate(${geo.label.x.toFixed(1)} ${(geo.label.y - (w.label ? 24 : 0)).toFixed(1)})`} />}
                </g>
                {!still && !w.bad && flow !== 'none' && (
                  <circle r={6} className="st-packet">
                    <animateMotion
                      dur={`${both ? dur * 2 : dur}s`}
                      repeatCount="indefinite"
                      path={geo.d}
                      calcMode="linear"
                      keyPoints={both ? '0;1;1;0;0' : '0;1;1'}
                      keyTimes={both ? '0;0.42;0.5;0.92;1' : '0;0.8;1'}
                    />
                  </circle>
                )}
              </g>
            );
          })}
          {ids.map((id) => (
            <ActorView
              key={id}
              id={id}
              a={frame.actors[id]!}
              on={frame.show.includes(id)}
              dim={frame.focus.length > 0 && !frame.focus.includes(id)}
              delay={entering.includes(id) ? 120 + entering.indexOf(id) * 70 : 0}
              selected={selected === id}
              mark={marks?.[id]}
              onPick={still ? undefined : onPick}
              pickParts={pickParts}
            />
          ))}
          {wires.map(({ id, w, geo }, i) =>
            geo && w.label ? (
              <g key={`${id}|${w.label}|${geo.d}`} className="st-wire-label" style={{ '--d': `${settle + 180 + i * 90}ms` } as CSSProperties}>
                <Pill x={geo.label.x} y={geo.label.y} text={w.label} color={w.color ?? 'teal'} bad={w.bad} />
              </g>
            ) : null
          )}
        </g>
      </svg>
    </div>
  );
}
