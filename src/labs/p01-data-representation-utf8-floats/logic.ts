export type DataTrapMode = 'float_naive' | 'float_cents' | 'utf8_thai' | 'id_64bit_num' | 'id_64bit_str';

export interface DataTrapResult {
  mode: DataTrapMode;
  inputDisplay: string;
  storedDisplay: string;
  outputDisplay: string;
  byteCount: number;
  isBug: boolean;
  summaryTh: string;
}

export function simulateDataTrap(mode: DataTrapMode): DataTrapResult {
  switch (mode) {
    case 'float_naive':
      return {
        mode,
        inputDisplay: '0.1 + 0.2',
        storedDisplay: 'IEEE 754 (base-2)',
        outputDisplay: '0.30000000000000004',
        byteCount: 8,
        isBug: true,
        summaryTh: 'เลขฐาน 2 เก็บ 0.1 แบบลงตัวไม่ได้ จึงเหลือเศษจิ๋ว พอเทียบ === 0.3 เลยกลายเป็น false!',
      };
    case 'float_cents':
      return {
        mode,
        inputDisplay: '10 + 20 (สตางค์)',
        storedDisplay: 'Integer (จำนวนเต็ม)',
        outputDisplay: '30 สตางค์ (0.30 ฿)',
        byteCount: 8,
        isBug: false,
        summaryTh: 'เก็บเงินเป็นหน่วยย่อยจำนวนเต็ม (สตางค์/เซ็นต์) หรือใช้ Decimal library ทำให้บวกลบแม่น 100%',
      };
    case 'utf8_thai':
      return {
        mode,
        inputDisplay: '"ก้ำ" (1 พยางค์)',
        storedDisplay: '3 Code Points · 9 Bytes',
        outputDisplay: '"ก้ำ".length = 3',
        byteCount: 9,
        isBug: true,
        summaryTh: 'ภาษาไทย 1 ตัวใช้ 3 ไบต์ และสระ/วรรณยุกต์แยก Code Point ถ้าตัดคำด้วย .slice(0, 2) สระจะแหว่งทันที!',
      };
    case 'id_64bit_num':
      return {
        mode,
        inputDisplay: '9007199254740993',
        storedDisplay: 'JS Number (> 2^53 - 1)',
        outputDisplay: '9007199254740992 (!)',
        byteCount: 8,
        isBug: true,
        summaryTh: 'JSON แปลงเลข 64-bit เป็น Number ใน JS เกิน MAX_SAFE_INTEGER เลขท้ายโดนปัดผิด กลายเป็นเปิดออเดอร์คนอื่น!',
      };
    case 'id_64bit_str':
      return {
        mode,
        inputDisplay: '"9007199254740993"',
        storedDisplay: 'JSON String',
        outputDisplay: '"9007199254740993"',
        byteCount: 16,
        isBug: false,
        summaryTh: 'ส่ง 64-bit Snowflake/BigInt ID เป็น String ใน JSON ทำให้ทุกเบราว์เซอร์เก็บเลขได้ตรงเป๊ะทุกหลัก',
      };
  }
}
