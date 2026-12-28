import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function appNode(opts?: {
  sublabel?: string;
  color?: DioramaNodeSpec['color'];
  badge?: string;
  badgeTone?: DioramaNodeSpec['badgeTone'];
}): DioramaNodeSpec {
  return {
    id: 'app',
    x: 135,
    y: 250,
    kind: 'server',
    color: opts?.color ?? 'blue',
    label: 'App Server',
    sublabel: opts?.sublabel ?? 'คำสั่งอ่าน/เขียน',
    badge: opts?.badge,
    badgeTone: opts?.badgeTone,
    visible: true,
  };
}

function resultNode(opts?: {
  x?: number;
  y?: number;
  color?: DioramaNodeSpec['color'];
  label?: string;
  sublabel?: string;
  badge?: string;
  badgeTone?: DioramaNodeSpec['badgeTone'];
  fault?: boolean;
}): DioramaNodeSpec {
  return {
    id: 'out',
    x: opts?.x ?? 625,
    y: opts?.y ?? 250,
    kind: 'laptop',
    color: opts?.color ?? 'emerald',
    label: opts?.label ?? 'ผลลัพธ์',
    sublabel: opts?.sublabel,
    badge: opts?.badge,
    badgeTone: opts?.badgeTone,
    fault: opts?.fault,
    visible: true,
  };
}

export function renderDbParadigmsStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'one_db_fits_all': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ใช้ฐานข้อมูลตัวเดียวรับทั้งงานโอนเงิน Session และรวมยอดร้อยล้านแถวจนค้าง',
        nodes: [
          appNode({ sublabel: 'โอนเงิน + Session + รายงาน' }),
          {
            id: 'db',
            x: 380,
            y: 250,
            kind: 'database',
            color: 'rose',
            label: 'DB ตัวเดียว',
            sublabel: 'CPU 96%!',
            badge: 'งานชนกันมั่ว',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          resultNode({
            color: 'rose',
            sublabel: '4,200 ms',
            badge: 'รายงานลากเว็บค้าง',
            badgeTone: 'fault',
            fault: true,
          }),
        ],
        links: [
          {
            id: 'app-db',
            from: { x: 192, y: 250 },
            to: { x: 322, y: 250 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ยิงทุกงานรวมกัน',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
          {
            id: 'db-out',
            from: { x: 438, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ช้าทั้งระบบ',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.3 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'OLTP โอนเงิน', value: 'ช้าตาม', tone: 'fault', icon: 'clock' },
          { label: 'SESSION', value: '35 ms', tone: 'warn', icon: 'zap' },
          { label: 'ANALYTICS', value: '4.2 s', tone: 'fault', icon: 'cpu' },
          { label: 'กลยุทธ์', value: 'DB เดียว', tone: 'fault', icon: 'db' },
        ],
        noteCard: {
          id: 'one-db-problem',
          icon: 'flag',
          title: 'ปัญหาเมื่อยัดทุกงานลงที่เดียว',
          rows: [
            { label: 'คิวรีสรุปยอดขาย', value: '100 ล้านแถว', accent: 'rose' },
            { label: 'ผลกระทบหน้าเว็บ', value: 'หน่วงไปด้วย', accent: 'rose' },
          ],
          footnote: 'ไม่ใช่ว่า DB ห่วย แต่แต่ละงานใช้ดิสก์คนละแบบ',
        },
      };
    }

    case 'access_pattern': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เปรียบเทียบการอ่านทีละแถวแบบ OLTP กับการอ่านทีละคอลัมน์แบบ OLAP',
        nodes: [
          appNode({ sublabel: 'ถามหาข้อมูล 2 แบบ' }),
          {
            id: 'row-store',
            x: 380,
            y: 68,
            kind: 'database',
            color: 'teal',
            label: 'Row Layout (OLTP)',
            sublabel: 'อ่าน 1 แถวครบทุกช่อง',
            badge: 'เร็วตอนแก้ทีละคน',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'col-store',
            x: 380,
            y: 250,
            kind: 'disk',
            color: 'violet',
            label: 'Column Layout (OLAP)',
            sublabel: 'อ่าน 1 ช่องข้ามร้อยล้านแถว',
            badge: 'เร็วตอน SUM ยอด',
            badgeTone: 'violet',
            highlight: true,
            visible: true,
          },
          resultNode({
            color: 'teal',
            sublabel: 'ตรงงาน = ไว',
            badge: 'I/O น้อยลง',
            badgeTone: 'teal',
          }),
        ],
        links: [
          {
            id: 'app-col',
            from: { x: 192, y: 250 },
            to: { x: 322, y: 250 },
            visible: true,
            color: 'violet',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 1.0 },
          },
          {
            id: 'col-row',
            from: { x: 380, y: 198 },
            to: { x: 380, y: 148 },
            visible: true,
            color: 'teal',
            dashed: true,
            label: 'วางคนละแบบ',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#a78bfa', speed: 0.7 },
          },
          {
            id: 'col-out',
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
          { label: 'หัวใจหลัก', value: 'Access Pattern', tone: 'flow', icon: 'db' },
          { label: 'OLTP', value: 'ทีละแถว', tone: 'hit', icon: 'zap' },
          { label: 'OLAP', value: 'ทีละคอลัมน์', tone: 'hit', icon: 'cpu' },
          { label: 'ความเร็ว', value: 'อยู่ที่ดิสก์', tone: 'flow', icon: 'clock' },
        ],
        noteCard: {
          id: 'layout-rule',
          icon: 'pulse',
          title: 'กฎจำง่ายที่สุด',
          rows: [
            { label: 'อ่าน/แก้ 1 รายการ', value: '→ Row DB', accent: 'teal' },
            { label: 'รวมยอดข้ามล้านแถว', value: '→ Columnar', accent: 'violet' },
          ],
          footnote: 'เลือก DB ให้ดูวิธีวางข้อมูลบนดิสก์ก่อนดูชื่อยี่ห้อ',
        },
      };
    }

    case 'relational_oltp': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Relational SQL DB เก็บข้อมูลเป็นแถวพร้อม ACID Transaction และ Foreign Key',
        nodes: [
          appNode({ sublabel: 'โอนเงิน / สั่งซื้อ' }),
          {
            id: 'rel',
            x: 380,
            y: 250,
            kind: 'database',
            color: 'teal',
            label: 'Relational (SQL)',
            sublabel: 'Postgres / MySQL',
            badge: 'ACID + JOIN ครบ',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          resultNode({
            color: 'emerald',
            sublabel: '~3 ms',
            badge: 'เงินไม่หายแน่นอน',
            badgeTone: 'teal',
          }),
        ],
        links: [
          {
            id: 'app-rel',
            from: { x: 192, y: 250 },
            to: { x: 322, y: 250 },
            visible: true,
            color: 'teal',
            label: 'BEGIN ... COMMIT',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'rel-out',
            from: { x: 438, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'emerald',
            label: '~3 ms',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ความเร็ว', value: '~3 ms', tone: 'hit', icon: 'clock' },
          { label: 'ACID', value: 'ครบ 100%', tone: 'hit', icon: 'shield' },
          { label: 'JOIN', value: 'ยืดหยุ่น', tone: 'hit', icon: 'db' },
          { label: 'วางข้อมูล', value: 'Row Table', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'rel-fit',
          icon: 'shield',
          title: 'ตัวเลือกตั้งต้นที่ปลอดภัยสุด',
          rows: [
            { label: 'เหมาะกับ', value: 'Users · Orders · เงิน', accent: 'teal' },
            { label: 'จุดเด่น', value: 'Schema + ACID แน่น', accent: 'teal' },
          ],
          footnote: 'ถ้าไม่แน่ใจว่าจะเลือกตัวไหน เริ่มจาก Postgres ก่อนเสมอ',
        },
        codeSnippet: {
          language: 'sql',
          caption: 'ตัวอย่างงานโอนเงินที่ต้องอาศัย ACID Transaction',
          code: `BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE id = 1 AND balance >= 500;
UPDATE accounts SET balance = balance + 500 WHERE id = 2;
COMMIT;`,
        },
      };
    }

    case 'document_db': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Document DB เก็บข้อมูลสินค้าซ้อนกันเป็นก้อน JSON อ่านจบในครั้งเดียว',
        nodes: [
          appNode({ sublabel: 'เปิดหน้าสินค้า' }),
          {
            id: 'doc',
            x: 380,
            y: 250,
            kind: 'doc',
            color: 'amber',
            label: 'Document DB',
            sublabel: 'MongoDB · JSON ก้อนเดียว',
            badge: '1 Fetch จบ',
            badgeTone: 'amber',
            metaSlots: ['{ id: 42 }', 'specs: {...}'],
            highlight: true,
            visible: true,
          },
          resultNode({
            color: 'emerald',
            sublabel: '~4 ms',
            badge: 'ไม่ต้อง JOIN 5 ตาราง',
            badgeTone: 'teal',
          }),
        ],
        links: [
          {
            id: 'app-doc',
            from: { x: 192, y: 250 },
            to: { x: 322, y: 250 },
            visible: true,
            color: 'amber',
            label: 'findOne(42)',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'doc-out',
            from: { x: 438, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'emerald',
            label: 'JSON พร้อมโชว์',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ความเร็ว', value: '~4 ms', tone: 'hit', icon: 'clock' },
          { label: 'SCHEMA', value: 'ยืดหยุ่น', tone: 'warn', icon: 'db' },
          { label: 'JOIN', value: 'ไม่จำเป็น', tone: 'hit', icon: 'zap' },
          { label: 'วางข้อมูล', value: 'JSON Doc', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'doc-fit',
          icon: 'flag',
          title: 'เหมาะกับ Document DB',
          rows: [
            { label: 'แคตตาล็อกสินค้า', value: 'สเปกไม่เหมือนกัน', accent: 'amber' },
            { label: 'ข้อควรระวัง', value: 'JOIN ข้ามก้อนยาก', accent: 'rose' },
          ],
          footnote: 'ถ้าข้อมูลโยงกันไปมาหลายตาราง ใช้ SQL สบายกว่า',
        },
      };
    }

    case 'key_value_ram': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Key-Value Store เก็บใน RAM ค้นด้วย Key ตรงๆ ตอบต่ำกว่า 1 ms',
        nodes: [
          appNode({ sublabel: 'เช็ก Session / Cache' }),
          {
            id: 'kv',
            x: 380,
            y: 250,
            kind: 'bucket',
            color: 'emerald',
            label: 'Key-Value (Redis)',
            sublabel: 'Hash Table ใน RAM',
            badge: 'O(1) · < 1 ms',
            badgeTone: 'teal',
            metaSlots: ['*sess', 'tok', 'rate', 'cart'],
            highlight: true,
            visible: true,
          },
          resultNode({
            color: 'emerald',
            sublabel: '< 1 ms',
            badge: 'ไวระดับ RAM',
            badgeTone: 'teal',
          }),
        ],
        links: [
          {
            id: 'app-kv',
            from: { x: 192, y: 250 },
            to: { x: 322, y: 250 },
            visible: true,
            color: 'emerald',
            label: 'GET sess:u42',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.4 },
          },
          {
            id: 'kv-out',
            from: { x: 438, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'emerald',
            label: '< 1 ms',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.4 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ความเร็ว', value: '< 1 ms', tone: 'hit', icon: 'clock' },
          { label: 'COMPLEXITY', value: 'O(1)', tone: 'hit', icon: 'zap' },
          { label: 'STORAGE', value: 'RAM', tone: 'flow', icon: 'cpu' },
          { label: 'คิวรีซับซ้อน', value: 'ทำไม่ได้', tone: 'warn', icon: 'alert' },
        ],
        noteCard: {
          id: 'kv-fit',
          icon: 'bolt',
          title: 'งานเด่นของ Redis',
          rows: [
            { label: 'Session · Cache', value: 'ค้นด้วย Key เป๊ะ', accent: 'teal' },
            { label: 'Rate Limit · TTL', value: 'หมดอายุในตัว', accent: 'teal' },
          ],
          footnote: 'ไม่ใช้เก็บข้อมูลเงินจริงเป็นตัวหลักเพราะ RAM แพงและจำกัด',
        },
      };
    }

    case 'columnar_olap': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Columnar DB อ่านเฉพาะคอลัมน์ยอดขายเพื่อ SUM 100 ล้านแถวใน 180 ms',
        nodes: [
          appNode({ sublabel: 'SUM ยอดขาย 100M แถว' }),
          {
            id: 'col',
            x: 380,
            y: 250,
            kind: 'disk',
            color: 'violet',
            label: 'Columnar DB',
            sublabel: 'ClickHouse / BigQuery',
            badge: 'อ่านแค่ 1 คอลัมน์',
            badgeTone: 'violet',
            metaSlots: ['amount', 'date'],
            highlight: true,
            visible: true,
          },
          resultNode({
            color: 'emerald',
            sublabel: '~180 ms',
            badge: 'เร็วกว่า Row 20x',
            badgeTone: 'teal',
          }),
        ],
        links: [
          {
            id: 'app-col',
            from: { x: 192, y: 250 },
            to: { x: 322, y: 250 },
            visible: true,
            color: 'violet',
            label: 'SELECT SUM(amount)',
            labelTone: 'violet',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 1.0 },
          },
          {
            id: 'col-out',
            from: { x: 438, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'emerald',
            label: '~180 ms',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.1 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ความเร็ว', value: '~180 ms', tone: 'hit', icon: 'clock' },
          { label: 'I/O ดิสก์', value: 'ลด 90%', tone: 'hit', icon: 'zap' },
          { label: 'WORKLOAD', value: 'OLAP', tone: 'flow', icon: 'cpu' },
          { label: 'วางข้อมูล', value: 'Columnar', tone: 'flow', icon: 'db' },
        ],
        noteCard: {
          id: 'col-fit',
          icon: 'pulse',
          title: 'ทำไมรวมยอดเร็วมาก',
          rows: [
            { label: 'ข้ามคอลัมน์ที่ไม่ใช้', value: 'ชื่อ · ที่อยู่ · รูป', accent: 'violet' },
            { label: 'บีบอัดข้อมูลซ้ำ', value: 'เล็กลงหลายเท่า', accent: 'teal' },
          ],
          footnote: 'ไม่เหมาะกับงาน UPDATE ทีละแถว เพราะต้องแก้กระจายหลายไฟล์',
        },
      };
    }

    case 'compare_layout': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เทียบความต่างเมื่อรวมยอด 100 ล้านแถวระหว่าง Row DB กับ Columnar DB',
        nodes: [
          {
            id: 'row',
            x: 200,
            y: 245,
            kind: 'database',
            color: 'amber',
            label: 'Row DB (Postgres)',
            sublabel: 'อ่านติดมาทุกคอลัมน์',
            badge: '4,000 ms',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'col',
            x: 540,
            y: 245,
            kind: 'disk',
            color: 'teal',
            label: 'Columnar (ClickHouse)',
            sublabel: 'อ่านแค่ช่องยอดขาย',
            badge: '180 ms (ไว 22x)',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'q',
            x: 370,
            y: 68,
            kind: 'server',
            color: 'blue',
            label: 'SUM(amount) · 100M แถว',
            sublabel: 'คำสั่งเดียวกันเป๊ะ',
            visible: true,
          },
        ],
        links: [
          {
            id: 'q-row',
            from: { x: 315, y: 110 },
            to: { x: 220, y: 195 },
            visible: true,
            color: 'amber',
            label: 'I/O หนัก',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.7 },
          },
          {
            id: 'q-col',
            from: { x: 425, y: 110 },
            to: { x: 520, y: 195 },
            visible: true,
            color: 'teal',
            label: 'I/O เบา',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.4 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ROW DB', value: '4,000 ms', tone: 'warn', icon: 'clock' },
          { label: 'COLUMNAR', value: '180 ms', tone: 'hit', icon: 'zap' },
          { label: 'ต่างกัน', value: '22 เท่า', tone: 'hit', icon: 'cpu' },
          { label: 'เหตุผล', value: 'Disk Layout', tone: 'flow', icon: 'db' },
        ],
        noteCard: {
          id: 'compare-row-col',
          icon: 'pulse',
          title: 'สลับโจทย์ก็สลับผู้ชนะ',
          rows: [
            { label: 'แก้ 1 ออเดอร์', value: 'Row ชนะ (~3 ms)', accent: 'teal' },
            { label: 'SUM 100M แถว', value: 'Columnar ชนะ', accent: 'violet' },
          ],
        },
      };
    }

    case 'mismatch_trap': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เลือก NoSQL ผิดประเภทมาทำงานโอนเงินที่ต้องใช้ ACID และ JOIN',
        nodes: [
          appNode({ sublabel: 'หักเงิน + ออกใบเสร็จ' }),
          {
            id: 'wrong',
            x: 380,
            y: 250,
            kind: 'doc',
            color: 'rose',
            label: 'ใช้ DB ผิดประเภท',
            sublabel: 'บังคับเขียน JOIN ในแอปเอง',
            badge: 'เสี่ยงข้อมูลไม่ตรง!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          resultNode({
            color: 'rose',
            sublabel: 'บั๊กแก้ยาก',
            badge: 'NoSQL ≠ เร็วเสมอ',
            badgeTone: 'fault',
            fault: true,
          }),
        ],
        links: [
          {
            id: 'app-w',
            from: { x: 192, y: 250 },
            to: { x: 322, y: 250 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ข้อมูลโยงกันแน่น',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
          {
            id: 'w-out',
            from: { x: 438, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ความเสี่ยง', value: 'สูง', tone: 'fault', icon: 'alert' },
          { label: 'ACID ข้ามก้อน', value: 'ยุ่งยาก', tone: 'fault', icon: 'shield' },
          { label: 'JOIN', value: 'ต้องเขียนเอง', tone: 'warn', icon: 'cpu' },
          { label: 'คำแนะนำ', value: 'ใช้ SQL', tone: 'flow', icon: 'db' },
        ],
        noteCard: {
          id: 'ai-trap-card',
          icon: 'flag',
          title: 'กับดักที่เจอบ่อย',
          rows: [
            { label: 'E-Commerce · บัญชี', value: 'ข้อมูลเชื่อมกันเยอะ', accent: 'rose' },
            { label: 'เลือก MongoDB ตามเทรนด์', value: '→ งานงอกหนัก', accent: 'rose' },
          ],
          footnote: 'NoSQL ไม่ได้เร็วกว่า SQL เสมอ ต้องตรง Access Pattern',
        },
      };
    }

    case 'polyglot_arch': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ใช้หลายฐานข้อมูลผสมกันให้ตรงแต่ละหน้าที่ในระบบเดียว',
        nodes: [
          appNode({ color: 'teal', sublabel: 'E-Commerce App' }),
          {
            id: 'redis',
            x: 380,
            y: 68,
            kind: 'bucket',
            color: 'emerald',
            label: 'Redis (KV)',
            sublabel: 'Session · Cache',
            badge: '< 1 ms',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'pg',
            x: 380,
            y: 250,
            kind: 'database',
            color: 'blue',
            label: 'Postgres (SQL)',
            sublabel: 'Orders · Payments',
            badge: 'ACID หลัก',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'olap',
            x: 625,
            y: 250,
            kind: 'disk',
            color: 'violet',
            label: 'ClickHouse',
            sublabel: 'Dashboard ยอดขาย',
            badge: 'OLAP แยกตัว',
            badgeTone: 'violet',
            visible: true,
          },
        ],
        links: [
          {
            id: 'app-redis',
            from: { x: 185, y: 210 },
            to: { x: 325, y: 92 },
            visible: true,
            color: 'emerald',
            label: 'อ่านไว',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.2 },
          },
          {
            id: 'app-pg',
            from: { x: 192, y: 250 },
            to: { x: 322, y: 250 },
            visible: true,
            color: 'blue',
            label: 'ธุรกรรม',
            labelTone: 'neutral',
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'pg-olap',
            from: { x: 438, y: 250 },
            to: { x: 565, y: 250 },
            visible: true,
            color: 'violet',
            dashed: true,
            label: 'ส่งสรุปยอด',
            labelTone: 'violet',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 0.7 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'SESSION', value: '< 1 ms', tone: 'hit', icon: 'zap' },
          { label: 'ORDERS', value: 'ACID ครบ', tone: 'hit', icon: 'shield' },
          { label: 'DASHBOARD', value: 'ไม่กวนเว็บ', tone: 'hit', icon: 'cpu' },
          { label: 'รูปแบบ', value: 'Polyglot', tone: 'flow', icon: 'db' },
        ],
        noteCard: {
          id: 'polyglot-card',
          icon: 'shield',
          title: 'แบ่งงานกันทำ',
          rows: [
            { label: 'Postgres', value: 'เงิน · ออเดอร์', accent: 'teal' },
            { label: 'Redis', value: 'Session · Cache', accent: 'teal' },
            { label: 'ClickHouse', value: 'รายงานร้อยล้านแถว', accent: 'violet' },
          ],
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุปการเลือกฐานข้อมูล 4 ตระกูลให้ตรงงาน',
        nodes: [
          appNode({ color: 'teal', sublabel: 'เริ่มจาก Postgres' }),
          {
            id: 'redis',
            x: 380,
            y: 68,
            kind: 'bucket',
            color: 'emerald',
            label: 'Key-Value (RAM)',
            badge: '< 1 ms',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'pg',
            x: 380,
            y: 250,
            kind: 'database',
            color: 'teal',
            label: 'SQL (Default)',
            sublabel: 'ACID + JOIN',
            badge: 'ปลอดภัยสุด',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'olap',
            x: 625,
            y: 250,
            kind: 'disk',
            color: 'violet',
            label: 'Columnar',
            sublabel: 'OLAP สรุปยอด',
            badge: 'ไว 20x+',
            badgeTone: 'violet',
            visible: true,
          },
        ],
        links: [
          {
            id: 'app-redis',
            from: { x: 185, y: 210 },
            to: { x: 325, y: 92 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
          {
            id: 'app-pg',
            from: { x: 192, y: 250 },
            to: { x: 322, y: 250 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#38bdf8', speed: 1.0 },
          },
          {
            id: 'pg-olap',
            from: { x: 438, y: 250 },
            to: { x: 565, y: 250 },
            visible: true,
            color: 'violet',
            dashed: true,
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 0.7 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'SQL', value: 'ACID/JOIN', tone: 'hit', icon: 'shield' },
          { label: 'DOC', value: 'JSON ก้อน', tone: 'flow', icon: 'db' },
          { label: 'KV', value: '< 1 ms', tone: 'hit', icon: 'zap' },
          { label: 'COLUMNAR', value: 'OLAP', tone: 'flow', icon: 'cpu' },
        ],
      };
    }
  }
}
