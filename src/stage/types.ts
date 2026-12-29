/** Declarative, JSON-serialisable stage format. Authoring guide: docs/12-stage-authoring.md */
export type Tone = 'teal' | 'amber' | 'blue' | 'violet' | 'rose' | 'emerald' | 'slate';

export type DeviceKind =
  | 'laptop' | 'phone' | 'person' | 'server' | 'database' | 'tower' | 'cpu'
  | 'shield' | 'key' | 'disk' | 'box' | 'clock' | 'cloud' | 'gear' | 'inbox' | 'robot';

export interface ActorBase {
  /** Centre of the object on the 720 x 600 canvas */
  at: [number, number];
  color?: Tone;
  label?: string;
  sub?: string;
  badge?: string;
  badgeTone?: Tone;
  /** One plain sentence shown when the reader taps the object */
  what?: string;
  /** Turns the object red */
  fault?: boolean;
}

export interface TreeNode {
  id: string;
  text: string;
  kids?: TreeNode[];
}

export interface LaneItem {
  at: number;
  len: number;
  text: string;
  tone?: Tone;
}

export type Actor = ActorBase &
  (
    | { kind: DeviceKind; scale?: number }
    | {
        kind: 'cells';
        cells: string[];
        dir?: 'row' | 'col';
        hot?: number[];
        bad?: number[];
        ok?: number[];
        dim?: number[];
        /** true = 0,1,2…; or custom captions */
        index?: boolean | string[];
        pointers?: Record<string, number>;
        cellW?: number;
      }
    | { kind: 'code'; lines: string[]; title?: string; hot?: number[]; bad?: number[]; w?: number }
    | { kind: 'table'; cols: string[]; rows: string[][]; title?: string; hot?: number[]; bad?: number[]; dim?: number[]; w?: number }
    | { kind: 'tree'; root: TreeNode; hot?: string[]; bad?: string[]; w?: number }
    | { kind: 'lanes'; lanes: Array<{ name: string; items: LaneItem[] }>; span: number; cursor?: number; w?: number }
    | { kind: 'bars'; bars: Array<{ label: string; value: number; text: string; tone?: Tone }>; max?: number; title?: string; w?: number }
    | { kind: 'screen'; title?: string; lines: string[]; button?: string; hot?: number[]; bad?: number[]; w?: number }
    | { kind: 'card'; title?: string; lines: string[]; hot?: number[]; bad?: number[]; w?: number }
    | { kind: 'plot'; series: Array<{ name: string; points: number[]; tone?: Tone }>; xLabel?: string; yLabel?: string; w?: number }
  );

export type ActorPatch = Partial<Record<string, unknown>> & { at?: [number, number] };

export interface Wire {
  /** Actor id, or a part: 'table.2' (cell/row/line index), 'tree.k42' (node id) */
  from: string;
  to: string;
  label?: string;
  color?: Tone;
  dashed?: boolean;
  /** Moving dot. Default 'forward' */
  flow?: 'forward' | 'both' | 'none';
  bad?: boolean;
  /** Flip which side an angled wire bends to */
  flip?: boolean;
  straight?: boolean;
  /** 0..1 position of the label along the wire, default 0.5 */
  labelT?: number;
}

export interface HudItem {
  label: string;
  value: string;
  tone?: 'good' | 'warn' | 'bad';
}

export interface StageStep {
  /** Start from another step, then apply this one on top */
  like?: string;
  show?: string[];
  /** Objects this step is about. Others dim, and small screens zoom in here */
  focus?: string[];
  set?: Record<string, ActorPatch>;
  wires?: Record<string, true | false | Partial<Wire>>;
  hud?: HudItem[];
}

export interface Story {
  cast: Record<string, Actor>;
  wires?: Record<string, Wire>;
  steps: Record<string, StageStep>;
}

export interface Frame {
  actors: Record<string, Actor>;
  show: string[];
  focus: string[];
  wires: Record<string, Wire>;
  hud: HudItem[];
}

export function defineStory(story: Story): Story {
  return story;
}
