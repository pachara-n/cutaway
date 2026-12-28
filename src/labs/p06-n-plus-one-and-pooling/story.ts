import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

export function renderPoolingStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'n_plus_one': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'N+1 Query ดึงรายการออเดอร์ 1 รอบ แล้ววนลูปยิงหาชื่อลูกค้าแยกอีก 60 รอบ',
        nodes: [
          {
            id: 'app',
            x: 140,
            y: 250,
            kind: 'server',
            color: 'amber',
            label: 'App Server',
            sublabel: 'for (const o of orders)',
            badge: 'วนลูปยิง DB!',
            badgeTone: 'fault',
            visible: true,
          },
          {
            id: 'db',
            x: 540,
            y: 250,
            kind: 'database',
            color: 'rose',
            label: 'Database',
            sublabel: 'โดนยิง 61 Queries!',
            badge: '1 + 60 Round-trips',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-d',
            from: { x: 196, y: 250 },
            to: { x: 482, y: 250 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ยิงซ้ำ 61 รอบ (~320 ms)',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#f59e0b', speed: 2.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'จำนวนรายการ', value: '60 แถว', tone: 'flow', icon: 'db' },
          { label: 'SQL QUERIES', value: '61 รอบ!', tone: 'fault', icon: 'alert' },
          { label: 'เวลารวม', value: '320 ms', tone: 'fault', icon: 'clock' },
          { label: 'ปัญหา', value: 'N+1 Query', tone: 'fault', icon: 'zap' },
        ],
        noteCard: {
          id: 'n1-pain',
          icon: 'flag',
          title: 'ทำไมมันโตเร็วมาก',
          rows: [
            { label: 'ทดสอบ 5 แถว', value: '6 รอบ (ดูเร็วดี)', accent: 'amber' },
            { label: 'ของจริง 200 แถว', value: '→ 201 รอบ (หน่วง!)', accent: 'rose' },
          ],
          footnote: 'เสียเวลาวิ่งไปกลับเครือข่ายซ้ำแล้วซ้ำอีก',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'หน้าตาโค้ด N+1 Query ที่ชอบโผล่ในลูป async/await',
          code: `// ❌ ยิง 1 + N รอบ
const orders = await db.orders.findMany({ take: 60 });
for (const o of orders) {
  o.customer = await db.users.findUnique({ where: { id: o.userId } });
}`,
        },
      };
    }

    case 'orm_lazy': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ORM Lazy Loading แอบยิงคิวรีหลังบ้านทุกครั้งที่อ่าน property ลูกในโค้ด',
        nodes: [
          {
            id: 'code',
            x: 145,
            y: 250,
            kind: 'doc',
            color: 'amber',
            label: 'โค้ดดูสะอาด',
            sublabel: 'order.customer.name',
            badge: 'ซ่อน await ข้างหลัง!',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'orm',
            x: 385,
            y: 250,
            kind: 'cpu',
            color: 'rose',
            label: 'ORM Lazy Load',
            sublabel: 'แอบยิง SQL ทีละแถว',
            badge: 'ตัวการที่มองไม่เห็น',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'db',
            x: 625,
            y: 250,
            kind: 'database',
            color: 'rose',
            label: 'Database',
            sublabel: 'รับคำขอพร่ำเพรื่อ',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-o',
            from: { x: 202, y: 250 },
            to: { x: 326, y: 250 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
          },
          {
            id: 'o-d',
            from: { x: 444, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#f59e0b', speed: 1.6 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ต้นเหตุฮิต', value: 'ORM Lazy Load', tone: 'warn', icon: 'alert' },
          { label: 'วิธีจับ', value: 'เปิด SQL Log', tone: 'hit', icon: 'db' },
          { label: 'อาการ', value: 'SQL ซ้ำเพียบ', tone: 'fault', icon: 'zap' },
          { label: 'AI RISK', value: 'สูง', tone: 'fault', icon: 'cpu' },
        ],
        noteCard: {
          id: 'orm-trap',
          icon: 'pulse',
          title: 'จับให้ทันก่อนขึ้น Prod',
          rows: [
            { label: 'เห็น for-loop + await', value: '→ สงสัย N+1 ทันที', accent: 'rose' },
            { label: 'ตรวจ SQL Log', value: '→ เห็นจำนวนรอบจริง', accent: 'teal' },
          ],
        },
      };
    }

    case 'batch_join': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'รวบเป็น Batch IN หรือ JOIN ทำให้เหลือแค่ 1–2 Queries ไม่ว่า N จะใหญ่แค่ไหน',
        nodes: [
          {
            id: 'app',
            x: 140,
            y: 250,
            kind: 'server',
            color: 'teal',
            label: 'App Server',
            sublabel: 'include / WHERE id IN',
            badge: 'รวบเป็นชุด!',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'db',
            x: 540,
            y: 250,
            kind: 'database',
            color: 'emerald',
            label: 'Database',
            sublabel: 'เหลือแค่ 1–2 Queries!',
            badge: '~12 ms',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-d',
            from: { x: 196, y: 250 },
            to: { x: 482, y: 250 },
            visible: true,
            color: 'teal',
            label: '2 รอบจบ (~12 ms)',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'จำนวนรายการ', value: '200 แถว', tone: 'flow', icon: 'db' },
          { label: 'SQL QUERIES', value: '2 รอบ!', tone: 'hit', icon: 'shield' },
          { label: 'เวลารวม', value: '12 ms', tone: 'hit', icon: 'clock' },
          { label: 'ลดรอบไป', value: '99%', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'batch-win',
          icon: 'bolt',
          title: 'รวบ 1–2 รอบจบเสมอ',
          rows: [
            { label: 'Eager Load / JOIN', value: '1 query', accent: 'teal' },
            { label: 'Batch WHERE id IN', value: '2 queries', accent: 'teal' },
          ],
          footnote: 'ต่อให้ข้อมูลเพิ่มจาก 20 เป็น 200 แถว เวลาแทบไม่ขยับ',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'แก้ N+1 ด้วย Eager Loading (include) หรือ Batch IN',
          code: `// ✅ เหลือแค่ 1–2 queries ไม่ว่าจะมีกี่รายการ
const orders = await db.orders.findMany({
  take: 200,
  include: { customer: true },
});`,
        },
      };
    }

    case 'open_conn_cost': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'การเปิด Connection ใหม่ทุกครั้งต้องผ่าน TCP Handshake TLS และ Auth ซึ่งช้ามาก',
        nodes: [
          {
            id: 'app',
            x: 140,
            y: 250,
            kind: 'server',
            color: 'amber',
            label: 'คำขอใหม่',
            sublabel: 'ต่อท่อใหม่ทุกรอบ',
            visible: true,
          },
          {
            id: 'hand',
            x: 385,
            y: 250,
            kind: 'key',
            color: 'amber',
            label: 'TCP + TLS + Auth',
            sublabel: 'เสียเวลา 30–80 ms',
            badge: 'ต่อใหม่ = ช้า!',
            badgeTone: 'amber',
            highlight: true,
            visible: true,
          },
          {
            id: 'db',
            x: 625,
            y: 250,
            kind: 'database',
            color: 'blue',
            label: 'Database',
            sublabel: 'สร้างโปรเซสใหม่ทุกครั้ง',
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-h',
            from: { x: 196, y: 250 },
            to: { x: 326, y: 250 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.9 },
          },
          {
            id: 'h-d',
            from: { x: 444, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'blue',
            packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'TCP + TLS + AUTH', value: '30–80 ms', tone: 'warn', icon: 'clock' },
          { label: 'QUERY จริง', value: '2 ms', tone: 'hit', icon: 'zap' },
          { label: 'เสียเวลาเปล่า', value: '95%', tone: 'fault', icon: 'cpu' },
          { label: 'ทางแก้', value: 'Conn Pool', tone: 'flow', icon: 'shield' },
        ],
        noteCard: {
          id: 'conn-cost',
          icon: 'clock',
          title: 'เปิด-ปิดท่อแพงกว่าตัวคิวรี',
          rows: [
            { label: 'ต่อท่อใหม่ทุกรอบ', value: '30–80 ms', accent: 'rose' },
            { label: 'ตัว Query จริง', value: 'แค่ ~2 ms', accent: 'teal' },
          ],
        },
      };
    }

    case 'conn_pool': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Connection Pool พักท่อที่เปิดไว้แล้วมาใช้ซ้ำ ช่วยตัดเวลา Handshake เหลือศูนย์',
        nodes: [
          {
            id: 'app',
            x: 140,
            y: 250,
            kind: 'server',
            color: 'teal',
            label: 'App Server',
            sublabel: 'ยืมท่อ → ใช้ → คืน',
            visible: true,
          },
          {
            id: 'pool',
            x: 385,
            y: 250,
            kind: 'bucket',
            color: 'teal',
            label: 'Connection Pool',
            sublabel: 'ท่อเปิดรอไว้ 10 เส้น',
            badge: 'ใช้ซ้ำทันที!',
            badgeTone: 'teal',
            metaSlots: ['c1', 'c2', 'c3', 'c4'],
            highlight: true,
            visible: true,
          },
          {
            id: 'db',
            x: 625,
            y: 250,
            kind: 'database',
            color: 'emerald',
            label: 'Database',
            sublabel: 'ทำงานอย่างเดียว ~2 ms',
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-p',
            from: { x: 196, y: 250 },
            to: { x: 326, y: 250 },
            visible: true,
            color: 'teal',
            label: 'ยืม / คืน',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.1 },
          },
          {
            id: 'p-d',
            from: { x: 444, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.1 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'HANDSHAKE', value: '0 ms (ซ้ำ)', tone: 'hit', icon: 'zap' },
          { label: 'ท่อพร้อมใช้', value: '10 เส้น', tone: 'hit', icon: 'db' },
          { label: 'เวลาตอบ', value: '~2 ms', tone: 'hit', icon: 'clock' },
          { label: 'สถานะ', value: 'นิ่งและเร็ว', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'pool-reuse',
          icon: 'shield',
          title: 'หัวใจของ Connection Pool',
          rows: [
            { label: 'เปิดท่อค้างไว้', value: 'ยืมมาใช้แล้วรีบคืน', accent: 'teal' },
            { label: 'กติกาสำคัญ', value: 'ห้ามถือท่อค้างนาน!', accent: 'amber' },
          ],
        },
      };
    }

    case 'pool_starved': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ถือ Transaction ค้างรอ Payment API ทำให้ท่อใน Pool เต็มหมดจนคำขอใหม่ Timeout',
        nodes: [
          {
            id: 'q',
            x: 140,
            y: 250,
            kind: 'queue',
            color: 'rose',
            label: 'คิวรอท่อล้น!',
            sublabel: '90 req ยืนรอ Timeout',
            badge: 'Pool Starvation',
            badgeTone: 'fault',
            metaSlots: ['wait', 'wait', 'wait'],
            fault: true,
            visible: true,
          },
          {
            id: 'pool',
            x: 385,
            y: 250,
            kind: 'bucket',
            color: 'rose',
            label: 'Pool เต็ม 10/10',
            sublabel: 'ค้างรอ HTTP ภายนอก',
            badge: 'ท่อไม่ยอมคืน!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'ext',
            x: 625,
            y: 68,
            kind: 'tower',
            color: 'amber',
            label: 'Payment API ช้า',
            sublabel: 'รอ 3 วินาทีกลาง Tx!',
            visible: true,
          },
          {
            id: 'db',
            x: 625,
            y: 250,
            kind: 'database',
            color: 'slate',
            label: 'Database ว่างอยู่',
            sublabel: 'ไม่ได้ช้าที่ DB เลย',
            dimmed: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'q-p',
            from: { x: 196, y: 250 },
            to: { x: 326, y: 250 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
          {
            id: 'p-e',
            from: { x: 438, y: 215 },
            to: { x: 572, y: 108 },
            visible: true,
            color: 'amber',
            dashed: true,
            label: 'รอ API กลาง Tx',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fb7185', speed: 0.7 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ท่อถูกยึด', value: '10 / 10', tone: 'fault', icon: 'alert' },
          { label: 'คิวรอท่อ', value: '90 req', tone: 'fault', icon: 'users' },
          { label: 'DB CPU', value: '8% (ว่าง!)', tone: 'hit', icon: 'cpu' },
          { label: 'สาเหตุ', value: 'ถือท่อรอ API', tone: 'fault', icon: 'clock' },
        ],
        noteCard: {
          id: 'starve-card',
          icon: 'flag',
          title: 'ข้อห้ามเด็ดขาด',
          rows: [
            { label: 'ใน BEGIN ... COMMIT', value: 'ห้ามยิง HTTP นอก!', accent: 'rose' },
            { label: 'ผลลัพธ์', value: 'ท่อถูกยึดจน Timeout', accent: 'rose' },
          ],
          footnote: 'ยิง API นอกให้จบก่อน แล้วค่อยเปิด Transaction สั้นๆ',
        },
      };
    }

    case 'pool_oversized': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เปิด Connection Pool ใหญ่ถึง 500 ท่อบน DB ที่มี 4 CPU Core ทำให้เกิด Context Switching จนยิ่งช้าลง',
        nodes: [
          {
            id: 'pool',
            x: 145,
            y: 250,
            kind: 'bucket',
            color: 'rose',
            label: 'Pool 500 ท่อ!',
            sublabel: 'อัดเข้า DB พร้อมกัน',
            badge: 'ใหญ่เกินกำลังเครื่อง',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'db',
            x: 420,
            y: 250,
            kind: 'cpu',
            color: 'rose',
            label: 'DB (มีแค่ 4 Cores)',
            sublabel: 'สลับงานไปมาจนค้าง!',
            badge: 'Context Switch Thrash',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'ram',
            x: 625,
            y: 250,
            kind: 'disk',
            color: 'amber',
            label: 'RAM พุ่งหนัก',
            sublabel: '~5–10 MB ต่อท่อ',
            visible: true,
          },
        ],
        links: [
          {
            id: 'p-d',
            from: { x: 204, y: 250 },
            to: { x: 360, y: 250 },
            visible: true,
            color: 'rose',
            fault: true,
            label: '500 Active',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 2.0 },
          },
          {
            id: 'd-r',
            from: { x: 478, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.3 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'POOL SIZE', value: '500 ท่อ', tone: 'fault', icon: 'db' },
          { label: 'DB CPU', value: '98% (Thrash)', tone: 'fault', icon: 'cpu' },
          { label: 'RAM PER CONN', value: '5–10 MB', tone: 'warn', icon: 'alert' },
          { label: 'THROUGHPUT', value: 'ตกฮวบ!', tone: 'fault', icon: 'zap' },
        ],
        noteCard: {
          id: 'oversize-myth',
          icon: 'flag',
          title: 'ทำไม Pool ใหญ่ยิ่งช้า',
          rows: [
            { label: '4 CPU Cores', value: 'ทำพร้อมกันได้ 4 งาน', accent: 'teal' },
            { label: 'อัดเข้ามา 500 ท่อ', value: '→ CPU เสียเวลาสลับงาน', accent: 'rose' },
          ],
          footnote: 'ท่อ Active ที่เหมาะมักอยู่ที่ ~2–4 เท่าของ CPU Core',
        },
      };
    }

    case 'many_pods': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ขยาย App เป็น 20 Pods โดยแต่ละ Pod เปิด Pool 20 ท่อ ทำให้ DB โดนยิงรวม 400 ท่อ',
        nodes: [
          {
            id: 'pods',
            x: 145,
            y: 250,
            kind: 'tower',
            color: 'amber',
            label: '20 App Pods',
            sublabel: 'Pod ละ 20 connections',
            badge: '20 × 20 = 400!',
            badgeTone: 'fault',
            visible: true,
          },
          {
            id: 'db',
            x: 540,
            y: 250,
            kind: 'database',
            color: 'rose',
            label: 'DB max_conn เต็ม!',
            sublabel: 'too many clients already',
            badge: 'Error 53300',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'p-d',
            from: { x: 204, y: 250 },
            to: { x: 482, y: 250 },
            visible: true,
            color: 'rose',
            fault: true,
            label: '400 ท่อชนตรง!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.7 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'APP PODS', value: '20 Pods', tone: 'warn', icon: 'users' },
          { label: 'ท่อรวมทั้งหมด', value: '400 ท่อ!', tone: 'fault', icon: 'alert' },
          { label: 'สูตรเช็ก', value: 'Pods × Pool', tone: 'flow', icon: 'cpu' },
          { label: 'ทางแก้', value: 'PgBouncer', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'pods-math',
          icon: 'pulse',
          title: 'ลืมคูณจำนวน Pod กันบ่อย',
          rows: [
            { label: 'ดูใน Config 1 Pod', value: 'แค่ 20 (ดูน้อยดี)', accent: 'amber' },
            { label: 'Autoscale 20 Pods', value: '→ กลายเป็น 400 ท่อ!', accent: 'rose' },
          ],
        },
      };
    }

    case 'pgbouncer': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'วาง PgBouncer โหมด Transaction Pooling คั่นกลางเพื่อรวม 400 ท่อให้เหลือ 16 ท่อจริงฝั่ง DB',
        nodes: [
          {
            id: 'pods',
            x: 135,
            y: 250,
            kind: 'tower',
            color: 'blue',
            label: '20 App Pods',
            sublabel: '400 Client Conns',
            visible: true,
          },
          {
            id: 'pgb',
            x: 380,
            y: 250,
            kind: 'shield',
            color: 'teal',
            label: 'PgBouncer',
            sublabel: 'Transaction Pooling',
            badge: 'รวม 400 → 16!',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'db',
            x: 625,
            y: 250,
            kind: 'database',
            color: 'emerald',
            label: 'Database',
            sublabel: '16 ท่อจริง นิ่งสบาย',
            badge: 'CPU 32%',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'p-b',
            from: { x: 192, y: 250 },
            to: { x: 322, y: 250 },
            visible: true,
            color: 'blue',
            label: '400 ท่อ',
            labelTone: 'neutral',
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 1.2 },
          },
          {
            id: 'b-d',
            from: { x: 438, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'emerald',
            label: '16 Active',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'CLIENT CONNS', value: '400 ท่อ', tone: 'flow', icon: 'users' },
          { label: 'DB ACTIVE', value: '16 ท่อ', tone: 'hit', icon: 'shield' },
          { label: 'DB CPU', value: '32%', tone: 'hit', icon: 'cpu' },
          { label: 'โหมด', value: 'Transaction', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'pgb-card',
          icon: 'shield',
          title: 'สเกลหลาย Pod อย่างปลอดภัย',
          rows: [
            { label: 'ฝั่ง App', value: 'รองรับหลายร้อยท่อ', accent: 'teal' },
            { label: 'ฝั่ง DB จริง', value: 'คุมแค่ 16 ท่อพอดี Core', accent: 'teal' },
          ],
          footnote: 'คืนท่อเข้า Pool ทันทีที่จบแต่ละ Transaction',
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุปวิธีแก้ N+1 Query และจัดการ Connection Pooling',
        nodes: [
          {
            id: 'n1',
            x: 145,
            y: 250,
            kind: 'server',
            color: 'teal',
            label: 'Batch IN / JOIN',
            sublabel: 'ฆ่า N+1 เหลือ 1–2 รอบ',
            highlight: true,
            visible: true,
          },
          {
            id: 'pool',
            x: 380,
            y: 250,
            kind: 'bucket',
            color: 'blue',
            label: 'Pool พอดีเครื่อง',
            sublabel: 'ไม่ถือท่อรอ API นอก',
            visible: true,
          },
          {
            id: 'pgb',
            x: 615,
            y: 250,
            kind: 'shield',
            color: 'emerald',
            label: 'PgBouncer',
            sublabel: 'รวมท่อหลาย Pod',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'l1',
            from: { x: 202, y: 250 },
            to: { x: 322, y: 250 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'l2',
            from: { x: 438, y: 250 },
            to: { x: 558, y: 250 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'N+1 FIX', value: 'Batch / JOIN', tone: 'hit', icon: 'zap' },
          { label: 'TX SAFETY', value: 'ห้ามรอ API', tone: 'warn', icon: 'clock' },
          { label: 'POOL SIZE', value: 'พอดี Core', tone: 'hit', icon: 'cpu' },
          { label: 'SCALE PODS', value: 'PgBouncer', tone: 'hit', icon: 'shield' },
        ],
      };
    }
  }
}
