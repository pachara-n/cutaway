/** How each pillar looks and where it sits. Keyed by pillar id, so reordering pillars never changes a colour. */
export type LayerId = 'screen' | 'network' | 'server' | 'data' | 'machine';

export interface PillarVisual {
  fill: string;
  /** Short Thai name for the sidebar and tabs */
  shortTh: string;
  /** Layers of the cut-open app this pillar explains */
  layers: LayerId[];
}

const ALL: LayerId[] = ['screen', 'network', 'server', 'data', 'machine'];

export const PILLAR_VISUALS: Record<string, PillarVisual> = {
  p00: { fill: '#ff9d76', shortTh: 'ปูพื้น', layers: ['screen', 'server', 'data'] },
  p04: { fill: '#a78bfa', shortTh: 'เว็บและเครือข่าย', layers: ['network'] },
  p05: { fill: '#f7b23b', shortTh: 'หน้าบ้าน', layers: ['screen'] },
  p06: { fill: '#2dd4bf', shortTh: 'ฐานข้อมูล', layers: ['data'] },
  p07: { fill: '#4aa3ff', shortTh: 'หลังบ้าน', layers: ['server'] },
  p08: { fill: '#f58bc0', shortTh: 'หาสาเหตุ', layers: ALL },
  p09: { fill: '#a9cc52', shortTh: 'เขียนโค้ด', layers: ['server'] },
  p10: { fill: '#f2666b', shortTh: 'ความปลอดภัย', layers: ['screen', 'network', 'server', 'data'] },
  p02: { fill: '#4fd07a', shortTh: 'โครงสร้างข้อมูล', layers: ['server'] },
  p03: { fill: '#8f9bff', shortTh: 'อัลกอริทึม', layers: ['server'] },
  p01: { fill: '#9fb0c8', shortTh: 'ในตัวเครื่อง', layers: ['machine'] },
  p11: { fill: '#5ec8f2', shortTh: 'ขึ้นเครื่องจริง', layers: ['machine'] },
  p12: { fill: '#d08bff', shortTh: 'งานกับ AI', layers: ALL },
};

export const pillarVisual = (id: string): PillarVisual => PILLAR_VISUALS[id]!;

/** The four stretches of the reading path */
export const CHAPTERS = [
  { id: 'app', titleTh: 'ผ่าแอปทีละชั้น', noteTh: 'ไล่จากหน้าจอลงไปถึงฐานข้อมูล อ่านช่วงนี้จบจะเห็นภาพทั้งแอป', pillars: ['p00', 'p04', 'p05', 'p06', 'p07'] },
  { id: 'craft', titleTh: 'ทำให้ดีและไม่พัง', noteTh: 'หาสาเหตุให้เจอ เขียนให้แก้ต่อได้ และปิดช่องที่คนอื่นเข้ามาได้', pillars: ['p08', 'p09', 'p10'] },
  { id: 'inside', titleTh: 'ลงไปดูในเครื่อง', noteTh: 'ข้อมูลเรียงกันอย่างไร และเครื่องรันโค้ดของเราแบบไหน', pillars: ['p02', 'p03', 'p01'] },
  { id: 'ship', titleTh: 'พาไปใช้งานจริง', noteTh: 'ส่งโค้ดขึ้นเครื่องจริง และทำงานร่วมกับ AI', pillars: ['p11', 'p12'] },
] as const;
