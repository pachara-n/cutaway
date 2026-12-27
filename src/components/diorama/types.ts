export type ViewBoxTuple = [number, number, number, number];

export type DioramaColor =
  | 'teal'
  | 'amber'
  | 'blue'
  | 'violet'
  | 'rose'
  | 'slate'
  | 'emerald';

export type DioramaTileKind =
  | 'laptop'
  | 'server'
  | 'database'
  | 'tower'
  | 'cpu'
  | 'stack'
  | 'heap'
  | 'queue'
  | 'bucket'
  | 'tree'
  | 'shield'
  | 'key'
  | 'doc'
  | 'disk';

export type PillTone = 'neutral' | 'fault' | 'teal' | 'amber' | 'violet';

export interface DioramaNodeSpec {
  id: string;
  x: number;
  y: number;
  kind: DioramaTileKind;
  color: DioramaColor;
  label: string;
  sublabel?: string;
  badge?: string;
  badgeTone?: PillTone;
  visible: boolean;
  dimmed?: boolean;
  fault?: boolean;
  highlight?: boolean;
  scale?: number;
  /** Live content lines/slots rendered directly onto stack, bucket, tree, cpu, queue, or doc tiles */
  metaSlots?: string[];
}

export interface DioramaLinkSpec {
  id: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
  control?: { x: number; y: number };
  visible: boolean;
  color: DioramaColor;
  dashed?: boolean;
  label?: string;
  labelTone?: PillTone;
  arrow?: boolean;
  fault?: boolean;
  dimmed?: boolean;
  packet?: {
    mode: 'bounce' | 'forward' | 'none';
    outboundColor?: string;
    returnColor?: string;
    speed?: number;
  };
}

export interface DioramaAnnotationSpec {
  id: string;
  x: number;
  y: number;
  text: string;
  tone?: PillTone;
  visible: boolean;
}

export interface DioramaSceneSpec {
  viewBox: ViewBoxTuple;
  ariaLabel: string;
  nodes: DioramaNodeSpec[];
  links: DioramaLinkSpec[];
  annotations?: DioramaAnnotationSpec[];
}
