export type MemoryAction = 'call_push' | 'mutate_prop' | 'reassign_ref' | 'stack_overflow';

export interface MemorySimState {
  stackFrames: string[];
  heapObjects: string[];
  outerCartTotal: number;
  innerCartTotal: number;
  heapRetainedCount: number;
  overflowed: boolean;
  explanationTh: string;
}

export function simulateMemoryModel(action: MemoryAction): MemorySimState {
  switch (action) {
    case 'call_push':
      return {
        stackFrames: ['main()', 'checkout()', 'applyTax()'],
        heapObjects: ['Cart#0x4A: 500฿'],
        outerCartTotal: 500,
        innerCartTotal: 500,
        heapRetainedCount: 1,
        overflowed: false,
        explanationTh: 'ตัวแปรธรรมดาและตัวชี้ที่อยู่ (0x4A) อยู่บน Stack พอฟังก์ชันจบจะถูกเก็บกวาดทันที',
      };
    case 'mutate_prop':
      return {
        stackFrames: ['main(ref:0x4A)', 'discount(ref:0x4A)'],
        heapObjects: ['Cart#0x4A: 400฿'],
        outerCartTotal: 400,
        innerCartTotal: 400,
        heapRetainedCount: 1,
        overflowed: false,
        explanationTh: 'Call by Sharing: ทั้งสองฟังก์ชันถือป้ายชี้ไปที่ Object ก้อนเดียวกันบน Heap แก้ค่าข้างในเลยกระทบตัวนอกด้วย!',
      };
    case 'reassign_ref':
      return {
        stackFrames: ['main(ref:0x4A)', 'reset(ref:0x9F)'],
        heapObjects: ['Cart#0x4A: 500฿', 'Cart#0x9F: 0฿'],
        outerCartTotal: 500,
        innerCartTotal: 0,
        heapRetainedCount: 2,
        overflowed: false,
        explanationTh: 'การสั่ง cart = { total: 0 } แค่เปลี่ยนป้ายชี้ของตัวแปรในฟังก์ชันไปก้อนใหม่ (0x9F) ตัวนอก (0x4A) จึงยังเป็น 500฿ เท่าเดิม',
      };
    case 'stack_overflow':
      return {
        stackFrames: ['recurse(1)', 'recurse(2)', 'recurse(3)', 'OVERFLOW!'],
        heapObjects: ['Cart#0x4A: 500฿'],
        outerCartTotal: 500,
        innerCartTotal: 500,
        heapRetainedCount: 1,
        overflowed: true,
        explanationTh: 'เรียกฟังก์ชันซ้อนตัวเองโดยไม่มีเงื่อนไขหยุด จน Stack เต็มพื้นที่ (~1–8 MB) แล้วโปรแกรมเด้ง Stack Overflow ทันที',
      };
  }
}
