import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function renderNodes(opts?: {
  sKind?: DioramaNodeSpec['kind'];
  sColor?: DioramaNodeSpec['color'];
  sLabel?: string;
  sSub?: string;
  sBadge?: string;
  sBadgeTone?: DioramaNodeSpec['badgeTone'];
  sFault?: boolean;
  midKind?: DioramaNodeSpec['kind'];
  midColor?: DioramaNodeSpec['color'];
  midLabel?: string;
  midSub?: string;
  midBadge?: string;
  midBadgeTone?: DioramaNodeSpec['badgeTone'];
  midFault?: boolean;
  midHighlight?: boolean;
  bColor?: DioramaNodeSpec['color'];
  bSub?: string;
  bBadge?: string;
  bBadgeTone?: DioramaNodeSpec['badgeTone'];
  bFault?: boolean;
}): DioramaNodeSpec[] {
  return [
    {
      id: 'server',
      x: 130,
      y: 255,
      kind: opts?.sKind ?? 'server',
      color: opts?.sColor ?? 'blue',
      label: opts?.sLabel ?? 'Server / CDN',
      sublabel: opts?.sSub,
      badge: opts?.sBadge,
      badgeTone: opts?.sBadgeTone,
      fault: opts?.sFault,
      visible: true,
    },
    {
      id: 'payload',
      x: 375,
      y: 255,
      kind: opts?.midKind ?? 'doc',
      color: opts?.midColor ?? 'amber',
      label: opts?.midLabel ?? 'HTML + JS',
      sublabel: opts?.midSub,
      badge: opts?.midBadge,
      badgeTone: opts?.midBadgeTone,
      fault: opts?.midFault,
      highlight: opts?.midHighlight,
      visible: true,
    },
    {
      id: 'browser',
      x: 625,
      y: 255,
      kind: 'laptop',
      color: opts?.bColor ?? 'teal',
      label: 'Browser',
      sublabel: opts?.bSub,
      badge: opts?.bBadge,
      badgeTone: opts?.bBadgeTone,
      fault: opts?.bFault,
      visible: true,
    },
  ];
}

export function renderHydrationStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'two_pains':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'สองอาการคลาสสิกบนเว็บ: จอขาวนานใน CSR และเห็นปุ่มแต่กดไม่ติดในช่วง Hydration Gap',
          nodes: [
            { id: 'csr', x: 210, y: 235, kind: 'laptop', color: 'amber', label: 'จอขาวนาน!', sublabel: 'CSR รอโหลด JS + API', badge: 'FCP ช้า', badgeTone: 'amber', visible: true },
            { id: 'gap', x: 530, y: 235, kind: 'laptop', color: 'rose', label: 'กดไม่ติด!', sublabel: 'SSR รอ Hydration', badge: 'Gap นาน', badgeTone: 'fault', fault: true, visible: true },
          ],
          links: [],
        },
        hud: [
          { label: 'CSR ปัญหา', value: 'จอขาวนาน', tone: 'warn', icon: 'clock' },
          { label: 'SSR ปัญหา', value: 'กดไม่ติด', tone: 'fault', icon: 'alert' },
          { label: 'เป้าหมาย', value: 'เห็นไว+กดติด', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'rm-2pains',
          icon: 'flag',
          title: '2 อาการต่างสาเหตุกัน',
          rows: [
            { label: 'จอขาว (CSR)', value: 'ยังไม่มี HTML ให้วาด', accent: 'amber' },
            { label: 'กดไม่ติด (SSR)', value: 'ยังผูก JS ไม่เสร็จ', accent: 'rose' },
          ],
          footnote: 'เราต้องวัดด้วย 3 ตัวเลข: TTFB, FCP และ TTI',
        },
      };

    case 'three_metrics':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: '3 ตัวชี้วัดหลักของโหมดเรนเดอร์: TTFB, FCP และ TTI',
          nodes: [
            { id: 'ttfb', x: 165, y: 235, kind: 'server', color: 'blue', label: 'TTFB', sublabel: 'ไบต์แรกมาถึง', badge: 'Server เร็วแค่ไหน', badgeTone: 'teal', visible: true },
            { id: 'fcp', x: 380, y: 235, kind: 'doc', color: 'teal', label: 'FCP', sublabel: 'เห็นเนื้อหาแรก', badge: 'หายจอขาวเมื่อไร', badgeTone: 'teal', visible: true },
            { id: 'tti', x: 595, y: 235, kind: 'cpu', color: 'emerald', label: 'TTI', sublabel: 'กดโต้ตอบได้จริง', badge: 'Hydrate เสร็จ', badgeTone: 'teal', highlight: true, visible: true },
          ],
          links: [
            { id: '1-2', from: { x: 228, y: 235 }, to: { x: 317, y: 235 }, visible: true, color: 'blue', arrow: true, packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 1.0 } },
            { id: '2-3', from: { x: 443, y: 235 }, to: { x: 532, y: 235 }, visible: true, color: 'emerald', arrow: true, packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 } },
          ],
        },
        hud: [
          { label: 'TTFB', value: 'ไบต์แรก', tone: 'flow', icon: 'clock' },
          { label: 'FCP', value: 'เห็นภาพแรก', tone: 'hit', icon: 'zap' },
          { label: 'TTI', value: 'กดได้จริง', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'rm-metrics',
          icon: 'clock',
          title: 'เทียบ 3 จังหวะเวลา',
          rows: [
            { label: 'TTFB', value: 'Server ตอบกลับมา' },
            { label: 'FCP', value: 'ผู้ใช้เริ่มเห็นข้อความ', accent: 'teal' },
            { label: 'TTI', value: 'ปุ่มกดแล้วทำงานจริง', accent: 'violet' },
          ],
        },
      };

    case 'csr_mode':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'CSR ส่ง HTML เปล่าแล้วให้เบราว์เซอร์โหลด JS ก้อนใหญ่และยิง API สร้างหน้าจอเอง',
          nodes: renderNodes({
            sKind: 'server',
            sColor: 'teal',
            sLabel: 'CDN / Static',
            sSub: 'HTML เปล่า!',
            sBadge: 'TTFB เร็ว',
            sBadgeTone: 'teal',
            midColor: 'amber',
            midLabel: 'JS Bundle 350KB',
            midSub: 'โหลด + รัน + ยิง API',
            midBadge: 'รอจอขาว',
            midBadgeTone: 'amber',
            bColor: 'amber',
            bSub: 'ประกอบ DOM เอง',
            bBadge: 'FCP ช้า!',
            bBadgeTone: 'fault',
          }),
          links: [
            { id: 's-p', from: { x: 188, y: 255 }, to: { x: 312, y: 255 }, visible: true, color: 'teal', packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.2 } },
            { id: 'p-b', from: { x: 438, y: 255 }, to: { x: 565, y: 255 }, visible: true, color: 'amber', label: 'โหลด JS นาน!', labelTone: 'amber', packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.75 } },
          ],
        },
        hud: [
          { label: 'TTFB', value: '45 ms', tone: 'hit', icon: 'clock' },
          { label: 'FCP', value: '1,650 ms!', tone: 'fault', icon: 'alert' },
          { label: 'TTI', value: '1,700 ms', tone: 'warn', icon: 'zap' },
        ],
        noteCard: {
          id: 'rm-csr',
          icon: 'flag',
          title: 'CSR เหมาะกับอะไร?',
          rows: [
            { label: 'Dashboard หลัง Login', value: 'ไม่ต้อง SEO', accent: 'teal' },
            { label: 'ข้อเสียหลัก', value: 'FCP ช้าบนมือถือ', accent: 'amber' },
          ],
          footnote: 'ผู้ใช้ต้องจ้องจอขาวจน JS โหลดและเรียก API เสร็จ',
        },
      };

    case 'ssr_mode':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'SSR ให้ Server คิวรีและประกอบ HTML เต็มหน้า ทำให้เห็นเนื้อหาไวขึ้นแต่ TTFB สูงขึ้น',
          nodes: renderNodes({
            sKind: 'server',
            sColor: 'amber',
            sLabel: 'App Server',
            sSub: 'คิวรี DB + สร้าง HTML',
            sBadge: 'TTFB สูงขึ้น!',
            sBadgeTone: 'amber',
            midColor: 'blue',
            midLabel: 'HTML เต็มหน้า',
            midSub: 'เห็นเนื้อหาไว + SEO ดี',
            midBadge: 'FCP ไว!',
            midBadgeTone: 'teal',
            bColor: 'teal',
            bSub: 'วาดภาพได้ทันที',
          }),
          links: [
            { id: 's-p', from: { x: 188, y: 255 }, to: { x: 312, y: 255 }, visible: true, color: 'amber', label: 'รอประกอบหน้า', labelTone: 'amber', packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.9 } },
            { id: 'p-b', from: { x: 438, y: 255 }, to: { x: 565, y: 255 }, visible: true, color: 'teal', label: 'เห็นไว!', labelTone: 'teal', packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.2 } },
          ],
        },
        hud: [
          { label: 'TTFB', value: '320 ms', tone: 'warn', icon: 'clock' },
          { label: 'FCP', value: '480 ms!', tone: 'hit', icon: 'zap' },
          { label: 'CPU Server', value: 'สูงขึ้น', tone: 'warn', icon: 'cpu' },
        ],
        noteCard: {
          id: 'rm-ssr',
          icon: 'pulse',
          title: 'ข้อแลกเปลี่ยนของ SSR',
          rows: [
            { label: 'ข้อดี', value: 'FCP ไว + SEO ดี', accent: 'teal' },
            { label: 'ราคาที่จ่าย', value: 'TTFB + ภาระ Server', accent: 'amber' },
          ],
          footnote: 'SSR ไม่ได้เร็วกว่า CSR ทุกมิติเสมอไป',
        },
      };

    case 'hydration_gap':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'Hydration Gap คือช่วงเวลาหลังเห็นหน้าเว็บ (FCP) แต่ปุ่มยังกดไม่ติดเพราะรอ JS ผูก Event Listener',
          nodes: renderNodes({
            sColor: 'blue',
            sLabel: 'HTML ถึงแล้ว',
            sSub: 'รูป/ข้อความขึ้นจอ',
            midColor: 'rose',
            midLabel: 'Hydration Gap!',
            midSub: 'โหลด & ผูก JS 350KB',
            midBadge: 'กดยังไม่ติด!',
            midBadgeTone: 'fault',
            midFault: true,
            bColor: 'rose',
            bSub: 'เห็นปุ่มแต่เงียบ',
            bBadge: 'TTI - FCP',
            bBadgeTone: 'fault',
            bFault: true,
          }),
          links: [
            { id: 's-p', from: { x: 188, y: 255 }, to: { x: 312, y: 255 }, visible: true, color: 'teal', packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 } },
            { id: 'p-b', from: { x: 438, y: 255 }, to: { x: 565, y: 255 }, visible: true, color: 'rose', dashed: true, fault: true, label: 'รอ JS Hydrate!', labelTone: 'fault', packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#f59e0b', speed: 1.0 } },
          ],
        },
        hud: [
          { label: 'FCP (เห็น)', value: '480 ms', tone: 'hit', icon: 'zap' },
          { label: 'TTI (กดได้)', value: '1,380 ms!', tone: 'fault', icon: 'clock' },
          { label: 'Gap', value: '900 ms!', tone: 'fault', icon: 'alert' },
        ],
        noteCard: {
          id: 'rm-gap',
          icon: 'flag',
          title: 'ทำไมกดปุ่มไม่ติด?',
          rows: [
            { label: 'HTML ที่ส่งมา', value: 'ยังเป็นแค่ภาพนิ่ง', accent: 'amber' },
            { label: 'ช่วง Hydration', value: 'JS กำลังผูก Event', accent: 'rose' },
          ],
          footnote: 'ยิ่งส่ง JS ก้อนใหญ่เท่าไร ช่องว่างนี้ยิ่งกว้าง',
        },
      };

    case 'ssg_cdn':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'SSG สร้าง HTML ล่วงหน้าตอน Build แล้ววางบน CDN Edge ทำให้ได้ TTFB และ FCP ต่ำสุด',
          nodes: renderNodes({
            sKind: 'bucket',
            sColor: 'emerald',
            sLabel: 'CDN Edge',
            sSub: 'HTML สร้างตอน Build',
            sBadge: 'TTFB ~35ms!',
            sBadgeTone: 'teal',
            midColor: 'emerald',
            midLabel: 'ไฟล์ HTML สำเร็จรูป',
            midSub: 'ไม่ต้องปลุก Server',
            midBadge: 'เร็วสุด!',
            midBadgeTone: 'teal',
            midHighlight: true,
            bColor: 'emerald',
            bSub: 'เห็นทันที!',
          }),
          links: [
            { id: 's-p', from: { x: 188, y: 255 }, to: { x: 312, y: 255 }, visible: true, color: 'emerald', packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.5 } },
            { id: 'p-b', from: { x: 438, y: 255 }, to: { x: 565, y: 255 }, visible: true, color: 'emerald', packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.5 } },
          ],
        },
        hud: [
          { label: 'TTFB', value: '35 ms!', tone: 'hit', icon: 'clock' },
          { label: 'FCP', value: '180 ms!', tone: 'hit', icon: 'zap' },
          { label: 'DB Load', value: '0%', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'rm-ssg',
          icon: 'bolt',
          title: 'SSG เหมาะกับอะไร?',
          rows: [
            { label: 'บทความ / เอกสาร / บล็อก', value: 'ข้อมูลไม่เปลี่ยนทุกวิ', accent: 'teal' },
            { label: 'ข้อจำกัด', value: 'ข้อมูลเปลี่ยนต้อง Rebuild/ISR', accent: 'amber' },
          ],
          footnote: 'เสิร์ฟจาก CDN ใกล้บ้านผู้ใช้ได้ทั่วโลก',
        },
      };

    case 'islands':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'Islands Architecture ส่ง JS เฉพาะชิ้นส่วนที่โต้ตอบได้จริงเพื่อหด Hydration Gap ลงมหาศาล',
          nodes: [
            { id: 'static', x: 165, y: 245, kind: 'doc', color: 'emerald', label: 'เนื้อหาอ่านอย่างเดียว', sublabel: '0 KB JavaScript!', badge: 'Static HTML', badgeTone: 'teal', visible: true },
            { id: 'island', x: 400, y: 245, kind: 'cpu', color: 'violet', label: 'Interactive Island', sublabel: 'เช่น ตะกร้า / Studio', badge: 'client:visible', badgeTone: 'violet', highlight: true, visible: true },
            { id: 'browser', x: 625, y: 245, kind: 'laptop', color: 'emerald', label: 'Browser', sublabel: 'ปุ่มกดติดทันใจ!', badge: 'ลด JS 80%', badgeTone: 'teal', visible: true },
          ],
          links: [
            { id: 's-b', from: { x: 462, y: 245 }, to: { x: 562, y: 245 }, visible: true, color: 'violet', label: 'Hydrate เฉพาะเกาะ!', labelTone: 'violet', packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 1.2 } },
          ],
        },
        hud: [
          { label: 'JS ที่ส่ง', value: '70 KB (-80%)', tone: 'hit', icon: 'zap' },
          { label: 'Hydration Gap', value: '~60 ms!', tone: 'hit', icon: 'clock' },
          { label: 'TTI', value: '240 ms', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'rm-islands',
          icon: 'shield',
          title: 'Islands Architecture',
          rows: [
            { label: 'ข้อความ/บทความ', value: '0 KB JS', accent: 'teal' },
            { label: 'ปุ่ม/คอมโพเนนต์โต้ตอบ', value: 'Hydrate แยกชิ้น', accent: 'violet' },
          ],
          footnote: 'เว็บที่คุณกำลังเรียนอยู่ตอนนี้ก็ใช้หลักการนี้!',
        },
      };

    case 'mismatch':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'Hydration Mismatch เกิดเมื่อ HTML จาก Server ไม่ตรงกับรอบแรกบน Client',
          nodes: [
            { id: 'srv', x: 185, y: 245, kind: 'server', color: 'rose', label: 'HTML จาก Server', sublabel: '10:00 (UTC)', badge: 'ไม่ตรงกัน!', badgeTone: 'fault', fault: true, visible: true },
            { id: 'cli', x: 525, y: 245, kind: 'laptop', color: 'rose', label: 'Client Render แรก', sublabel: '17:00 (ICT)', badge: 'Mismatch!', badgeTone: 'fault', fault: true, visible: true },
          ],
          links: [
            { id: 's-c', from: { x: 248, y: 245 }, to: { x: 462, y: 245 }, visible: true, color: 'rose', fault: true, label: 'รื้อ DOM วาดใหม่ทั้งก้อน!', labelTone: 'fault', packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185', speed: 1.4 } },
          ],
        },
        hud: [
          { label: 'ข้อผิดพลาด', value: 'Mismatch!', tone: 'fault', icon: 'alert' },
          { label: 'ต้นเหตุ', value: 'Date / random', tone: 'warn', icon: 'clock' },
          { label: 'ผลเสีย', value: 'รื้อ DOM วาดใหม่', tone: 'fault', icon: 'cpu' },
        ],
        noteCard: {
          id: 'rm-mis',
          icon: 'flag',
          title: 'ตัวการที่พบบ่อย',
          rows: [
            { label: 'Date.now() / Timezone', value: 'Server≠Client', accent: 'rose' },
            { label: 'Math.random()', value: 'สุ่มไม่เท่ากัน', accent: 'rose' },
            { label: 'window / localStorage', value: 'Server ไม่มี!', accent: 'amber' },
          ],
        },
      };

    case 'fix_mismatch':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'กัน Hydration Mismatch ด้วยการให้ Render แรกเหมือนกันทั้ง Server/Client แล้วค่อยอัปเดตหลัง Mount',
          nodes: renderNodes({
            sColor: 'emerald',
            sLabel: 'Server Render',
            sSub: 'ค่าคงที่เหมือนกัน',
            midColor: 'teal',
            midLabel: 'Deterministic',
            midSub: 'DOM ตรงกัน 100%',
            midBadge: 'Clean Hydrate',
            midBadgeTone: 'teal',
            midHighlight: true,
            bColor: 'emerald',
            bSub: 'useEffect หลัง Mount',
            bBadge: 'ปลอดภัย!',
            bBadgeTone: 'teal',
          }),
          links: [
            { id: 's-p', from: { x: 188, y: 255 }, to: { x: 312, y: 255 }, visible: true, color: 'emerald', packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 } },
            { id: 'p-b', from: { x: 438, y: 255 }, to: { x: 565, y: 255 }, visible: true, color: 'emerald', packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 } },
          ],
        },
        hud: [
          { label: 'Render แรก', value: 'ตรงกัน 100%', tone: 'hit', icon: 'shield' },
          { label: 'ค่า Browser', value: 'หลัง Mount', tone: 'hit', icon: 'clock' },
          { label: 'DOM', value: 'ไม่ต้องรื้อ', tone: 'hit', icon: 'zap' },
        ],
        codeSnippet: {
          language: 'ts',
          caption: 'ย้ายค่าที่ขึ้นกับเวลาหรือเบราว์เซอร์ไปอัปเดตใน useEffect หลัง Mount แทน',
          code: `// ❌ พัง! เวลาของ Server (UTC) ไม่ตรงกับผู้ใช้ (ICT)
// return <span>{new Date().toLocaleTimeString()}</span>;

// ✅ Render แรกตรงกัน 100% แล้วค่อยเติมเวลาหลัง Mount
const [time, setTime] = useState('--:--');
useEffect(() => setTime(new Date().toLocaleTimeString()), []);
return <span>{time}</span>;`,
        },
      };

    default:
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'สรุปโหมดการเรนเดอร์ CSR, SSR, SSG และ Islands',
          nodes: [
            { id: 'csr', x: 140, y: 245, kind: 'laptop', color: 'amber', label: 'CSR', sublabel: 'หลัง Login', visible: true },
            { id: 'ssr', x: 300, y: 245, kind: 'server', color: 'blue', label: 'SSR', sublabel: 'สด + SEO', visible: true },
            { id: 'ssg', x: 460, y: 245, kind: 'bucket', color: 'emerald', label: 'SSG', sublabel: 'CDN เร็วสุด', visible: true },
            { id: 'isl', x: 620, y: 245, kind: 'cpu', color: 'violet', label: 'Islands', sublabel: 'ลด JS 80%', highlight: true, visible: true },
          ],
          links: [],
        },
        hud: [
          { label: 'TTFB ต่ำสุด', value: 'SSG / CDN', tone: 'hit', icon: 'clock' },
          { label: 'ลด Gap', value: 'Islands', tone: 'hit', icon: 'zap' },
          { label: 'กัน Mismatch', value: 'Deterministic', tone: 'hit', icon: 'shield' },
        ],
      };
  }
}
