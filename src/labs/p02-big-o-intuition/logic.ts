export type ComplexityAlgo = 'o1' | 'ologn' | 'on' | 'on2';

export interface BigOMetrics {
  algo: ComplexityAlgo;
  n: number;
  operations: number;
  estimatedMs: number;
  spaceClass: string;
  overBudget: boolean;
  captionTh: string;
}

export function simulateBigO(algo: ComplexityAlgo, n: number): BigOMetrics {
  const clamped = Math.max(10, Math.min(50_000, n));
  if (algo === 'o1') {
    return {
      algo,
      n: clamped,
      operations: 1,
      estimatedMs: 0.01,
      spaceClass: 'O(1)',
      overBudget: false,
      captionTh: 'O(1): หยิบตรงช่องทันที ไม่ว่าข้อมูลจะ 10 หรือ 50,000 ชิ้นก็ใช้เวลาเท่าเดิม!',
    };
  }
  if (algo === 'ologn') {
    const ops = Math.max(1, Math.ceil(Math.log2(clamped)));
    return {
      algo,
      n: clamped,
      operations: ops,
      estimatedMs: Number((ops * 0.02).toFixed(2)),
      spaceClass: 'O(1)',
      overBudget: false,
      captionTh: `O(log n): ตัดครึ่งทีละรอบ ข้อมูล ${clamped.toLocaleString()} ชิ้นใช้แค่ ${ops} ก้าวก็เจอ`,
    };
  }
  if (algo === 'on') {
    const ms = Number((clamped * 0.002).toFixed(2));
    return {
      algo,
      n: clamped,
      operations: clamped,
      estimatedMs: ms,
      spaceClass: 'O(n) Set',
      overBudget: false,
      captionTh: `O(n): ใช้ Hash Set แลกพื้นที่ RAM นิดหน่อย เพื่อเดินตรวจแค่รอบเดียว (${clamped.toLocaleString()} ก้าว)`,
    };
  }
  const ops = clamped * clamped;
  const ms = Number((ops * 0.000012).toFixed(1));
  return {
    algo,
    n: clamped,
    operations: ops,
    estimatedMs: ms,
    spaceClass: 'O(1)',
    overBudget: ms > 200,
    captionTh: `O(n²): ลูปซ้อนลูป (หรือ .includes() ในลูป) พอข้อมูลโตเป็น ${clamped.toLocaleString()} งานพุ่งเป็น ${ops.toLocaleString()} รอบจนเว็บค้าง!`,
  };
}
