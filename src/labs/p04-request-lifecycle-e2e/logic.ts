export type FaultMode = 'healthy' | 'dns_fail' | 'tls_expired' | 'bad_gateway_502' | 'db_timeout_504';

export interface StationTrace {
  id: string;
  label: string;
  latencyMs: number;
  status: 'ok' | 'fault' | 'skipped';
  detailTh: string;
}

const BASE_STATIONS: Array<{ id: string; label: string; latencyMs: number; okDetailTh: string }> = [
  { id: 'dns', label: 'DNS Resolver', latencyMs: 18, okDetailTh: 'แปลงโดเมนเป็น IP Address ผ่าน Recursive Resolver / Cache' },
  { id: 'tcp', label: 'TCP 3-Way', latencyMs: 24, okDetailTh: 'จับมือ SYN → SYN-ACK → ACK เปิดท่อส่งข้อมูลที่เชื่อถือได้' },
  { id: 'tls', label: 'TLS 1.3 ECDHE', latencyMs: 26, okDetailTh: 'ตรวจ Certificate และแลกกุญแจชั่วคราวแบบ Perfect Forward Secrecy ใน 1-RTT' },
  { id: 'edge', label: 'Edge / Reverse Proxy', latencyMs: 9, okDetailTh: 'รับ HTTPS ตรวจ Route/Cache แล้วส่งต่อเข้า Upstream App Server' },
  { id: 'app', label: 'App Server', latencyMs: 32, okDetailTh: 'ตรวจสิทธิ์, รัน Business Logic และเตรียมคำสั่งคิวรีฐานข้อมูล' },
  { id: 'db', label: 'Database', latencyMs: 14, okDetailTh: 'ค้นข้อมูลผ่าน B+Tree Index แล้วส่งชุดผลลัพธ์กลับให้ App Server' },
  { id: 'render', label: 'Browser Render', latencyMs: 28, okDetailTh: 'รับ HTML/JSON แปลงเป็น DOM/CSSOM แล้ววาดเฟรมขึ้นหน้าจอ' },
];

const FAULT_MAP: Record<Exclude<FaultMode, 'healthy'>, { at: number; code: string; detailTh: string; extraMs: number }> = {
  dns_fail: { at: 0, code: 'ERR_NAME_NOT_RESOLVED', detailTh: 'หา A/AAAA Record ไม่เจอ จึงไม่รู้ IP ปลายทางและหยุดก่อนเปิด TCP', extraMs: 40 },
  tls_expired: { at: 2, code: 'ERR_CERT_DATE_INVALID', detailTh: 'ใบรับรองหมดอายุ Browser ปฏิเสธการเข้ารหัสทันทีเพื่อกันการดักฟัง', extraMs: 15 },
  bad_gateway_502: { at: 3, code: '502 Bad Gateway', detailTh: 'Edge Proxy เชื่อมต่อไป App Server ไม่ได้ (Process ตายหรือ Port ปิด)', extraMs: 35 },
  db_timeout_504: { at: 5, code: '504 Gateway Timeout', detailTh: 'Database ค้างเกิน Timeout ทำให้ Proxy ตัดการเชื่อมต่อแล้วคืน 504', extraMs: 5000 },
};

export function simulateRequestJourney(fault: FaultMode): {
  stations: StationTrace[];
  failedAtIndex: number | null;
  totalLatencyMs: number;
  browserErrorCode: string;
} {
  const faultInfo = fault === 'healthy' ? null : FAULT_MAP[fault];
  let totalLatencyMs = 0;

  const stations: StationTrace[] = BASE_STATIONS.map((st, idx) => {
    if (!faultInfo || idx < faultInfo.at) {
      totalLatencyMs += st.latencyMs;
      return { id: st.id, label: st.label, latencyMs: st.latencyMs, status: 'ok', detailTh: st.okDetailTh };
    }
    if (idx === faultInfo.at) {
      const ms = st.latencyMs + faultInfo.extraMs;
      totalLatencyMs += ms;
      return { id: st.id, label: st.label, latencyMs: ms, status: 'fault', detailTh: faultInfo.detailTh };
    }
    return { id: st.id, label: st.label, latencyMs: 0, status: 'skipped', detailTh: 'ยังไม่ถูกเรียก เพราะ Request หยุดก่อนหน้านี้แล้ว' };
  });

  return {
    stations,
    failedAtIndex: faultInfo ? faultInfo.at : null,
    totalLatencyMs,
    browserErrorCode: faultInfo ? faultInfo.code : '200 OK',
  };
}
