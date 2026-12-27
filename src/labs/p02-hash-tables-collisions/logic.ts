export type HashScenarioMode = 'healthy_o1' | 'collision_chain' | 'high_load_rehash' | 'dos_worst_case';

export interface HashTableMetrics {
  mode: HashScenarioMode;
  bucketCount: number;
  itemCount: number;
  loadFactor: number;
  avgProbes: number;
  worstProbes: number;
  degraded: boolean;
  captionTh: string;
}

export function simulateHashTable(mode: HashScenarioMode): HashTableMetrics {
  switch (mode) {
    case 'healthy_o1':
      return {
        mode,
        bucketCount: 16,
        itemCount: 8,
        loadFactor: 0.5,
        avgProbes: 1.0,
        worstProbes: 1,
        degraded: false,
        captionTh: 'Hash Function กระจาย Key ลงช่องอย่างสม่ำเสมอ (Load Factor 0.5) ค้นหาเจอทันทีใน 1 ก้าว = O(1)!',
      };
    case 'collision_chain':
      return {
        mode,
        bucketCount: 16,
        itemCount: 10,
        loadFactor: 0.63,
        avgProbes: 1.4,
        worstProbes: 3,
        degraded: false,
        captionTh: 'Hash ชนกันที่ Bucket #3: แก้ด้วย Separate Chaining ห้อยเป็นรายการย่อยในช่องเดียวกัน ยังค้นเร็วอยู่',
      };
    case 'high_load_rehash':
      return {
        mode,
        bucketCount: 32,
        itemCount: 24,
        loadFactor: 0.75,
        avgProbes: 1.1,
        worstProbes: 2,
        degraded: false,
        captionTh: 'พอ Load Factor แตะ 0.75 ระบบจะขยายจำนวนช่องเป็น 2 เท่า (32 ช่อง) และคำนวณตำแหน่งใหม่ (Rehash) เพื่อรักษา O(1)',
      };
    case 'dos_worst_case':
      return {
        mode,
        bucketCount: 16,
        itemCount: 16,
        loadFactor: 1.0,
        avgProbes: 8.5,
        worstProbes: 16,
        degraded: true,
        captionTh: 'Hash Function แย่ (หรือโดนยิง Hash Flooding): ทุก Key ลง Bucket #0 ช่องเดียว กลายเป็น Linked List O(n) ทันที!',
      };
  }
}
