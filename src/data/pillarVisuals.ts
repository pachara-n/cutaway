export interface PillarFolderStyle {
  fill: string;
  stroke: string;
  tone: 'amber' | 'green' | 'violet' | 'blue' | 'red';
}

export const PILLAR_FOLDER_COLORS: Record<number, PillarFolderStyle> = {
  1: { fill: '#d5b07a', stroke: '#a4824e', tone: 'amber' },   // Sand — OS & Runtime
  2: { fill: '#3fa456', stroke: '#2a7a3d', tone: 'green' },   // Green — Data Structures
  3: { fill: '#7c63d0', stroke: '#5a43a6', tone: 'violet' },  // Violet — Algorithms
  4: { fill: '#e8834d', stroke: '#b8602f', tone: 'amber' },   // Orange — Networking & Web
  5: { fill: '#2f86ce', stroke: '#1f63a0', tone: 'blue' },    // Blue — Frontend & Browser
  6: { fill: '#2a9d8f', stroke: '#1d7066', tone: 'green' },   // Teal — Databases & Storage
  7: { fill: '#d9577a', stroke: '#a83a58', tone: 'red' },     // Rose — Backend & Scaling
  8: { fill: '#8c9a3c', stroke: '#626d26', tone: 'green' },   // Olive — Debugging & Observability
  9: { fill: '#64728a', stroke: '#434e61', tone: 'blue' },    // Slate — Design & Testing
  10: { fill: '#e05a65', stroke: '#a83842', tone: 'red' },    // Crimson — Security
  11: { fill: '#4f9fd6', stroke: '#3272a0', tone: 'blue' },   // Sky — Linux & Delivery
  12: { fill: '#a371e8', stroke: '#7347b3', tone: 'violet' }, // Purple — Agentic AI Era
};

export function getPillarFolderStyle(order: number): PillarFolderStyle {
  return PILLAR_FOLDER_COLORS[order] ?? { fill: '#64728a', stroke: '#434e61', tone: 'blue' };
}
