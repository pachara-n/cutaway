export interface PillarFolderStyle {
  fill: string;
  tab: string;
  stroke: string;
  tone: 'amber' | 'green' | 'violet' | 'blue' | 'red';
  shortLabel: string;
}

export const PILLAR_FOLDER_COLORS: Record<number, PillarFolderStyle> = {
  1: { fill: '#e0b878', tab: '#c69954', stroke: '#a4793a', tone: 'amber', shortLabel: 'OS & Memory' },
  2: { fill: '#4cc469', tab: '#33a34e', stroke: '#237e39', tone: 'green', shortLabel: 'Data Structures' },
  3: { fill: '#8f77e8', tab: '#7259d1', stroke: '#553fb0', tone: 'violet', shortLabel: 'Algorithm Patterns' },
  4: { fill: '#f08b53', tab: '#d96e34', stroke: '#b5521f', tone: 'amber', shortLabel: 'Networking & Web' },
  5: { fill: '#45a2e5', tab: '#2884c9', stroke: '#1c659e', tone: 'blue', shortLabel: 'Frontend & Browser' },
  6: { fill: '#2ec4b6', tab: '#1ba396', stroke: '#137c72', tone: 'green', shortLabel: 'Databases & Storage' },
  7: { fill: '#ea6a8c', tab: '#cf4c6f', stroke: '#a63353', tone: 'red', shortLabel: 'Backend & Scaling' },
  8: { fill: '#a5b84b', tab: '#889b32', stroke: '#667521', tone: 'green', shortLabel: 'Debugging & Traces' },
  9: { fill: '#7f91ad', tab: '#627491', stroke: '#485770', tone: 'blue', shortLabel: 'Design & Testing' },
  10: { fill: '#ef636e', tab: '#d44551', stroke: '#a82f3a', tone: 'red', shortLabel: 'Security' },
  11: { fill: '#5eb6ed', tab: '#3e98d1', stroke: '#2976a8', tone: 'blue', shortLabel: 'Linux & Delivery' },
  12: { fill: '#b785f6', tab: '#9863de', stroke: '#7643ba', tone: 'violet', shortLabel: 'AI-Era Engineering' },
};

export function getPillarFolderStyle(order: number): PillarFolderStyle {
  return PILLAR_FOLDER_COLORS[order] ?? {
    fill: '#7f91ad',
    tab: '#627491',
    stroke: '#485770',
    tone: 'blue',
    shortLabel: 'Engineering',
  };
}
