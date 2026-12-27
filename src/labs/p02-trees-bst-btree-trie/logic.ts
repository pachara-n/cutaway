export type TreeKind = 'unbalanced_bst' | 'balanced_bst' | 'btree_db' | 'trie_prefix';

export interface TreeMetrics {
  kind: TreeKind;
  itemCount: number;
  treeHeight: number;
  diskReads: number;
  bestForTh: string;
  captionTh: string;
}

export function simulateTreeChoice(kind: TreeKind, itemCount = 1_000_000): TreeMetrics {
  const n = Math.max(100, itemCount);
  switch (kind) {
    case 'unbalanced_bst':
      return {
        kind,
        itemCount: n,
        treeHeight: Math.min(1000, Math.round(n / 1000)),
        diskReads: Math.min(1000, Math.round(n / 1000)),
        bestForTh: 'ไม่ควรใช้ (เอียงเป็นเส้นตรง)',
        captionTh: 'BST ที่ไม่สมดุลเมื่อใส่เลขเรียง 1, 2, 3... จะเอียงยาวเป็นกิ่งเดียว ค้นช้าพังเป็น O(n)!',
      };
    case 'balanced_bst': {
      const h = Math.ceil(Math.log2(n));
      return {
        kind,
        itemCount: n,
        treeHeight: h,
        diskReads: h,
        bestForTh: 'ข้อมูลใน RAM (TreeMap)',
        captionTh: `Balanced BST (AVL/Red-Black): ล้านแถวสูง ${h} ชั้น เร็วมากใน RAM แต่ถ้าอยู่บนดิสก์ 20 รอบอ่านถือว่าช้าเกินไป`,
      };
    }
    case 'btree_db':
      return {
        kind,
        itemCount: n,
        treeHeight: 3,
        diskReads: 3,
        bestForTh: 'ฐานข้อมูลบนดิสก์ (Postgres/MySQL)',
        captionTh: 'B+Tree แตกกิ่งกว้างมาก (High Fan-out ~500 กิ่ง/หน้า) ล้านแถวจึงสูงแค่ 3 ชั้น อ่านดิสก์แค่ 3 ครั้งจบ!',
      };
    case 'trie_prefix':
      return {
        kind,
        itemCount: n,
        treeHeight: 5,
        diskReads: 5,
        bestForTh: 'Autocomplete / ค้นหาคำนำหน้า',
        captionTh: 'Trie เดินตามทีละตัวอักษร (s → h → o → p) ใช้เวลาตามความยาวคำ O(L) ไม่ว่าจะมีคำศัพท์กี่ล้านคำ!',
      };
  }
}
