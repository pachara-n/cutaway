export type SeqStructure = 'array_contiguous' | 'linked_list' | 'array_resize';

export interface CacheSimMetrics {
  structure: SeqStructure;
  itemCount: number;
  cacheHitRatePct: number;
  ramFetches: number;
  traversalNs: number;
  captionTh: string;
}

export function simulateSeqCache(structure: SeqStructure, itemCount: number): CacheSimMetrics {
  const n = Math.max(8, Math.min(1024, itemCount));
  if (structure === 'array_contiguous') {
    const fetches = Math.ceil(n / 8); // 8 ints per 64-byte CPU cache line
    const hitRate = Math.round(((n - fetches) / n) * 100);
    return {
      structure,
      itemCount: n,
      cacheHitRatePct: hitRate,
      ramFetches: fetches,
      traversalNs: fetches * 80 + (n - fetches) * 2,
      captionTh: 'Array วางเรียงติดกันใน RAM: CPU ดึงทีเดียวได้ 8 ช่องลง Cache Line เดียว (Hit Rate ~88%) เร็วกว่ามาก!',
    };
  }
  if (structure === 'linked_list') {
    return {
      structure,
      itemCount: n,
      cacheHitRatePct: 8,
      ramFetches: n,
      traversalNs: n * 95,
      captionTh: 'Linked List กระจายอยู่คนละมุมของ Heap: CPU ต้องกระโดดตาม Pointer ทีละก้อน ทำให้ Cache Miss แทบทุกก้าว!',
    };
  }
  // array_resize: amortized O(1) doubling
  const fetches = Math.ceil(n / 8) + 2;
  return {
    structure,
    itemCount: n,
    cacheHitRatePct: 82,
    ramFetches: fetches,
    traversalNs: fetches * 85 + n * 2,
    captionTh: 'Dynamic Array ขยายขนาดทีละ 2 เท่าเมื่อเต็ม: นานๆ ทีจะก๊อปปี้ทีหนึ่ง เฉลี่ยแล้ว push ท้ายแถวยังเร็ว O(1) (Amortized)',
  };
}
