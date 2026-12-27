import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';

export type ResilienceMode = 'no_timeout' | 'fixed_retry' | 'backoff_jitter' | 'circuit_breaker';

export interface ResilienceSimParams {
  mode: ResilienceMode;
  sliderValue: number;
  toggleOn: boolean;
  stepIdx?: number;
}

export function simulateResilience({
  mode,
  sliderValue,
  toggleOn: idempotentOn,
}: ResilienceSimParams): StudioSimOutput {
  const rps = Math.max(20, Math.min(200, sliderValue || 80));

  switch (mode) {
    case 'no_timeout': {
      const hungWorkers = Math.min(100, Math.round((rps / 120) * 100));
      const p99Ms = 30000;
      return {
        scene: {
          viewBox: [38, 30, 730, 390],
          ariaLabel: 'แผนภาพระบบที่ไม่มี Timeout ทำให้เธรดค้างเต็ม Pool และล่มลามทั้งระบบ',
          nodes: [
            {
              id: 'client',
              x: 130,
              y: 230,
              kind: 'laptop',
              color: 'amber',
              label: 'ผู้ใช้ยิงเข้ามา',
              sublabel: `${rps} req/s`,
              badge: 'รอค้าง 30 วิ+',
              badgeTone: 'fault',
              visible: true,
            },
            {
              id: 'api',
              x: 405,
              y: 230,
              kind: 'queue',
              color: 'rose',
              label: 'API ของเรา',
              sublabel: `Worker ค้าง ${hungWorkers}%`,
              badge: 'Pool เต็มลาม!',
              badgeTone: 'fault',
              metaSlots: ['WAIT', 'WAIT', 'FULL'],
              visible: true,
              fault: true,
            },
            {
              id: 'downstream',
              x: 665,
              y: 230,
              kind: 'server',
              color: 'rose',
              label: 'Payment API',
              sublabel: 'ค้างไม่ตอบกลับ',
              badge: 'ช้า / เงียบ',
              badgeTone: 'fault',
              visible: true,
              fault: true,
            },
          ],
          links: [
            {
              id: 'c-to-a',
              from: { x: 192, y: 230 },
              to: { x: 342, y: 230 },
              visible: true,
              color: 'amber',
              label: 'คำขอไหลเข้าไม่หยุด',
              labelTone: 'amber',
              packet: { mode: 'forward', outboundColor: '#fbbf24' },
            },
            {
              id: 'a-to-d',
              from: { x: 468, y: 230 },
              to: { x: 602, y: 230 },
              visible: true,
              color: 'rose',
              dashed: true,
              label: 'รอไม่มีวันหมดเวลา',
              labelTone: 'fault',
              fault: true,
              packet: { mode: 'none' },
            },
          ],
          annotations: [
            {
              id: 'warn-cascade',
              x: 405,
              y: 92,
              text: 'Cascading Failure: ปลายทางเจ้าเดียวช้า ทำเว็บเราล่มทุกหน้า!',
              tone: 'fault',
              visible: true,
            },
          ],
        },
        hud: [
          { label: 'Timeout', value: 'ไม่มี (∞)', tone: 'fault' },
          { label: 'Worker ค้าง', value: `${hungWorkers}%`, tone: 'fault' },
          { label: 'p99 รอตอบ', value: `${(p99Ms / 1000).toFixed(0)}s+`, tone: 'fault' },
          { label: 'สถานะเว็บ', value: 'ล่มลาม!', tone: 'fault' },
        ],
        captionTh:
          'ไร้ Timeout: ทุกคำขอเกาะ Worker ค้างรอปลายทางจน Pool เต็ม แม้หน้าอื่นที่ไม่เกี่ยวกับ Payment ก็เข้าไม่ได้ไปด้วย!',
        codeSnippet: {
          language: 'ts',
          caption: '❌ อันตราย: fetch โดยไม่ตั้ง AbortSignal.timeout จะรอค้างจนกิน Worker หมด',
          code: `// ❌ ไม่มี Timeout — ถ้าปลายทางค้าง เธรด/ซ็อกเก็ตจะค้างตาม
const res = await fetch('https://pay.partner.io/charge', {
  method: 'POST',
  body: JSON.stringify(payload),
});`,
        },
      };
    }

    case 'fixed_retry': {
      const amplifiedRps = rps * 4;
      const dupRisk = !idempotentOn;
      return {
        scene: {
          viewBox: [38, 30, 730, 390],
          ariaLabel: 'แผนภาพ Retry Storm เมื่อทุกเครื่องยิงซ้ำพร้อมกันแบบไม่มี Jitter',
          nodes: [
            {
              id: 'client',
              x: 130,
              y: 230,
              kind: 'laptop',
              color: 'amber',
              label: 'คำขอตั้งต้น',
              sublabel: `${rps} req/s`,
              badge: 'Timeout 2 วิ',
              badgeTone: 'amber',
              visible: true,
            },
            {
              id: 'api',
              x: 405,
              y: 230,
              kind: 'server',
              color: 'rose',
              label: 'Retry คงที่ทุก 1 วิ',
              sublabel: dupRisk ? 'เสี่ยงตัดเงินซ้ำ!' : 'คูณโหลด x4',
              badge: `${amplifiedRps} req/s`,
              badgeTone: 'fault',
              visible: true,
              fault: true,
            },
            {
              id: 'downstream',
              x: 665,
              y: 230,
              kind: 'database',
              color: 'rose',
              label: 'Payment API',
              sublabel: 'กำลังฟื้นตัวแต่โดนถล่ม',
              badge: 'Retry Storm!',
              badgeTone: 'fault',
              visible: true,
              fault: true,
            },
          ],
          links: [
            {
              id: 'c-to-a',
              from: { x: 192, y: 230 },
              to: { x: 342, y: 230 },
              visible: true,
              color: 'amber',
              label: `${rps} req/s`,
              labelTone: 'amber',
              packet: { mode: 'forward', outboundColor: '#fbbf24' },
            },
            {
              id: 'a-to-d',
              from: { x: 468, y: 230 },
              to: { x: 602, y: 230 },
              visible: true,
              color: 'rose',
              label: 'ยิงซ้ำพร้อมกัน x4',
              labelTone: 'fault',
              fault: true,
              packet: { mode: 'forward', outboundColor: '#fb7185', speed: 2 },
            },
          ],
          annotations: [
            {
              id: 'storm-note',
              x: 405,
              y: 92,
              text: dupRisk
                ? 'อันตรายสองเด้ง: Retry ถล่มปลายทาง + ไม่มี Idempotency Key เสี่ยงตัดเงินเบิ้ล!'
                : 'Thundering Herd: ทุกเครื่องรอ 1 วิเท่ากัน แล้วยิงชนพร้อมกันเป็นคลื่น!',
              tone: 'fault',
              visible: true,
            },
          ],
        },
        hud: [
          { label: 'โหลดปลายทาง', value: `${amplifiedRps} req/s`, tone: 'fault' },
          { label: 'รูปแบบ Retry', value: 'คงที่ 1s', tone: 'fault' },
          { label: 'Idempotency', value: idempotentOn ? 'เปิด (ปลอดภัย)' : 'ปิด (ตัดซ้ำ!)', tone: idempotentOn ? 'hit' : 'fault' },
          { label: 'โอกาสฟื้นตัว', value: 'ต่ำมาก', tone: 'fault' },
        ],
        captionTh: dupRisk
          ? 'อันตราย! ยิง Retry ซ้ำโดยไม่มี Idempotency-Key แปลว่าถ้าปลายทางตัดเงินไปแล้วแต่ตอบช้า ลูกค้าจะโดนตัดเงินซ้ำ!'
          : 'Retry Storm: ตั้งเวลาซ้ำคงที่ทุก 1 วิ ทำให้ทุกเครื่องถล่มปลายทางพร้อมกันตอนกำลังฟื้น (DDoS ตัวเอง!)',
        codeSnippet: {
          language: 'ts',
          caption: '❌ หลุมพราง: Retry แบบเว้นระยะคงที่ + Retry ทั้ง 400 และ 500',
          code: `for (let i = 0; i < 3; i++) {
  const res = await fetch(url, { signal: AbortSignal.timeout(2000) });
  if (res.ok) return res;
  // ❌ ทุกเครื่องรอ 1000ms เท่ากันเป๊ะ และยังยิงซ้ำแม้ได้ 400 Bad Request
  await sleep(1000);
}`,
        },
      };
    }

    case 'backoff_jitter': {
      const smoothedRps = Math.round(rps * 1.25);
      const dupRisk = !idempotentOn;
      return {
        scene: {
          viewBox: [38, 30, 730, 390],
          ariaLabel: 'แผนภาพ Exponential Backoff คู่กับ Jitter กระจายคลื่น Retry อย่างนุ่มนวล',
          nodes: [
            {
              id: 'client',
              x: 130,
              y: 230,
              kind: 'laptop',
              color: 'blue',
              label: 'คำขอตั้งต้น',
              sublabel: `${rps} req/s`,
              badge: 'Timeout 2 วิ',
              badgeTone: 'teal',
              visible: true,
            },
            {
              id: 'api',
              x: 405,
              y: 230,
              kind: 'shield',
              color: dupRisk ? 'amber' : 'teal',
              label: 'Backoff + Jitter',
              sublabel: '200ms → 540ms → 1.3s',
              badge: dupRisk ? 'ขาด Idem-Key!' : 'สุ่มกระจายคลื่น',
              badgeTone: dupRisk ? 'amber' : 'teal',
              visible: true,
              highlight: !dupRisk,
              fault: dupRisk,
            },
            {
              id: 'downstream',
              x: 665,
              y: 230,
              kind: 'server',
              color: 'emerald',
              label: 'Payment API',
              sublabel: 'รับโหลดได้สม่ำเสมอ',
              badge: 'ฟื้นตัวสำเร็จ',
              badgeTone: 'teal',
              visible: true,
            },
          ],
          links: [
            {
              id: 'c-to-a',
              from: { x: 192, y: 230 },
              to: { x: 342, y: 230 },
              visible: true,
              color: 'blue',
              label: idempotentOn ? 'แนบ Idem-Key' : 'ไม่มี Idem-Key',
              labelTone: idempotentOn ? 'teal' : 'amber',
              packet: { mode: 'forward', outboundColor: '#38bdf8' },
            },
            {
              id: 'a-to-d',
              from: { x: 468, y: 230 },
              to: { x: 602, y: 230 },
              visible: true,
              color: 'teal',
              label: 'Retry เฉพาะ 5xx/429',
              labelTone: 'teal',
              packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399' },
            },
          ],
          annotations: [
            {
              id: 'jitter-note',
              x: 405,
              y: 92,
              text: dupRisk
                ? 'เตือน: Backoff+Jitter ช่วยคุมโหลดแล้ว แต่ POST จ่ายเงินต้องเปิด Idempotency Key ด้วย!'
                : 'ไม่ Retry 4xx (เช่น 400/401) และสุ่ม Jitter ให้แต่ละเครื่องรอไม่พร้อมกัน',
              tone: dupRisk ? 'amber' : 'teal',
              visible: true,
            },
          ],
        },
        hud: [
          { label: 'โหลดปลายทาง', value: `${smoothedRps} req/s`, tone: 'hit' },
          { label: 'หน่วงเวลา', value: 'Exp+Jitter', tone: 'hit' },
          { label: 'Idempotency', value: idempotentOn ? 'ปลอดภัย' : 'เสี่ยงซ้ำ!', tone: idempotentOn ? 'hit' : 'warn' },
          { label: 'อัตราสำเร็จ', value: '99.4%', tone: 'hit' },
        ],
        captionTh: dupRisk
          ? 'Jitter ช่วยไม่ให้ปลายทางโดนถล่มแล้ว แต่ลองกดเปิด Idempotency ด้านล่างเพื่อให้ Retry การจ่ายเงินปลอดภัย 100%!'
          : 'Exponential Backoff + Full Jitter: ยิ่งลองซ้ำยิ่งรอห่างขึ้นแบบสุ่ม และทำเฉพาะ Error ชั่วคราว (5xx/Timeout) กับงาน Idempotent เท่านั้น',
        codeSnippet: {
          language: 'ts',
          caption: '✅ แนวทางจริง: Timeout + Retry เฉพาะ 5xx/429 + Full Jitter + Idempotency-Key',
          code: `async function callWithRetry(url: string, idemKey: string, maxAttempts = 3) {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const res = await fetch(url, {
      headers: { 'Idempotency-Key': idemKey },
      signal: AbortSignal.timeout(2000),
    });
    if (res.ok || (res.status >= 400 && res.status < 500 && res.status !== 429)) {
      return res; // ไม่ Retry 400/401/403/404
    }
    const baseMs = Math.min(4000, 200 * 2 ** attempt);
    const jitterMs = Math.random() * baseMs; // Full Jitter
    await sleep(jitterMs);
  }
  throw new Error('upstream_unavailable');
}`,
        },
      };
    }

    case 'circuit_breaker': {
      const fastFailMs = 4;
      return {
        scene: {
          viewBox: [38, 30, 730, 390],
          ariaLabel: 'แผนภาพ Circuit Breaker ตัดวงจร OPEN เพื่อ Fail-Fast เมื่อปลายทางล่มหนัก',
          nodes: [
            {
              id: 'client',
              x: 130,
              y: 230,
              kind: 'laptop',
              color: 'teal',
              label: 'ผู้ใช้ยิงเข้ามา',
              sublabel: `${rps} req/s`,
              badge: 'ได้ Fallback 4ms',
              badgeTone: 'teal',
              visible: true,
            },
            {
              id: 'breaker',
              x: 405,
              y: 230,
              kind: 'shield',
              color: 'violet',
              label: 'Circuit Breaker',
              sublabel: 'สถานะ: OPEN (ตัดชั่วคราว)',
              badge: 'Fail-Fast!',
              badgeTone: 'violet',
              visible: true,
              highlight: true,
            },
            {
              id: 'downstream',
              x: 665,
              y: 230,
              kind: 'server',
              color: 'slate',
              label: 'Payment API (ล่ม)',
              sublabel: 'พักฟื้น 30 วิ แล้วลองส่ง 1 เส้น',
              badge: 'HALF-OPEN Probe',
              badgeTone: 'amber',
              visible: true,
              dimmed: true,
            },
          ],
          links: [
            {
              id: 'c-to-b',
              from: { x: 192, y: 230 },
              to: { x: 342, y: 230 },
              visible: true,
              color: 'teal',
              label: 'ตอบ Fallback ทันที',
              labelTone: 'teal',
              packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf' },
            },
            {
              id: 'b-to-d',
              from: { x: 468, y: 230 },
              to: { x: 602, y: 230 },
              visible: true,
              color: 'violet',
              dashed: true,
              label: 'ตัดวงจร (ไม่ยิงซ้ำเติม)',
              labelTone: 'violet',
              dimmed: true,
              packet: { mode: 'none' },
            },
          ],
          annotations: [
            {
              id: 'cb-states',
              x: 405,
              y: 92,
              text: 'วงจร 3 สถานะ: CLOSED (ปกติ) → OPEN (ตัดทันที) → HALF-OPEN (ส่งคำขอชิมลาง)',
              tone: 'violet',
              visible: true,
            },
          ],
        },
        hud: [
          { label: 'สถานะสวิตช์', value: 'OPEN', tone: 'warn' },
          { label: 'เวลาตอบกลับ', value: `${fastFailMs} ms`, tone: 'hit' },
          { label: 'Worker ค้าง', value: '0%', tone: 'hit' },
          { label: 'หน้าอื่น', value: 'ใช้งานได้!', tone: 'hit' },
        ],
        captionTh:
          'Circuit Breaker: พอปลายทางพังเกินเกณฑ์ (เช่น Error > 50%) ให้ตัดสวิตช์เป็น OPEN เพื่อ Fail-Fast ภายในไม่กี่มิลลิวินาที ปกป้องทั้งเว็บเราและให้ปลายทางได้พักหายใจ!',
        codeSnippet: {
          language: 'ts',
          caption: '✅ Circuit Breaker: CLOSED → OPEN (Fail-Fast) → HALF-OPEN (ชิมลาง)',
          code: `if (breaker.state === 'OPEN') {
  if (Date.now() < breaker.openUntil) {
    return fallbackResponse(); // Fail-Fast ใน <5ms ไม่รอ Timeout
  }
  breaker.state = 'HALF_OPEN'; // ปล่อยคำขอชิมลาง 1 เส้นเพื่อเช็กว่าฟื้นหรือยัง
}`,
        },
      };
    }
  }
}
