import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

export function renderTestingStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'ice_cream': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'อัด E2E Test เยอะเกินไปแบบ Ice-Cream Cone ทำให้ CI รันช้าเกือบครึ่งชั่วโมง',
        nodes: [
          {
            id: 'e2e',
            x: 150,
            y: 255,
            kind: 'laptop',
            color: 'rose',
            label: 'E2E 200 เคส',
            sublabel: 'เปิด Browser ทุกปุ่ม',
            badge: 'ช้า 30 นาที!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'ci',
            x: 380,
            y: 255,
            kind: 'server',
            color: 'amber',
            label: 'CI Pipeline',
            sublabel: 'ทีมรอนานจนเบื่อ',
            badge: 'คอขวด!',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'app',
            x: 620,
            y: 255,
            kind: 'database',
            color: 'blue',
            label: 'Full Stack',
            sublabel: 'แดงทีไล่หาต้นตอยาก',
            visible: true,
          },
        ],
        links: [
          {
            id: 'e-c',
            from: { x: 208, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'รันนานมาก',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 0.6 },
          },
          {
            id: 'c-a',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#38bdf8', speed: 0.7 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'เวลา CI', value: '30 นาที', tone: 'fault', icon: 'clock' },
          { label: 'FLAKY', value: 'สูงมาก', tone: 'fault', icon: 'alert' },
          { label: 'ไล่ต้นตอ', value: 'ยากมาก', tone: 'warn', icon: 'zap' },
          { label: 'รูปทรง', value: 'Ice-Cream', tone: 'fault', icon: 'db' },
        ],
        noteCard: {
          id: 'ice-cream-note',
          icon: 'flag',
          title: 'Ice-Cream Cone',
          rows: [
            { label: 'E2E 200 เคส', value: '20–40 นาที', accent: 'rose' },
            { label: 'แดง 1 จุด', value: 'ต้องไล่ดูทั้ง UI→DB', accent: 'amber' },
          ],
          footnote: 'E2E ดีที่สุดสำหรับตรวจเส้นทางสำคัญ ไม่ใช่ทุกปุ่มย่อย',
        },
      };
    }

    case 'flaky_tests': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เทส Flaky พังสุ่มเพราะแอนิเมชันช้า 0.2 วินาที ทำให้ทีมเริ่มกด Re-run จนไม่สนแจ้งเตือนสีแดง',
        nodes: [
          {
            id: 'timer',
            x: 150,
            y: 255,
            kind: 'cpu',
            color: 'amber',
            label: 'Animation ช้า',
            sublabel: '0.2 วินาที',
            visible: true,
          },
          {
            id: 'test',
            x: 380,
            y: 255,
            kind: 'server',
            color: 'rose',
            label: 'E2E Test',
            sublabel: 'แดงทั้งที่โค้ดถูก!',
            badge: 'Flaky!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'team',
            x: 620,
            y: 255,
            kind: 'laptop',
            color: 'slate',
            label: 'ทีมพัฒนา',
            sublabel: 'กด Re-run / ปิดทิ้ง',
            badge: 'เลิกเชื่อ CI',
            badgeTone: 'amber',
            visible: true,
          },
        ],
        links: [
          {
            id: 't-te',
            from: { x: 208, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.1 },
          },
          {
            id: 'te-tm',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'rose',
            dashed: true,
            fault: true,
            label: 'แดงหลอกซ้ำๆ',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'FLAKY', value: '30%+', tone: 'fault', icon: 'alert' },
          { label: 'ความเชื่อใจ', value: 'พังทลาย', tone: 'fault', icon: 'users' },
          { label: 'นิสัยทีม', value: 'กด Re-run', tone: 'warn', icon: 'clock' },
          { label: 'บั๊กจริง', value: 'ปนมองข้าม', tone: 'fault', icon: 'shield' },
        ],
        noteCard: {
          id: 'flaky-note',
          icon: 'bolt',
          title: 'อันตรายของ Flaky Test',
          rows: [
            { label: 'แดงปลอมบ่อยๆ', value: '→ คนเลิกสนใจ', accent: 'rose' },
            { label: 'วันพังจริง', value: 'นึกว่า Flaky เลยปล่อยผ่าน', accent: 'amber' },
          ],
          footnote: 'เทสที่ดีต้องให้ผลเหมือนเดิมทุกรอบที่รัน',
        },
      };
    }

    case 'over_mocked': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Unit Test Mock Database ออกหมดจนได้ Coverage 100% แต่ SQL พังบน Production',
        nodes: [
          {
            id: 'unit',
            x: 145,
            y: 255,
            kind: 'cpu',
            color: 'emerald',
            label: 'Unit Tests',
            sublabel: 'Mock DB ปลอม',
            badge: 'เขียว 100%!',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'gap',
            x: 380,
            y: 255,
            kind: 'shield',
            color: 'rose',
            label: 'จุดบอด SQL',
            sublabel: 'ไม่เคยต่อของจริง',
            badge: 'ชื่อคอลัมน์ผิด!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'db',
            x: 620,
            y: 255,
            kind: 'database',
            color: 'rose',
            label: 'Prod DB',
            sublabel: '500 Error ทันที!',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'u-g',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'amber',
            dashed: true,
            label: 'Coverage 100%',
            labelTone: 'amber',
            packet: { mode: 'none' },
          },
          {
            id: 'g-d',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'หลุดขึ้น Prod!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'COVERAGE', value: '100%', tone: 'warn', icon: 'zap' },
          { label: 'จับบั๊กจริง', value: '12%', tone: 'fault', icon: 'shield' },
          { label: 'MOCK', value: 'เยอะเกิน', tone: 'fault', icon: 'db' },
          { label: 'ความมั่นใจ', value: 'หลอกตา', tone: 'fault', icon: 'alert' },
        ],
        noteCard: {
          id: 'over-mock-note',
          icon: 'flag',
          title: 'เขียวปลอมจาก Mock',
          rows: [
            { label: 'Mock DB ตอบเอง', value: '→ SQL ไม่เคยรันจริง', accent: 'rose' },
            { label: 'เปลี่ยน Schema', value: '→ เทสยังเขียวเฉย', accent: 'amber' },
          ],
          footnote: 'AI ชอบเขียนเทสแบบนี้มาก ต้องคอยเช็กเสมอ',
        },
      };
    }

    case 'coverage_myth': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Line Coverage แค่นับบรรทัดที่ถูกรันผ่าน ไม่ได้บอกว่า Assertion ตรวจค่าถูกจริงหรือเปล่า',
        nodes: [
          {
            id: 'code',
            x: 150,
            y: 255,
            kind: 'doc',
            color: 'blue',
            label: 'โค้ด 10 บรรทัด',
            sublabel: 'รันผ่านครบทุกบรรทัด',
            visible: true,
          },
          {
            id: 'cov',
            x: 380,
            y: 255,
            kind: 'bucket',
            color: 'amber',
            label: 'Line Coverage',
            sublabel: 'นับแค่ "เคยรัน"',
            badge: '100% หลอกตา',
            badgeTone: 'amber',
            highlight: true,
            visible: true,
          },
          {
            id: 'bug',
            x: 620,
            y: 255,
            kind: 'shield',
            color: 'rose',
            label: 'Assertion อ่อน',
            sublabel: 'toBeDefined()',
            badge: 'บั๊กหลุดสบาย',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-cov',
            from: { x: 208, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'amber',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.9 },
          },
          {
            id: 'cov-b',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'rose',
            dashed: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'COVERAGE', value: '100%', tone: 'warn', icon: 'zap' },
          { label: 'ASSERTION', value: 'อ่อนมาก', tone: 'fault', icon: 'alert' },
          { label: 'ค่าขอบ', value: 'ไม่ได้เทส', tone: 'fault', icon: 'db' },
          { label: 'สถานะ', value: 'ประมาท', tone: 'warn', icon: 'shield' },
        ],
        noteCard: {
          id: 'cov-myth-note',
          icon: 'pulse',
          title: 'Coverage ≠ คุณภาพ',
          rows: [
            { label: 'Coverage บอก', value: 'บรรทัดไหนถูกรัน', accent: 'amber' },
            { label: 'ไม่ได้บอก', value: 'ผลลัพธ์ถูกต้องจริงไหม', accent: 'rose' },
          ],
          footnote: 'เลข 100% หลอกให้มั่นใจได้ ถ้าไม่มี Assertion ที่คมพอ',
        },
      };
    }

    case 'unit_layer': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Unit Test เหมาะที่สุดกับ Pure Logic สูตรคำนวณ และ Edge Case เพราะรันจบใน 1 ms',
        nodes: [
          {
            id: 'input',
            x: 150,
            y: 255,
            kind: 'doc',
            color: 'blue',
            label: 'Edge Cases',
            sublabel: '0 · -1 · >= 18',
            visible: true,
          },
          {
            id: 'pure',
            x: 380,
            y: 255,
            kind: 'cpu',
            color: 'teal',
            label: 'Pure Logic',
            sublabel: 'calcDiscount()',
            badge: 'รัน 1 ms!',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'out',
            x: 620,
            y: 255,
            kind: 'shield',
            color: 'emerald',
            label: 'Assert ผลตรงๆ',
            sublabel: 'ไม่ต้อง Mock อะไร',
            badge: 'คุ้มมาก',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'i-p',
            from: { x: 208, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'teal',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.3 },
          },
          {
            id: 'p-o',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'emerald',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.3 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ชั้น', value: 'Unit Test', tone: 'flow', icon: 'cpu' },
          { label: 'ความเร็ว', value: '1 ms', tone: 'hit', icon: 'clock' },
          { label: 'เหมาะกับ', value: 'Pure Logic', tone: 'hit', icon: 'zap' },
          { label: 'MOCK', value: '0 ตัว', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'unit-note',
          icon: 'bolt',
          title: 'จุดแข็งของ Unit Test',
          rows: [
            { label: 'สูตรราคา / ภาษี / สิทธิ์', value: 'ไล่ Edge Case ครบ', accent: 'teal' },
            { label: 'ไม่ต้องต่อ DB / เน็ต', value: 'รันพันเคสใน 1 วิ', accent: 'teal' },
          ],
          footnote: 'คู่กับ Static Types (TypeScript) ช่วยจับบั๊กไวตั้งแต่พิมพ์',
        },
      };
    }

    case 'integration_core': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Integration Test ยิงผ่าน API เข้า Test DB จริง เป็นแกนหลักที่จับบั๊กได้คุ้มเวลาที่สุด',
        nodes: [
          {
            id: 'req',
            x: 140,
            y: 255,
            kind: 'laptop',
            color: 'blue',
            label: 'Test Request',
            sublabel: 'POST /orders',
            visible: true,
          },
          {
            id: 'api',
            x: 375,
            y: 255,
            kind: 'server',
            color: 'emerald',
            label: 'API จริง',
            sublabel: 'Route + AuthZ + SQL',
            badge: 'ROI สูงสุด!',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'db',
            x: 620,
            y: 255,
            kind: 'database',
            color: 'teal',
            label: 'Test DB จริง',
            sublabel: 'ไม่ Mock SQL',
            badge: 'จับบั๊ก 91%',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'r-a',
            from: { x: 196, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'a-d',
            from: { x: 432, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'teal',
            label: 'ตรวจ Query จริง',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ชั้น', value: 'Integration', tone: 'hit', icon: 'db' },
          { label: 'จับบั๊กจริง', value: '91%', tone: 'hit', icon: 'shield' },
          { label: 'เวลา CI', value: '~20 วิ', tone: 'hit', icon: 'clock' },
          { label: 'ROI', value: 'สูงที่สุด', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'integration-note',
          icon: 'shield',
          title: 'แกนหลัก: Testing Trophy',
          rows: [
            { label: 'ตรวจรอบเดียวจบ', value: 'AuthZ + SQL + Schema', accent: 'teal' },
            { label: 'Mock เฉพาะ', value: 'API นอก (Stripe ฯลฯ)', accent: 'amber' },
          ],
          footnote: 'รันกับ Postgres/SQLite จริงใน CI ใช้เวลาแค่หลักสิบวินาที',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'Integration Test: ยิงผ่าน API เข้า Test DB จริง แล้วตรวจผลในตาราง',
          code: `it('creates order and deducts stock atomically', async () => {
  const res = await app.request('/orders', { method: 'POST', body: JSON.stringify({ sku: 'A1', qty: 2 }) });
  expect(res.status).toBe(201);
  const row = await db.inventory.findUnique({ where: { sku: 'A1' } });
  expect(row?.stock).toBe(8); // ตรวจผลจริงจาก Test DB
});`,
        },
      };
    }

    case 'e2e_thin': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'คัด E2E เฉพาะเส้นทางทำเงินหลัก 5–15 เคส เพื่อไม่ให้ CI ช้าและ Flaky',
        nodes: [
          {
            id: 'login',
            x: 145,
            y: 255,
            kind: 'key',
            color: 'teal',
            label: 'Login',
            sublabel: 'Critical Path #1',
            visible: true,
          },
          {
            id: 'checkout',
            x: 380,
            y: 255,
            kind: 'laptop',
            color: 'emerald',
            label: 'Checkout',
            sublabel: 'Critical Path #2',
            badge: '5–15 เคสเท่านั้น',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'ci',
            x: 620,
            y: 255,
            kind: 'shield',
            color: 'violet',
            label: 'CI เร็ว & นิ่ง',
            sublabel: 'Flaky ต่ำมาก',
            badge: '2 นาทีจบ',
            badgeTone: 'violet',
            visible: true,
          },
        ],
        links: [
          {
            id: 'l-c',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'teal',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'c-ci',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'violet',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'E2E', value: '5–15 เคส', tone: 'flow', icon: 'users' },
          { label: 'เวลา CI', value: '~2 นาที', tone: 'hit', icon: 'clock' },
          { label: 'FLAKY', value: '< 2%', tone: 'hit', icon: 'shield' },
          { label: 'โฟกัส', value: 'เส้นทำเงิน', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'e2e-note',
          icon: 'clock',
          title: 'E2E บางๆ แต่คม',
          rows: [
            { label: 'ควรทำ E2E', value: 'Login · ซื้อของ · จ่ายเงิน', accent: 'teal' },
            { label: 'ไม่ต้องทำ E2E', value: 'ทุก Edge Case ของฟอร์ม', accent: 'amber' },
          ],
          footnote: 'เอา Edge Case ย่อยๆ ไปไว้ชั้น Unit/Integration จะไวกว่าเยอะ',
        },
      };
    }

    case 'behavior_test': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เทสจากพฤติกรรมภายนอก (Input -> Output) ทำให้ Refactor เปลี่ยนชื่อฟังก์ชันภายในได้โดยเทสไม่พัง',
        nodes: [
          {
            id: 'in',
            x: 145,
            y: 255,
            kind: 'doc',
            color: 'blue',
            label: 'Input',
            sublabel: 'ยอดซื้อ 1,000 ฿',
            visible: true,
          },
          {
            id: 'box',
            x: 380,
            y: 255,
            kind: 'server',
            color: 'teal',
            label: 'กล่องดำ',
            sublabel: 'Refactor ข้างในได้',
            badge: 'ไม่จับชื่อเมธอด',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'out',
            x: 620,
            y: 255,
            kind: 'shield',
            color: 'emerald',
            label: 'Output / State',
            sublabel: 'ลดเหลือ 900 ฿',
            badge: 'เทสยังเขียว ✓',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'i-b',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'teal',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'b-o',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'emerald',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'วิธีเทส', value: 'พฤติกรรม', tone: 'hit', icon: 'shield' },
          { label: 'REFACTOR', value: 'ไม่พังมั่ว', tone: 'hit', icon: 'zap' },
          { label: 'เลี่ยง', value: 'Spy ภายใน', tone: 'flow', icon: 'cpu' },
          { label: 'ดูแลง่าย', value: 'มาก', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'behavior-note',
          icon: 'shield',
          title: 'Behavior vs ไส้ใน',
          rows: [
            { label: '❌ เทสไส้ใน', value: 'toHaveBeenCalledTimes(2)', accent: 'rose' },
            { label: '✅ เทสพฤติกรรม', value: 'ยอดคงเหลือ / DB ถูกต้อง', accent: 'teal' },
          ],
          footnote: 'เปลี่ยนวิธีเขียนข้างในแต่ผลเหมือนเดิม → เทสต้องยังเขียว',
        },
      };
    }

    case 'mutation_test': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Mutation Testing แกล้งแก้เงื่อนไขในโค้ดเช่น >= เป็น > ถ้าเทสยังเขียวแสดงว่าจุดบอด',
        nodes: [
          {
            id: 'mutant',
            x: 145,
            y: 255,
            kind: 'cpu',
            color: 'violet',
            label: 'แกล้งใส่บั๊ก',
            sublabel: 'age >= 18 → > 18',
            badge: 'Mutant',
            badgeTone: 'violet',
            visible: true,
          },
          {
            id: 'suite',
            x: 380,
            y: 255,
            kind: 'shield',
            color: 'emerald',
            label: 'Test Suite',
            sublabel: 'มีเคส age = 18!',
            badge: 'Killed! (แดง)',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'score',
            x: 620,
            y: 255,
            kind: 'bucket',
            color: 'teal',
            label: 'เทสแข็งแรง',
            sublabel: 'กันบั๊ก Off-by-1',
            badge: 'Score สูง',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'm-s',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'violet',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 1.0 },
          },
          {
            id: 's-sc',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'emerald',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'MUTATION', value: 'Killed ✓', tone: 'hit', icon: 'shield' },
          { label: 'จุดบอด', value: 'จับได้', tone: 'hit', icon: 'zap' },
          { label: 'ค่าขอบ', value: '17 & 18', tone: 'flow', icon: 'db' },
          { label: 'OFF-BY-1', value: 'กันอยู่', tone: 'hit', icon: 'cpu' },
        ],
        noteCard: {
          id: 'mutation-note',
          icon: 'bolt',
          title: 'Mutation Testing',
          rows: [
            { label: 'เทสแดง (Killed)', value: 'Assertion แข็งแรง ✓', accent: 'teal' },
            { label: 'เทสเขียว (Survived)', value: 'มีจุดบอดต้องเติมเคส!', accent: 'rose' },
          ],
          footnote: 'ถ้าเงื่อนไขคือ >= 18 ต้องเทสทั้ง 17 และ 18 ไม่ใช่แค่ 25',
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุป Testing Trophy: Unit + Integration จริง + E2E บางๆ พร้อมเทสพฤติกรรม',
        nodes: [
          {
            id: 'unit',
            x: 135,
            y: 255,
            kind: 'cpu',
            color: 'blue',
            label: 'Unit',
            sublabel: 'Pure Logic',
            visible: true,
          },
          {
            id: 'int',
            x: 375,
            y: 68,
            kind: 'database',
            color: 'emerald',
            label: 'Integration จริง',
            sublabel: 'แกนหลักคุ้มที่สุด',
            badge: 'ROI สูงสุด',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'beh',
            x: 375,
            y: 255,
            kind: 'shield',
            color: 'teal',
            label: 'Behavior + Boundary',
            sublabel: 'Refactor ไม่พัง',
            visible: true,
          },
          {
            id: 'e2e',
            x: 620,
            y: 255,
            kind: 'laptop',
            color: 'violet',
            label: 'E2E บางๆ',
            sublabel: '5–15 เส้นหลัก',
            visible: true,
          },
        ],
        links: [
          {
            id: 'u-b',
            from: { x: 192, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'blue',
            packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 0.9 },
          },
          {
            id: 'i-b',
            from: { x: 375, y: 148 },
            to: { x: 375, y: 202 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.85 },
          },
          {
            id: 'b-e',
            from: { x: 432, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'violet',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'UNIT', value: 'Pure Logic', tone: 'flow', icon: 'cpu' },
          { label: 'INTEGR.', value: 'แกนหลัก', tone: 'hit', icon: 'db' },
          { label: 'E2E', value: '5–15 เคส', tone: 'flow', icon: 'users' },
          { label: 'คุณภาพ', value: 'Mutation', tone: 'hit', icon: 'shield' },
        ],
      };
    }
  }
}
