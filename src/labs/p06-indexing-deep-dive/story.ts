import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

export function renderIndexingStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'full_scan': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ไม่มี Index ทำให้ต้องเปิดอ่านทุกแถวทั้ง 100,000 แถวบนดิสก์',
        nodes: [
          {
            id: 'query',
            x: 135,
            y: 250,
            kind: 'server',
            color: 'blue',
            label: 'คำสั่งค้นหา',
            sublabel: 'WHERE user_id = 42',
            visible: true,
          },
          {
            id: 'disk',
            x: 385,
            y: 250,
            kind: 'disk',
            color: 'rose',
            label: 'ตาราง orders',
            sublabel: 'เปิดอ่าน 100,000 แถว!',
            badge: 'Full Table Scan',
            badgeTone: 'fault',
            metaSlots: ['1', '2', '3', '4', '5', '6'],
            fault: true,
            visible: true,
          },
          {
            id: 'out',
            x: 625,
            y: 250,
            kind: 'laptop',
            color: 'rose',
            label: 'หน้าเว็บค้าง',
            sublabel: '~350 ms',
            badge: 'ช้าเกินไป!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'q-d',
            from: { x: 192, y: 250 },
            to: { x: 326, y: 250 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ไล่ทุกหน้า',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
          {
            id: 'd-o',
            from: { x: 444, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'rose',
            fault: true,
            label: '~350 ms',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'แถวที่อ่าน', value: '100,000', tone: 'fault', icon: 'db' },
          { label: 'ก้าวที่เดิน', value: 'ทั้งตาราง', tone: 'fault', icon: 'cpu' },
          { label: 'เวลาค้นหา', value: '350 ms', tone: 'fault', icon: 'clock' },
          { label: 'สถานะ', value: 'ไม่มี Index', tone: 'fault', icon: 'alert' },
        ],
        noteCard: {
          id: 'no-index-pain',
          icon: 'flag',
          title: 'เหมือนหนังสือไม่มีสารบัญ',
          rows: [
            { label: 'ตอนมี 100 แถว', value: 'เร็ว (< 1 ms)', accent: 'amber' },
            { label: 'พอมี 100,000 แถว', value: '→ อ่านหมดทุกแถว', accent: 'rose' },
          ],
          footnote: 'ยิ่งตารางโต คิวรีก็ยิ่งช้าตามเป็นเส้นตรง',
        },
      };
    }

    case 'btree_hops': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สารบัญแบบ B+Tree ย่อแสนแถวให้ค้นเจอได้ในแค่ 3 ก้าว',
        nodes: [
          {
            id: 'root',
            x: 380,
            y: 68,
            kind: 'tree',
            color: 'amber',
            label: 'Root · สารบัญชั้นบน',
            sublabel: 'ป้ายบอกทางหลายร้อยกิ่ง',
            badge: 'ก้าวที่ 1',
            badgeTone: 'amber',
            metaSlots: ['10', '42', '80'],
            highlight: true,
            visible: true,
          },
          {
            id: 'left',
            x: 170,
            y: 250,
            kind: 'tree',
            color: 'slate',
            label: 'กิ่งซ้าย (1–40)',
            sublabel: 'ข้ามทิ้งทั้งกิ่ง!',
            dimmed: true,
            visible: true,
          },
          {
            id: 'right',
            x: 380,
            y: 250,
            kind: 'tree',
            color: 'amber',
            label: 'กิ่งขวา (41–99)',
            sublabel: 'เลือกทางนี้ทางเดียว',
            badge: 'ก้าวที่ 2',
            badgeTone: 'amber',
            highlight: true,
            visible: true,
          },
          {
            id: 'leaf',
            x: 615,
            y: 250,
            kind: 'bucket',
            color: 'teal',
            label: 'โหนดใบเป้าหมาย',
            sublabel: 'เจอ user_id = 42',
            badge: 'ก้าวที่ 3',
            badgeTone: 'teal',
            metaSlots: ['*42', '42', '43'],
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'r-g',
            from: { x: 380, y: 148 },
            to: { x: 380, y: 198 },
            visible: true,
            color: 'amber',
            label: 'user=42',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.0 },
          },
          {
            id: 'g-l',
            from: { x: 438, y: 250 },
            to: { x: 556, y: 250 },
            visible: true,
            color: 'teal',
            label: 'ลงถึงใบ',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'แถวในตาราง', value: '100,000', tone: 'flow', icon: 'db' },
          { label: 'ก้าวที่เดิน', value: '3 hops', tone: 'hit', icon: 'zap' },
          { label: 'เวลาค้นหา', value: '< 2 ms', tone: 'hit', icon: 'clock' },
          { label: 'โครงสร้าง', value: 'B+Tree', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'btree-shallow',
          icon: 'bolt',
          title: 'ทำไมเตี้ยแค่ 3 ชั้น',
          rows: [
            { label: '1 หน้าดิสก์จุตัวชี้', value: 'หลายร้อยกิ่ง', accent: 'amber' },
            { label: 'แสนถึงล้านแถว', value: 'โดดแค่ 3–4 ก้าว', accent: 'teal' },
          ],
          footnote: 'ข้ามข้อมูลที่ไม่เกี่ยวทิ้งไปได้ 99.9% ทันที',
        },
      };
    }

    case 'linked_leaves': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'โหนดใบด้านล่างของ B+Tree เชื่อมต่อกันเป็นแถวให้กวาดช่วงข้อมูลต่อเนื่องได้ทันที',
        nodes: [
          {
            id: 'leaf1',
            x: 155,
            y: 250,
            kind: 'bucket',
            color: 'teal',
            label: 'ใบ A (1–10)',
            sublabel: 'เริ่มตรงนี้',
            metaSlots: ['8', '9', '10'],
            highlight: true,
            visible: true,
          },
          {
            id: 'leaf2',
            x: 380,
            y: 250,
            kind: 'bucket',
            color: 'blue',
            label: 'ใบ B (11–20)',
            sublabel: 'กวาดต่อได้เลย',
            badge: 'เรียงรอไว้แล้ว',
            badgeTone: 'teal',
            metaSlots: ['11', '12', '13'],
            highlight: true,
            visible: true,
          },
          {
            id: 'leaf3',
            x: 605,
            y: 250,
            kind: 'bucket',
            color: 'blue',
            label: 'ใบ C (21–30)',
            sublabel: 'ไม่ต้องไต่กลับขึ้นบน',
            metaSlots: ['21', '22', '23'],
            visible: true,
          },
        ],
        links: [
          {
            id: 'l1-2',
            from: { x: 212, y: 250 },
            to: { x: 322, y: 250 },
            visible: true,
            color: 'teal',
            label: 'Next →',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'l2-3',
            from: { x: 438, y: 250 },
            to: { x: 548, y: 250 },
            visible: true,
            color: 'blue',
            label: 'Next →',
            labelTone: 'neutral',
            packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'การค้นช่วง', value: 'Range Scan', tone: 'hit', icon: 'zap' },
          { label: 'ใบเชื่อมกัน', value: 'Linked List', tone: 'flow', icon: 'db' },
          { label: 'ไต่กลับบน', value: 'ไม่ต้อง', tone: 'hit', icon: 'cpu' },
          { label: 'งานเด่น', value: 'BETWEEN/ORDER', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'linked-leaf-card',
          icon: 'pulse',
          title: 'จุดเด่นของ B+Tree',
          rows: [
            { label: 'เรียงข้อมูลไว้แล้ว', value: 'ในชั้นใบล่างสุด', accent: 'teal' },
            { label: 'WHERE date >= ...', value: 'เดินไล่ข้างได้เลย', accent: 'teal' },
          ],
        },
      };
    }

    case 'heap_fetch': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เจอที่อยู่แถวในใบ B+Tree แล้วต้องวิ่งลงไปเปิดตารางจริงบนดิสก์ (Heap Fetch)',
        nodes: [
          {
            id: 'idx',
            x: 175,
            y: 250,
            kind: 'bucket',
            color: 'amber',
            label: 'ใบ B+Tree',
            sublabel: 'รู้แค่ id + pointer',
            badge: 'ขาดช่อง total',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'heap',
            x: 525,
            y: 250,
            kind: 'disk',
            color: 'violet',
            label: 'ตารางจริง (Heap)',
            sublabel: 'วิ่งไปหยิบแถวเต็ม',
            badge: 'Heap Fetch!',
            badgeTone: 'violet',
            metaSlots: ['row42', 'row88', 'row91'],
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'idx-h',
            from: { x: 234, y: 250 },
            to: { x: 465, y: 250 },
            visible: true,
            color: 'violet',
            label: 'กระโดดไปเปิดบนดิสก์',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#fbbf24', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'เปิดสารบัญ', value: '1 รอบ', tone: 'hit', icon: 'zap' },
          { label: 'HEAP FETCH', value: 'ต้องลงดิสก์', tone: 'warn', icon: 'db' },
          { label: 'ปัญหา', value: 'Random I/O', tone: 'warn', icon: 'cpu' },
          { label: 'ทางแก้', value: 'Covering', tone: 'flow', icon: 'shield' },
        ],
        noteCard: {
          id: 'heap-cost',
          icon: 'flag',
          title: 'ทำไม Index Scan ยังมีต้นทุน',
          rows: [
            { label: 'ในใบ B+Tree มี', value: 'user_id + ที่อยู่แถว', accent: 'amber' },
            { label: 'ถ้าต้องเอาช่องอื่น', value: '→ เปิด Heap เพิ่ม', accent: 'violet' },
          ],
          footnote: 'ถ้ากระโดดเปิดหลายพันแถว บางทีจะเริ่มช้าลงได้',
        },
      };
    }

    case 'covering_index': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Covering Index เก็บช่องที่ SELECT ครบไว้ในใบสารบัญ ตอบจบทันทีโดยไม่แตะดิสก์ Heap',
        nodes: [
          {
            id: 'idx',
            x: 205,
            y: 250,
            kind: 'bucket',
            color: 'teal',
            label: 'Covering Index',
            sublabel: 'INCLUDE (total, status)',
            badge: 'ครบทุกช่อง!',
            badgeTone: 'teal',
            metaSlots: ['id', 'total', 'status'],
            highlight: true,
            visible: true,
          },
          {
            id: 'heap',
            x: 545,
            y: 250,
            kind: 'disk',
            color: 'slate',
            label: 'ตารางจริง (Heap)',
            sublabel: 'ไม่ต้องแวะไปเปิดเลย',
            badge: '0 Heap Fetches',
            badgeTone: 'teal',
            dimmed: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'idx-h',
            from: { x: 264, y: 250 },
            to: { x: 486, y: 250 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            label: 'ข้ามทิ้งได้!',
            labelTone: 'teal',
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'HEAP FETCH', value: '0 ครั้ง', tone: 'hit', icon: 'shield' },
          { label: 'วิธีรัน', value: 'Index-Only', tone: 'hit', icon: 'zap' },
          { label: 'เวลาค้นหา', value: '< 1 ms', tone: 'hit', icon: 'clock' },
          { label: 'ขนาด Index', value: 'ใหญ่ขึ้นนิด', tone: 'warn', icon: 'db' },
        ],
        noteCard: {
          id: 'covering-win',
          icon: 'shield',
          title: 'Covering Index (INCLUDE)',
          rows: [
            { label: 'ช่องค้น/เรียง', value: 'user_id, created_at', accent: 'teal' },
            { label: 'ช่องแนบเพิ่ม', value: 'INCLUDE (total)', accent: 'teal' },
          ],
          footnote: 'ตอบจบในสารบัญได้เลย แต่ต้องแลกกับขนาดไฟล์ที่ใหญ่ขึ้น',
        },
        codeSnippet: {
          language: 'sql',
          caption: 'สร้าง Covering Index ด้วย INCLUDE ใน PostgreSQL',
          code: `CREATE INDEX idx_orders_cover
ON orders (user_id, created_at DESC)
INCLUDE (total, status);`,
        },
      };
    }

    case 'esr_rule': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'กฎ ESR เรียงคอลัมน์จาก Equality แล้ว Sort แล้ว Range เพื่อไม่ต้องเรียงใหม่ตอนมี LIMIT',
        nodes: [
          {
            id: 'e',
            x: 140,
            y: 250,
            kind: 'key',
            color: 'teal',
            label: '1. Equality (=)',
            sublabel: 'user_id = 42',
            badge: 'บีบกลุ่มก่อน',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 's',
            x: 380,
            y: 250,
            kind: 'stack',
            color: 'blue',
            label: '2. Sort (ORDER BY)',
            sublabel: 'total DESC',
            badge: 'เรียงรอไว้แล้ว',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'r',
            x: 620,
            y: 250,
            kind: 'bucket',
            color: 'violet',
            label: '3. Range (>/</>=)',
            sublabel: 'created_at >= ...',
            badge: 'ครบ 20 หยุดเลย',
            badgeTone: 'violet',
            visible: true,
          },
        ],
        links: [
          {
            id: 'e-s',
            from: { x: 196, y: 250 },
            to: { x: 322, y: 250 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 's-r',
            from: { x: 438, y: 250 },
            to: { x: 562, y: 250 },
            visible: true,
            color: 'violet',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ลำดับ', value: 'E → S → R', tone: 'hit', icon: 'db' },
          { label: 'งาน SORT', value: '0 ครั้ง', tone: 'hit', icon: 'zap' },
          { label: 'เหมาะเมื่อ', value: 'ช่วงกว้าง+LIMIT', tone: 'flow', icon: 'clock' },
          { label: 'กฎหลัก', value: 'Left-Prefix', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'esr-card',
          icon: 'bolt',
          title: 'ESR ชนะเมื่อไหร่',
          rows: [
            { label: 'ช่วงข้อมูลกว้าง', value: '50% – 90%', accent: 'teal' },
            { label: 'มี LIMIT เล็ก', value: 'ครบ 20 แถวหยุด!', accent: 'teal' },
          ],
          footnote: 'ไม่ต้องดึงทุกแถวมา Sort ใหม่ใน RAM',
        },
      };
    }

    case 'ers_wins': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เมื่อช่วงข้อมูลแคบมาก (2-5%) แบบ ERS จะสแกนแถวน้อยกว่าแล้วค่อยเรียงใน RAM',
        nodes: [
          {
            id: 'e',
            x: 140,
            y: 250,
            kind: 'key',
            color: 'teal',
            label: '1. Equality',
            sublabel: 'user_id = 42',
            visible: true,
          },
          {
            id: 'r',
            x: 380,
            y: 250,
            kind: 'bucket',
            color: 'amber',
            label: '2. Range แคบมาก',
            sublabel: 'แค่ 2–4% ของข้อมูล',
            badge: 'เหลือไม่กี่แถว!',
            badgeTone: 'amber',
            highlight: true,
            visible: true,
          },
          {
            id: 's',
            x: 620,
            y: 250,
            kind: 'cpu',
            color: 'teal',
            label: '3. Sort ใน RAM',
            sublabel: 'เรียงแค่ไม่กี่สิบแถว',
            badge: 'ERS ชนะ!',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'e-r',
            from: { x: 196, y: 250 },
            to: { x: 322, y: 250 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
          },
          {
            id: 'r-s',
            from: { x: 438, y: 250 },
            to: { x: 562, y: 250 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.2 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ลำดับ', value: 'E → R → S', tone: 'hit', icon: 'db' },
          { label: 'ช่วงข้อมูล', value: '2–5% (แคบ)', tone: 'warn', icon: 'zap' },
          { label: 'แถวที่อ่าน', value: 'น้อยกว่า ESR', tone: 'hit', icon: 'cpu' },
          { label: 'คำแนะนำ', value: 'วัดจริงเสมอ', tone: 'flow', icon: 'clock' },
        ],
        noteCard: {
          id: 'ers-vs-esr',
          icon: 'pulse',
          title: 'ESR ไม่ได้ชนะตลอดไป',
          rows: [
            { label: 'ช่วงกว้าง + LIMIT', value: '→ ESR ชนะ', accent: 'teal' },
            { label: 'ช่วงแคบ 2–5%', value: '→ ERS ชนะ', accent: 'amber' },
          ],
          footnote: 'รัน EXPLAIN ANALYZE วัดกับข้อมูลจริงดีที่สุด',
        },
      };
    }

    case 'index_breakers': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'การครอบฟังก์ชันหรือขึ้นต้น LIKE ด้วย % ทำให้ฐานข้อมูลหยิบ Index ไปใช้ไม่ได้',
        nodes: [
          {
            id: 'bad',
            x: 155,
            y: 250,
            kind: 'doc',
            color: 'rose',
            label: 'คำสั่งทำ Index พัง',
            sublabel: 'YEAR(created_at)=2026',
            badge: 'Index ใช้งานไม่ได้!',
            badgeTone: 'fault',
            metaSlots: ["LIKE '%abc'"],
            fault: true,
            visible: true,
          },
          {
            id: 'tree',
            x: 385,
            y: 68,
            kind: 'tree',
            color: 'slate',
            label: 'B+Tree Index',
            sublabel: 'ถูกเมินทิ้ง!',
            dimmed: true,
            visible: true,
          },
          {
            id: 'scan',
            x: 525,
            y: 250,
            kind: 'disk',
            color: 'rose',
            label: 'กลับไป Full Scan',
            sublabel: 'ช้าเหมือนเดิมเป๊ะ',
            badge: 'ช้าลง 100x',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'b-s',
            from: { x: 214, y: 250 },
            to: { x: 466, y: 250 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ข้าม Index ทิ้ง',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'INDEX', value: 'ไม่ถูกเรียก', tone: 'fault', icon: 'alert' },
          { label: 'สาเหตุฮิต', value: 'ครอบฟังก์ชัน', tone: 'fault', icon: 'cpu' },
          { label: 'อาการ', value: 'Full Scan', tone: 'fault', icon: 'db' },
          { label: 'ทางแก้', value: 'ใช้ช่วง >= <', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'breakers-card',
          icon: 'flag',
          title: '3 ท่าที่ทำ Index พัง',
          rows: [
            { label: 'LOWER(email) = ...', value: '→ ครอบฟังก์ชัน', accent: 'rose' },
            { label: "LIKE '%คำค้น'", value: '→ นำหน้าด้วย %', accent: 'rose' },
            { label: 'ผิด Left-Prefix', value: '→ ข้ามช่องแรก', accent: 'amber' },
          ],
        },
        codeSnippet: {
          language: 'sql',
          caption: 'แกะฟังก์ชันออกจากคอลัมน์ที่มี Index เพื่อกลับมาใช้ช่วง >= และ <',
          code: `-- ❌ Index บน created_at พังทันที
SELECT * FROM orders WHERE YEAR(created_at) = 2026;

-- ✅ ใช้ Index ได้เต็มที่
SELECT * FROM orders
WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01';`,
        },
      };
    }

    case 'write_penalty': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สร้าง Index 6 ต้น ทำให้ทุกครั้งที่ INSERT ต้องแก้ B+Tree ตามถึง 6 ต้นจนเขียนช้าลง',
        nodes: [
          {
            id: 'ins',
            x: 135,
            y: 250,
            kind: 'server',
            color: 'amber',
            label: 'INSERT 1 แถว',
            sublabel: 'ลูกค้ากดสั่งซื้อ',
            visible: true,
          },
          {
            id: 'db',
            x: 380,
            y: 250,
            kind: 'database',
            color: 'rose',
            label: 'แก้ Index 6 ต้น!',
            sublabel: 'กินทั้ง RAM + Disk I/O',
            badge: 'Write ช้าลง 6x!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'idx',
            x: 620,
            y: 250,
            kind: 'tree',
            color: 'rose',
            label: '6 B+Trees',
            sublabel: 'คอยขยับกิ่งตามทุกรอบ',
            metaSlots: ['idx1', 'idx2', 'idx3..6'],
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'i-d',
            from: { x: 192, y: 250 },
            to: { x: 322, y: 250 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
          },
          {
            id: 'd-t',
            from: { x: 438, y: 250 },
            to: { x: 562, y: 250 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'เขียนซ้ำ 6 ที่',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'จำนวน INDEX', value: '6 ต้น', tone: 'warn', icon: 'db' },
          { label: 'WRITE COST', value: '6 เท่า', tone: 'fault', icon: 'cpu' },
          { label: 'RAM USAGE', value: 'พุ่งสูง', tone: 'fault', icon: 'alert' },
          { label: 'คำแนะนำ', value: 'เท่าที่ใช้จริง', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'write-cost-card',
          icon: 'flag',
          title: 'Index ไม่ใช่ของฟรี',
          rows: [
            { label: 'อ่าน (SELECT)', value: 'เร็วขึ้นมาก', accent: 'teal' },
            { label: 'เขียน (INSERT/UPDATE)', value: 'ช้าลงตามจำนวน', accent: 'rose' },
          ],
          footnote: 'ใช้ Compound Index 1 ต้นที่ตรงงาน แทนการหว่านแยก 6 ต้น',
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุป Indexing และ B+Tree ครบทุกจุดสำคัญ',
        nodes: [
          {
            id: 'root',
            x: 380,
            y: 68,
            kind: 'tree',
            color: 'amber',
            label: 'B+Tree (3–4 hops)',
            badge: 'เร็วขึ้น 100x',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'cov',
            x: 205,
            y: 250,
            kind: 'bucket',
            color: 'teal',
            label: 'Covering Index',
            sublabel: '0 Heap Fetches',
            highlight: true,
            visible: true,
          },
          {
            id: 'esr',
            x: 545,
            y: 250,
            kind: 'shield',
            color: 'violet',
            label: 'ESR vs ERS',
            sublabel: 'เลือกตามข้อมูลจริง',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'r-c',
            from: { x: 325, y: 112 },
            to: { x: 225, y: 198 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'r-e',
            from: { x: 435, y: 112 },
            to: { x: 525, y: 198 },
            visible: true,
            color: 'violet',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'B+TREE', value: '3–4 hops', tone: 'hit', icon: 'zap' },
          { label: 'COVERING', value: '0 Heap', tone: 'hit', icon: 'shield' },
          { label: 'ลำดับ', value: 'ESR / ERS', tone: 'flow', icon: 'db' },
          { label: 'ข้อควรระวัง', value: 'Write Cost', tone: 'warn', icon: 'cpu' },
        ],
      };
    }
  }
}
