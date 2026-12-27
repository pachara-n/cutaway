export type DbParadigm = 'relational' | 'document' | 'key_value' | 'columnar';
export type QueryWorkload = 'oltp_bank' | 'catalog_nested' | 'session_cache' | 'analytics_sum';

export interface DbFitResult {
  paradigm: DbParadigm;
  workload: QueryWorkload;
  fitScore: 'optimal' | 'ok' | 'mismatch';
  latencyLabel: string;
  diskLayoutTh: string;
  captionTh: string;
}

export function evaluateDbParadigm(paradigm: DbParadigm, workload: QueryWorkload): DbFitResult {
  if (paradigm === 'relational') {
    const optimal = workload === 'oltp_bank';
    const mismatch = workload === 'analytics_sum';
    return {
      paradigm,
      workload,
      fitScore: optimal ? 'optimal' : mismatch ? 'mismatch' : 'ok',
      latencyLabel: optimal ? '~3 ms (ACID)' : mismatch ? '~4,200 ms' : '~12 ms',
      diskLayoutTh: 'เก็บเรียงเป็นแถว (Row-Oriented)',
      captionTh: optimal
        ? 'Relational (Postgres/MySQL) เก่งสุดเรื่องโอนเงิน/ออเดอร์ที่ต้อง ACID เป๊ะและ JOIN หลายตาราง!'
        : mismatch
          ? 'ตารางแถว (Row-Oriented) ช้าตอน SUM 1 คอลัมน์ข้าม 100 ล้านแถว เพราะต้องอ่านคอลัมน์อื่นที่ไม่ใช้ติดมาด้วย'
          : 'Relational ทำได้ดีและเป็นตัวเลือกเริ่มต้นที่ปลอดภัยที่สุดถ้ายังไม่แน่ใจ Access Pattern',
    };
  }
  if (paradigm === 'document') {
    const optimal = workload === 'catalog_nested';
    const mismatch = workload === 'oltp_bank';
    return {
      paradigm,
      workload,
      fitScore: optimal ? 'optimal' : mismatch ? 'mismatch' : 'ok',
      latencyLabel: optimal ? '~4 ms (1 Doc)' : mismatch ? '~25 ms (No Join)' : '~15 ms',
      diskLayoutTh: 'เก็บเป็นก้อน JSON/BSON ทั้งชุด',
      captionTh: optimal
        ? 'Document DB (MongoDB) ยอดเยี่ยมสำหรับแคตตาล็อกสินค้าที่แต่ละชิ้นมีฟิลด์ต่างกัน อ่านก้อนเดียวครบไม่ต้อง JOIN!'
        : 'ถ้าข้อมูลโยงกันไปมามากและต้องโอนเงินหลายตารางพร้อมกัน Relational ยังจัดการง่ายกว่า',
    };
  }
  if (paradigm === 'key_value') {
    const optimal = workload === 'session_cache';
    const mismatch = workload === 'analytics_sum';
    return {
      paradigm,
      workload,
      fitScore: optimal ? 'optimal' : mismatch ? 'mismatch' : 'ok',
      latencyLabel: optimal ? '< 1 ms (RAM)' : mismatch ? 'ไม่รองรับ' : '~2 ms',
      diskLayoutTh: 'Hash Table ใน RAM (Key → Value)',
      captionTh: optimal
        ? 'Key-Value (Redis) เร็วระดับต่ำกว่า 1 ms เหมาะกับ Session, Rate Limit และ Cache ที่ค้นด้วย Key ตรงๆ!'
        : 'Key-Value ค้นหาตามเงื่อนไขซับซ้อนหรือรวมยอด Analytics ไม่ได้ ต้องรู้ Key เป๊ะเท่านั้น',
    };
  }
  // columnar
  const optimal = workload === 'analytics_sum';
  const mismatch = workload === 'oltp_bank' || workload === 'session_cache';
  return {
    paradigm,
    workload,
    fitScore: optimal ? 'optimal' : mismatch ? 'mismatch' : 'ok',
    latencyLabel: optimal ? '~180 ms (100M)' : '~120 ms (ช้าตอนแก้ 1 แถว)',
    diskLayoutTh: 'เก็บเรียงแยกตามคอลัมน์ (Columnar)',
    captionTh: optimal
      ? 'Columnar (ClickHouse/BigQuery) อ่านเฉพาะคอลัมน์ยอดขายและบีบอัดได้ดีมาก รวมยอดร้อยล้านแถวในเสี้ยววินาที!'
      : 'Columnar ไม่เหมาะกับการแก้ข้อมูลทีละแถว (OLTP) เพราะต้องวิ่งไปแก้กระจายหลายไฟล์คอลัมน์',
  };
}
