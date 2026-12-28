import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

export function renderSqlSemanticsStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'alias_error': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ใช้ Alias ที่ตั้งไว้ใน SELECT ไปกรองใน WHERE แล้วเกิด Error เพราะยังไม่ถูกสร้าง',
        nodes: [
          {
            id: 'sql',
            x: 140,
            y: 250,
            kind: 'doc',
            color: 'blue',
            label: 'คำสั่ง SQL',
            sublabel: 'SELECT price*2 AS total',
            metaSlots: ['WHERE total > 100'],
            visible: true,
          },
          {
            id: 'where',
            x: 380,
            y: 250,
            kind: 'shield',
            color: 'rose',
            label: 'ขั้นตอน WHERE',
            sublabel: 'ไม่รู้จัก total!',
            badge: 'ERROR!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'select',
            x: 620,
            y: 250,
            kind: 'cpu',
            color: 'slate',
            label: 'ขั้นตอน SELECT',
            sublabel: 'ยังไม่ถึงคิวรัน',
            dimmed: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'sql-w',
            from: { x: 196, y: 250 },
            to: { x: 322, y: 250 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'รันก่อน SELECT',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
          },
          {
            id: 'w-s',
            from: { x: 438, y: 250 },
            to: { x: 564, y: 250 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'สถานะ', value: 'Syntax Error', tone: 'fault', icon: 'alert' },
          { label: 'WHERE รันขั้น', value: '2', tone: 'warn', icon: 'clock' },
          { label: 'SELECT รันขั้น', value: '5', tone: 'flow', icon: 'cpu' },
          { label: 'ALIAS', value: 'ยังไม่เกิด', tone: 'fault', icon: 'db' },
        ],
        noteCard: {
          id: 'alias-err',
          icon: 'flag',
          title: 'ทำไม WHERE ไม่รู้จัก Alias',
          rows: [
            { label: 'เขียนอยู่บนสุด', value: 'SELECT ... AS total', accent: 'amber' },
            { label: 'แต่รันทีหลัง', value: 'หลัง WHERE เสร็จ', accent: 'rose' },
          ],
          footnote: 'ORDER BY รันหลัง SELECT จึงใช้ชื่อ Alias ได้ปกติ',
        },
        codeSnippet: {
          language: 'sql',
          caption: 'ตัวอย่าง Alias ที่ใช้ใน WHERE ไม่ได้ แต่ใช้ใน ORDER BY ได้',
          code: `-- ❌ ERROR: column "total" does not exist
SELECT price * qty AS total FROM orders WHERE total > 500;

-- ✅ OK: ORDER BY รันหลัง SELECT
SELECT price * qty AS total FROM orders
WHERE price * qty > 500 ORDER BY total DESC;`,
        },
      };
    }

    case 'exec_order': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ลำดับรันจริงของ SQL เริ่มจาก FROM/JOIN ไป WHERE GROUP BY HAVING SELECT และ ORDER BY',
        nodes: [
          {
            id: 'step1',
            x: 135,
            y: 250,
            kind: 'database',
            color: 'blue',
            label: '1. FROM / JOIN',
            sublabel: 'จับคู่ตารางก่อน',
            badge: 'เริ่มที่นี่',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'step2',
            x: 380,
            y: 250,
            kind: 'shield',
            color: 'violet',
            label: '2. WHERE → 3. GROUP',
            sublabel: '4. HAVING กรองกลุ่ม',
            badge: 'คัดแถวทิ้ง',
            badgeTone: 'violet',
            highlight: true,
            visible: true,
          },
          {
            id: 'step3',
            x: 625,
            y: 250,
            kind: 'cpu',
            color: 'teal',
            label: '5. SELECT → 6. ORDER',
            sublabel: 'เลือกช่อง + เรียง',
            badge: 'สร้าง Alias',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'l1',
            from: { x: 192, y: 250 },
            to: { x: 322, y: 250 },
            visible: true,
            color: 'blue',
            packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 1.0 },
          },
          {
            id: 'l2',
            from: { x: 438, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ขั้น 1', value: 'FROM/JOIN', tone: 'flow', icon: 'db' },
          { label: 'ขั้น 2', value: 'WHERE', tone: 'warn', icon: 'shield' },
          { label: 'ขั้น 5', value: 'SELECT', tone: 'hit', icon: 'cpu' },
          { label: 'ขั้น 6', value: 'ORDER/LIMIT', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'exec-order-card',
          icon: 'pulse',
          title: 'ลำดับรันจริง 6 ขั้น',
          rows: [
            { label: '1. FROM/JOIN', value: '→ 2. WHERE', accent: 'amber' },
            { label: '3. GROUP BY', value: '→ 4. HAVING', accent: 'violet' },
            { label: '5. SELECT', value: '→ 6. ORDER BY', accent: 'teal' },
          ],
          footnote: 'เข้าใจลำดับนี้แล้วจะแก้บั๊ก LEFT JOIN ได้ขาด',
        },
      };
    }

    case 'left_join_intro': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'LEFT JOIN เก็บลูกค้าทุกคนฝั่งซ้ายไว้ แม้ฝั่งขวาจะไม่มีออเดอร์จะเป็นค่า NULL',
        nodes: [
          {
            id: 'users',
            x: 135,
            y: 250,
            kind: 'database',
            color: 'teal',
            label: 'users (ซ้าย)',
            sublabel: 'ลูกค้า 500 คน',
            badge: 'อยู่ครบทุกคน',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'join',
            x: 380,
            y: 250,
            kind: 'cpu',
            color: 'blue',
            label: 'LEFT JOIN',
            sublabel: 'ไม่มีคู่ → เติม NULL',
            highlight: true,
            visible: true,
          },
          {
            id: 'orders',
            x: 625,
            y: 250,
            kind: 'doc',
            color: 'amber',
            label: 'orders (ขวา)',
            sublabel: 'คนที่ยังไม่สั่ง = NULL',
            metaSlots: ['paid', 'NULL'],
            visible: true,
          },
        ],
        links: [
          {
            id: 'u-j',
            from: { x: 192, y: 250 },
            to: { x: 322, y: 250 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'o-j',
            from: { x: 568, y: 250 },
            to: { x: 438, y: 250 },
            visible: true,
            color: 'amber',
            dashed: true,
            label: 'จับคู่ตาม ON',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ลูกค้าฝั่งซ้าย', value: '500 คน', tone: 'hit', icon: 'users' },
          { label: 'มีออเดอร์', value: '325 คน', tone: 'flow', icon: 'db' },
          { label: 'ไม่มีออเดอร์', value: '175 (NULL)', tone: 'warn', icon: 'alert' },
          { label: 'ผลลัพธ์', value: '500 แถว', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'left-join-base',
          icon: 'flag',
          title: 'หน้าที่ของ LEFT JOIN',
          rows: [
            { label: 'คนเคยซื้อ', value: 'ได้ข้อมูลออเดอร์', accent: 'teal' },
            { label: 'คนไม่เคยซื้อ', value: 'ฝั่งขวาเป็น NULL', accent: 'amber' },
          ],
          footnote: 'ปัญหาจะเกิดทันทีเมื่อเรากรองฝั่งขวาผิดที่',
        },
      };
    }

    case 'left_join_where': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ใส่เงื่อนไขตารางขวาใน WHERE ทำให้แถวที่เป็น NULL โดนตัดทิ้งกลายเป็น INNER JOIN',
        nodes: [
          {
            id: 'joined',
            x: 135,
            y: 250,
            kind: 'database',
            color: 'blue',
            label: 'หลัง LEFT JOIN',
            sublabel: '500 แถว (มี NULL)',
            visible: true,
          },
          {
            id: 'where',
            x: 380,
            y: 250,
            kind: 'shield',
            color: 'rose',
            label: 'WHERE o.status=\'paid\'',
            sublabel: 'NULL = \'paid\' → ไม่ผ่าน!',
            badge: 'ตัดทิ้ง 175 คน!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'out',
            x: 625,
            y: 250,
            kind: 'laptop',
            color: 'rose',
            label: 'เหลือ 325 แถว',
            sublabel: 'กลายเป็น INNER JOIN',
            badge: 'แถวหาย 35%!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'j-w',
            from: { x: 192, y: 250 },
            to: { x: 322, y: 250 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
          },
          {
            id: 'w-o',
            from: { x: 438, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'NULL หายเกลี้ยง',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.3 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ก่อน WHERE', value: '500 แถว', tone: 'flow', icon: 'users' },
          { label: 'ถูกตัดทิ้ง', value: '175 แถว', tone: 'fault', icon: 'alert' },
          { label: 'ผลลัพธ์จริง', value: '325 แถว', tone: 'fault', icon: 'db' },
          { label: 'อาการ', value: 'INNER JOIN เงียบ', tone: 'fault', icon: 'shield' },
        ],
        noteCard: {
          id: 'where-drop',
          icon: 'flag',
          title: 'ทำไมลูกค้าหายเงียบๆ',
          rows: [
            { label: 'JOIN รันก่อน', value: 'สร้าง NULL ให้คนไร้คู่', accent: 'amber' },
            { label: 'WHERE รันทีหลัง', value: '→ คัด NULL ทิ้งหมด', accent: 'rose' },
          ],
          footnote: 'ไม่มี Error เตือน แต่รายงานยอดลูกค้าหายไป 35%',
        },
      };
    }

    case 'left_join_on': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ย้ายเงื่อนไขตารางขวาไปไว้ใน ON ทำให้ลูกค้าที่ไม่มีออเดอร์ยังอยู่ครบ 500 คน',
        nodes: [
          {
            id: 'users',
            x: 135,
            y: 250,
            kind: 'database',
            color: 'teal',
            label: 'users (500 คน)',
            sublabel: 'อยู่ครบทุกแถว',
            visible: true,
          },
          {
            id: 'on',
            x: 380,
            y: 250,
            kind: 'shield',
            color: 'emerald',
            label: 'ON ... AND status=\'paid\'',
            sublabel: 'กรองตั้งแต่ตอนจับคู่',
            badge: 'ปลอดภัย 100%',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'out',
            x: 625,
            y: 250,
            kind: 'laptop',
            color: 'emerald',
            label: 'ครบ 500 แถว',
            sublabel: 'ไม่เคยซื้อ = NULL',
            badge: 'ผลลัพธ์ตรงเป๊ะ',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'u-on',
            from: { x: 192, y: 250 },
            to: { x: 322, y: 250 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'on-o',
            from: { x: 438, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'emerald',
            label: 'ครบ 500 แถว',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ก่อนจับคู่', value: '500 คน', tone: 'flow', icon: 'users' },
          { label: 'แถวที่หาย', value: '0 แถว', tone: 'hit', icon: 'shield' },
          { label: 'ผลลัพธ์จริง', value: '500 แถว', tone: 'hit', icon: 'db' },
          { label: 'ตำแหน่งกรอง', value: 'ใน ON', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'on-safe',
          icon: 'shield',
          title: 'วางเงื่อนไขให้ถูกที่',
          rows: [
            { label: 'กรองตารางซ้าย', value: 'ใส่ WHERE ได้', accent: 'teal' },
            { label: 'กรองตารางขวา', value: '→ ย้ายไปไว้ ON', accent: 'teal' },
          ],
          footnote: 'เว้นแต่ตั้งใจหาเฉพาะคนที่ไม่มีคู่ (WHERE o.id IS NULL)',
        },
        codeSnippet: {
          language: 'sql',
          caption: 'ย้ายเงื่อนไขตารางขวา (orders) จาก WHERE ไปไว้ใน ON',
          code: `-- ❌ แถวลูกค้าที่ยังไม่ซื้อหายหมด
SELECT u.id, o.total FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE o.status = 'paid';

-- ✅ ลูกค้าครบ 100%
SELECT u.id, o.total FROM users u
LEFT JOIN orders o ON o.user_id = u.id AND o.status = 'paid';`,
        },
      };
    }

    case 'null_3vl': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'NULL ใน SQL ใช้ตรรกะ 3 ค่า คือ TRUE FALSE และ UNKNOWN',
        nodes: [
          {
            id: 'expr',
            x: 155,
            y: 250,
            kind: 'doc',
            color: 'amber',
            label: 'การเทียบกับ NULL',
            sublabel: '5 != NULL',
            metaSlots: ['5 = NULL ?'],
            visible: true,
          },
          {
            id: 'logic',
            x: 385,
            y: 250,
            kind: 'cpu',
            color: 'violet',
            label: '3-Valued Logic',
            sublabel: 'TRUE / FALSE / UNKNOWN',
            badge: 'ได้ UNKNOWN',
            badgeTone: 'violet',
            highlight: true,
            visible: true,
          },
          {
            id: 'out',
            x: 620,
            y: 250,
            kind: 'shield',
            color: 'amber',
            label: 'WHERE ตัดทิ้ง',
            sublabel: 'รับเฉพาะ TRUE',
            badge: 'ไม่ใช่ FALSE ก็ตก',
            badgeTone: 'amber',
            visible: true,
          },
        ],
        links: [
          {
            id: 'e-l',
            from: { x: 212, y: 250 },
            to: { x: 328, y: 250 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
          },
          {
            id: 'l-o',
            from: { x: 442, y: 250 },
            to: { x: 564, y: 250 },
            visible: true,
            color: 'violet',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'NULL แปลว่า', value: 'ไม่รู้ค่า', tone: 'warn', icon: 'alert' },
          { label: 'x != NULL', value: 'UNKNOWN', tone: 'warn', icon: 'cpu' },
          { label: 'TRUE AND UNK', value: 'UNKNOWN', tone: 'fault', icon: 'shield' },
          { label: 'เช็ก NULL ใช้', value: 'IS NULL', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'three-vl-card',
          icon: 'pulse',
          title: 'กฎของ UNKNOWN',
          rows: [
            { label: 'TRUE AND TRUE', value: '= TRUE', accent: 'teal' },
            { label: 'TRUE AND UNKNOWN', value: '= UNKNOWN', accent: 'rose' },
          ],
          footnote: 'WHERE เก็บไว้เฉพาะแถวที่ประเมินได้ TRUE เท่านั้น',
        },
      };
    }

    case 'not_in_zero': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Subquery ของ NOT IN มีค่า NULL ปนอยู่แค่ตัวเดียวทำให้ผลลัพธ์ทั้งหมดกลายเป็น 0 แถว',
        nodes: [
          {
            id: 'sub',
            x: 140,
            y: 250,
            kind: 'database',
            color: 'amber',
            label: 'Subquery',
            sublabel: '(1, 2, NULL)',
            badge: 'มี NULL 1 ค่า!',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'check',
            x: 380,
            y: 250,
            kind: 'shield',
            color: 'rose',
            label: 'id NOT IN (...)',
            sublabel: '!=1 AND !=2 AND !=NULL',
            badge: 'UNKNOWN ทุกแถว!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'out',
            x: 625,
            y: 250,
            kind: 'laptop',
            color: 'rose',
            label: 'คืน 0 แถว!',
            sublabel: 'ไม่มี Error เตือนเลย',
            badge: 'บั๊กเงียบ!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 's-c',
            from: { x: 196, y: 250 },
            to: { x: 322, y: 250 },
            visible: true,
            color: 'rose',
            fault: true,
            label: '1 NULL พังหมด',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.3 },
          },
          {
            id: 'c-o',
            from: { x: 438, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'rose',
            fault: true,
            label: '0 rows',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'NULL ในตารางลูก', value: 'แค่ 1 แถว', tone: 'warn', icon: 'alert' },
          { label: 'ผลลัพธ์ NOT IN', value: '0 แถว!', tone: 'fault', icon: 'db' },
          { label: 'ERROR แจ้งเตือน', value: 'ไม่มี', tone: 'fault', icon: 'shield' },
          { label: 'ทางรอด', value: 'NOT EXISTS', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'not-in-trap',
          icon: 'flag',
          title: 'ทำไมมันพังใน Production',
          rows: [
            { label: 'ข้อมูลจำลองในเครื่อง', value: 'ไม่มี NULL → ผ่าน', accent: 'amber' },
            { label: 'ข้อมูลจริงมี 1 NULL', value: '→ คืน 0 แถวทันที', accent: 'rose' },
          ],
          footnote: 'ห้ามใช้ NOT IN (SELECT ...) ถ้าไม่มั่นใจเรื่อง NULL',
        },
      };
    }

    case 'not_exists_fix': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เปลี่ยนมาใช้ NOT EXISTS เพื่อเช็กการมีอยู่ของคู่ตรงกัน ปลอดภัยจาก NULL 100%',
        nodes: [
          {
            id: 'sub',
            x: 140,
            y: 250,
            kind: 'database',
            color: 'amber',
            label: 'ตารางลูก',
            sublabel: 'มี NULL ปนอยู่ก็ช่าง',
            visible: true,
          },
          {
            id: 'exists',
            x: 380,
            y: 250,
            kind: 'shield',
            color: 'teal',
            label: 'NOT EXISTS',
            sublabel: 'เช็กคู่ตรงกันจริงเท่านั้น',
            badge: 'กัน NULL 100%',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'out',
            x: 625,
            y: 250,
            kind: 'laptop',
            color: 'emerald',
            label: 'ได้แถวครบเป๊ะ',
            sublabel: 'ปลอดภัยบน Prod',
            badge: 'Safe SQL',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 's-e',
            from: { x: 196, y: 250 },
            to: { x: 322, y: 250 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'e-o',
            from: { x: 438, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'emerald',
            label: 'คืนผลถูกต้อง',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'NULL ในตารางลูก', value: 'ไม่กระทบ', tone: 'hit', icon: 'shield' },
          { label: 'คำสั่ง', value: 'NOT EXISTS', tone: 'hit', icon: 'db' },
          { label: 'OPTIMIZER', value: 'Anti-Join', tone: 'flow', icon: 'cpu' },
          { label: 'ความปลอดภัย', value: '100%', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'not-exists-card',
          icon: 'shield',
          title: 'ท่าแก้มาตรฐาน',
          rows: [
            { label: 'NOT IN (SELECT...)', value: 'เลิกใช้กับ nullable', accent: 'rose' },
            { label: 'NOT EXISTS (...)', value: 'ปลอดภัยเสมอ', accent: 'teal' },
          ],
        },
        codeSnippet: {
          language: 'sql',
          caption: 'เปลี่ยน NOT IN เป็น NOT EXISTS เพื่อกันบั๊ก NULL',
          code: `-- ❌ คืน 0 แถวทันทีถ้า blocked_users.user_id มี NULL
SELECT id FROM users WHERE id NOT IN (SELECT user_id FROM blocked_users);

-- ✅ ปลอดภัย 100% แม้ตารางลูกจะมี NULL
SELECT u.id FROM users u
WHERE NOT EXISTS (SELECT 1 FROM blocked_users b WHERE b.user_id = u.id);`,
        },
      };
    }

    case 'window_fn': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Window Function คำนวณอันดับหรือยอดรวมต่อกลุ่มโดยไม่ยุบแถวเดิมทิ้งเหมือน GROUP BY',
        nodes: [
          {
            id: 'group',
            x: 200,
            y: 250,
            kind: 'database',
            color: 'amber',
            label: 'GROUP BY',
            sublabel: 'ยุบ 100 แถว → 10 กลุ่ม',
            badge: 'รายละเอียดหาย',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'win',
            x: 540,
            y: 250,
            kind: 'stack',
            color: 'teal',
            label: 'Window Function',
            sublabel: 'OVER (PARTITION BY ...)',
            badge: 'อยู่ครบ 100 แถว',
            badgeTone: 'teal',
            metaSlots: ['#1 · ยอดรวม', '#2 · ยอดรวม'],
            highlight: true,
            visible: true,
          },
          {
            id: 'q',
            x: 370,
            y: 68,
            kind: 'cpu',
            color: 'violet',
            label: 'Top-N / ยอดสะสม',
            sublabel: 'อยากได้ทั้งยอดและรายใบ',
            visible: true,
          },
        ],
        links: [
          {
            id: 'q-g',
            from: { x: 315, y: 110 },
            to: { x: 225, y: 198 },
            visible: true,
            color: 'amber',
            dashed: true,
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.8 },
          },
          {
            id: 'q-w',
            from: { x: 425, y: 110 },
            to: { x: 515, y: 198 },
            visible: true,
            color: 'teal',
            label: 'ไม่ยุบแถว',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.1 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'GROUP BY', value: 'ยุบแถว', tone: 'warn', icon: 'db' },
          { label: 'WINDOW FN', value: 'คงทุกแถว', tone: 'hit', icon: 'cpu' },
          { label: 'งานเด่น', value: 'Top-N / Running', tone: 'flow', icon: 'zap' },
          { label: 'คำสั่ง', value: 'OVER(...)', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'window-card',
          icon: 'bolt',
          title: 'เลือกตัวไหนดี',
          rows: [
            { label: 'แค่ยอดรวมต่อกลุ่ม', value: '→ GROUP BY', accent: 'amber' },
            { label: 'รายใบ + อันดับ/ยอดรวม', value: '→ Window Fn', accent: 'teal' },
          ],
        },
        codeSnippet: {
          language: 'sql',
          caption: 'หาออเดอร์ล่าสุด 1 ใบของลูกค้าแต่ละคนด้วย ROW_NUMBER()',
          code: `SELECT * FROM (
  SELECT id, user_id, total,
    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC) AS rn
  FROM orders
) t WHERE rn = 1;`,
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุป SQL Query Semantics กันบั๊กเงียบครบทั้ง 4 เรื่อง',
        nodes: [
          {
            id: 'order',
            x: 145,
            y: 250,
            kind: 'cpu',
            color: 'blue',
            label: 'ลำดับรันจริง',
            sublabel: 'FROM → WHERE → SELECT',
            visible: true,
          },
          {
            id: 'safe',
            x: 380,
            y: 250,
            kind: 'shield',
            color: 'teal',
            label: 'Safe SQL',
            sublabel: 'ON · NOT EXISTS',
            badge: 'ไร้บั๊กเงียบ',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'win',
            x: 615,
            y: 250,
            kind: 'stack',
            color: 'violet',
            label: 'Window Fn',
            sublabel: 'OVER (PARTITION BY)',
            badge: 'ไม่ยุบแถว',
            badgeTone: 'violet',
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
            color: 'violet',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ลำดับรัน', value: '6 ขั้น', tone: 'flow', icon: 'clock' },
          { label: 'LEFT JOIN', value: 'กรองใน ON', tone: 'hit', icon: 'shield' },
          { label: 'กัน NULL', value: 'NOT EXISTS', tone: 'hit', icon: 'db' },
          { label: 'จัดอันดับ', value: 'OVER(...)', tone: 'flow', icon: 'zap' },
        ],
      };
    }
  }
}
