import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

export function renderAcidIsolationStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'tx_still_breaks': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ห่อ BEGIN...COMMIT แล้วแต่เมื่อคนกดพร้อมกันยอดเงินก็ยังติดลบได้',
        nodes: [
          {
            id: 'txa',
            x: 140,
            y: 68,
            kind: 'laptop',
            color: 'amber',
            label: 'Tx A: ถอน 500 ฿',
            sublabel: 'อ่านได้ 500 ฿ (ผ่าน!)',
            visible: true,
          },
          {
            id: 'txb',
            x: 620,
            y: 68,
            kind: 'laptop',
            color: 'amber',
            label: 'Tx B: ถอน 500 ฿',
            sublabel: 'อ่านได้ 500 ฿ (ผ่าน!)',
            visible: true,
          },
          {
            id: 'db',
            x: 380,
            y: 250,
            kind: 'database',
            color: 'rose',
            label: 'บัญชีเหลือ -500 ฿!',
            sublabel: 'BEGIN...COMMIT ผ่านทั้งคู่',
            badge: 'Lost Update!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-d',
            from: { x: 185, y: 112 },
            to: { x: 325, y: 205 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ถอนซ้ำ!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
          {
            id: 'b-d',
            from: { x: 575, y: 112 },
            to: { x: 435, y: 205 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ถอนซ้ำ!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ยอดก่อนถอน', value: '500 ฿', tone: 'flow', icon: 'db' },
          { label: 'ถอนพร้อมกัน', value: '2 ครั้ง', tone: 'warn', icon: 'users' },
          { label: 'ยอดหลังถอน', value: '-500 ฿!', tone: 'fault', icon: 'alert' },
          { label: 'สถานะ', value: 'Lost Update', tone: 'fault', icon: 'shield' },
        ],
        noteCard: {
          id: 'tx-myth',
          icon: 'flag',
          title: 'ความเข้าใจผิดยอดฮิต',
          rows: [
            { label: 'คิดว่า BEGIN...COMMIT', value: 'กันชนกันได้หมด', accent: 'amber' },
            { label: 'ความจริงค่าเริ่มต้น', value: '→ ยังชนกันได้!', accent: 'rose' },
          ],
          footnote: 'ขึ้นกับระดับ Isolation Level ที่ฐานข้อมูลตั้งไว้',
        },
      };
    }

    case 'acid_meaning': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ความหมายจริงทั้ง 4 ตัวของ ACID และบทบาทของ WAL',
        nodes: [
          {
            id: 'ac',
            x: 150,
            y: 250,
            kind: 'shield',
            color: 'teal',
            label: 'A · C',
            sublabel: 'ครบหรือยกเลิก · ตรงกฎ',
            badge: 'Atomicity · Consistency',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'id',
            x: 385,
            y: 250,
            kind: 'cpu',
            color: 'blue',
            label: 'I · Isolation',
            sublabel: 'เลือกความเข้มได้หลายระดับ',
            badge: 'ไม่ใช่ Serial เสมอ!',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'wal',
            x: 620,
            y: 250,
            kind: 'disk',
            color: 'violet',
            label: 'D · Durability (WAL)',
            sublabel: 'จดลงไฟล์ก่อนไฟดับไม่หาย',
            badge: 'Write-Ahead Log',
            badgeTone: 'violet',
            visible: true,
          },
        ],
        links: [
          {
            id: 'l1',
            from: { x: 206, y: 250 },
            to: { x: 326, y: 250 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'l2',
            from: { x: 444, y: 250 },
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
          { label: 'A', value: 'ทำครบ/ไม่ทำ', tone: 'hit', icon: 'shield' },
          { label: 'C', value: 'ตรง Constraint', tone: 'hit', icon: 'db' },
          { label: 'I', value: 'หลายระดับ', tone: 'warn', icon: 'cpu' },
          { label: 'D', value: 'WAL ไม่หาย', tone: 'flow', icon: 'zap' },
        ],
        noteCard: {
          id: 'acid-card',
          icon: 'pulse',
          title: 'หัวใจของตัว I',
          rows: [
            { label: 'Isolation สูงสุด', value: 'ปลอดภัยแต่ช้า', accent: 'amber' },
            { label: 'DB เลยตั้งเริ่มต้น', value: 'ไว้ระดับกลางๆ', accent: 'teal' },
          ],
        },
      };
    }

    case 'read_committed': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Read Committed ของ PostgreSQL อ่านแถวเดิม 2 รอบใน Tx เดียวอาจได้ค่าไม่เท่ากัน',
        nodes: [
          {
            id: 't1',
            x: 140,
            y: 250,
            kind: 'server',
            color: 'amber',
            label: 'Tx A (Read Committed)',
            sublabel: 'อ่านรอบ 1 ได้ 500 ฿',
            badge: 'อ่านรอบ 2 ได้ 0 ฿!',
            badgeTone: 'fault',
            visible: true,
          },
          {
            id: 'db',
            x: 385,
            y: 250,
            kind: 'database',
            color: 'blue',
            label: 'PostgreSQL',
            sublabel: 'เห็นของที่เพิ่ง Commit',
            badge: 'Default ของ PG',
            badgeTone: 'amber',
            highlight: true,
            visible: true,
          },
          {
            id: 't2',
            x: 625,
            y: 250,
            kind: 'server',
            color: 'emerald',
            label: 'Tx B Commit แทรก',
            sublabel: 'หักเงินไป 500 ฿ แล้ว',
            visible: true,
          },
        ],
        links: [
          {
            id: 't1-db',
            from: { x: 196, y: 250 },
            to: { x: 326, y: 250 },
            visible: true,
            color: 'amber',
            label: 'Non-Repeatable Read',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fb7185', speed: 1.0 },
          },
          {
            id: 't2-db',
            from: { x: 568, y: 250 },
            to: { x: 444, y: 250 },
            visible: true,
            color: 'emerald',
            label: 'COMMIT',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'LEVEL', value: 'Read Committed', tone: 'warn', icon: 'db' },
          { label: 'DIRTY READ', value: 'กันได้', tone: 'hit', icon: 'shield' },
          { label: 'LOST UPDATE', value: 'ยังเกิดได้!', tone: 'fault', icon: 'alert' },
          { label: 'DEFAULT ของ', value: 'PostgreSQL', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'rc-card',
          icon: 'flag',
          title: 'อันตรายของ Read-Modify-Write',
          rows: [
            { label: 'SELECT balance', value: '→ มาเช็กในแอป', accent: 'amber' },
            { label: 'UPDATE balance', value: '→ เขียนทับกันได้!', accent: 'rose' },
          ],
          footnote: 'AI ชอบเขียนแบบนี้ใน BEGIN...COMMIT โดยไม่ล็อกแถว',
        },
      };
    }

    case 'mvcc_snapshot': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'MVCC เก็บข้อมูลหลายเวอร์ชันให้คนอ่านเห็นภาพ Snapshot ของตัวเองโดยไม่บล็อกคนเขียน',
        nodes: [
          {
            id: 'reader',
            x: 145,
            y: 250,
            kind: 'laptop',
            color: 'teal',
            label: 'คนอ่าน (Reader)',
            sublabel: 'อ่าน Snapshot v1',
            badge: 'ไม่ต้องรอเขียน!',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'mvcc',
            x: 385,
            y: 250,
            kind: 'stack',
            color: 'blue',
            label: 'MVCC Versions',
            sublabel: 'เก็บข้อมูลหลายเวอร์ชัน',
            badge: 'ถ่ายภาพ Snapshot',
            badgeTone: 'teal',
            metaSlots: ['v1: 500 ฿', 'v2: 0 ฿'],
            highlight: true,
            visible: true,
          },
          {
            id: 'writer',
            x: 625,
            y: 250,
            kind: 'server',
            color: 'violet',
            label: 'คนเขียน (Writer)',
            sublabel: 'สร้างเวอร์ชัน v2 ใหม่',
            badge: 'ไม่โดนอ่านขวาง',
            badgeTone: 'violet',
            visible: true,
          },
        ],
        links: [
          {
            id: 'r-m',
            from: { x: 202, y: 250 },
            to: { x: 326, y: 250 },
            visible: true,
            color: 'teal',
            label: 'เห็น v1',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
          {
            id: 'w-m',
            from: { x: 568, y: 250 },
            to: { x: 444, y: 250 },
            visible: true,
            color: 'violet',
            label: 'เขียน v2',
            labelTone: 'violet',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'กลไก', value: 'MVCC', tone: 'hit', icon: 'cpu' },
          { label: 'READ VS WRITE', value: 'ไม่บล็อกกัน', tone: 'hit', icon: 'zap' },
          { label: 'เก็บข้อมูล', value: 'หลายเวอร์ชัน', tone: 'flow', icon: 'db' },
          { label: 'อ่านซ้ำใน Tx', value: 'นิ่งคงที่', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'mvcc-card',
          icon: 'bolt',
          title: 'ทำไมเว็บจึงเร็วขึ้นมาก',
          rows: [
            { label: 'Readers', value: 'ไม่บล็อก Writers', accent: 'teal' },
            { label: 'Writers', value: 'ไม่บล็อก Readers', accent: 'violet' },
          ],
          footnote: 'แต่ละ Transaction อ่านภาพ Snapshot ตามเวลาที่เริ่ม',
        },
      };
    }

    case 'pg_vs_mysql': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เทียบค่าเริ่มต้น PostgreSQL ใช้ Read Committed ส่วน MySQL InnoDB ใช้ Repeatable Read พร้อม Gap Locks',
        nodes: [
          {
            id: 'pg',
            x: 205,
            y: 250,
            kind: 'database',
            color: 'blue',
            label: 'PostgreSQL',
            sublabel: 'Default: Read Committed',
            badge: 'SSI (Serializable)',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'mysql',
            x: 545,
            y: 250,
            kind: 'database',
            color: 'amber',
            label: 'MySQL InnoDB',
            sublabel: 'Default: Repeatable Read',
            badge: 'Next-Key Gap Lock',
            badgeTone: 'amber',
            highlight: true,
            visible: true,
          },
          {
            id: 'top',
            x: 375,
            y: 68,
            kind: 'cpu',
            color: 'violet',
            label: 'ค่าเริ่มต้นไม่เหมือนกัน!',
            sublabel: 'อย่าเหมารวมทุก DB',
            visible: true,
          },
        ],
        links: [
          {
            id: 't-p',
            from: { x: 320, y: 112 },
            to: { x: 225, y: 198 },
            visible: true,
            color: 'blue',
            packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 0.9 },
          },
          {
            id: 't-m',
            from: { x: 430, y: 112 },
            to: { x: 525, y: 198 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'POSTGRES', value: 'Read Committed', tone: 'flow', icon: 'db' },
          { label: 'MYSQL INNODB', value: 'Repeatable Read', tone: 'warn', icon: 'db' },
          { label: 'GAP LOCK', value: 'InnoDB ใช้', tone: 'warn', icon: 'shield' },
          { label: 'จำไว้', value: 'พฤติกรรมต่างกัน', tone: 'flow', icon: 'alert' },
        ],
        noteCard: {
          id: 'engine-diff',
          icon: 'pulse',
          title: 'เทียบ 2 ตัวดัง',
          rows: [
            { label: 'PostgreSQL', value: 'RC · SSI ตรวจจับชน', accent: 'teal' },
            { label: 'MySQL InnoDB', value: 'RR · Gap Lock กันแทรก', accent: 'amber' },
          ],
        },
      };
    }

    case 'write_skew': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'กับดัก Write Skew หมอ 2 คนอ่าน Snapshot เดียวกันแล้วกดออกเวรคนละแถวจนเหลือ 0 คน',
        nodes: [
          {
            id: 'docA',
            x: 140,
            y: 68,
            kind: 'laptop',
            color: 'amber',
            label: 'หมอ A กดออกเวร',
            sublabel: 'เห็นเข้าเวร 2 คน → แก้แถว A',
            visible: true,
          },
          {
            id: 'docB',
            x: 620,
            y: 68,
            kind: 'laptop',
            color: 'amber',
            label: 'หมอ B กดออกเวร',
            sublabel: 'เห็นเข้าเวร 2 คน → แก้แถว B',
            visible: true,
          },
          {
            id: 'db',
            x: 380,
            y: 250,
            kind: 'database',
            color: 'rose',
            label: 'เหลือหมอ 0 คน!',
            sublabel: 'แก้คนละแถว → RR ปล่อยผ่าน',
            badge: 'Write Skew!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-d',
            from: { x: 185, y: 112 },
            to: { x: 325, y: 205 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'UPDATE row A',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.3 },
          },
          {
            id: 'b-d',
            from: { x: 575, y: 112 },
            to: { x: 435, y: 205 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'UPDATE row B',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.3 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'LEVEL', value: 'Repeatable Read', tone: 'warn', icon: 'shield' },
          { label: 'แถวที่แก้', value: 'คนละแถว', tone: 'warn', icon: 'db' },
          { label: 'หมอเข้าเวร', value: '0 คน!', tone: 'fault', icon: 'alert' },
          { label: 'อาการ', value: 'Write Skew', tone: 'fault', icon: 'users' },
        ],
        noteCard: {
          id: 'write-skew-note',
          icon: 'flag',
          title: 'ทำไม Repeatable Read เอาไม่อยู่',
          rows: [
            { label: 'แก้แถวเดียวกัน', value: '→ Snapshot จับได้', accent: 'teal' },
            { label: 'แก้คนละแถว', value: '→ หลุดเกิด Write Skew!', accent: 'rose' },
          ],
          footnote: 'พบบ่อยในระบบจัดเวร, โควตาคูปอง และวงเงินรวมข้ามบัญชี',
        },
        codeSnippet: {
          language: 'sql',
          caption: 'ตัวอย่างคำสั่งที่ทำให้เกิด Write Skew บน Repeatable Read',
          code: `-- ทั้ง Tx A (id=1) และ Tx B (id=2) เห็น COUNT = 2 พร้อมกัน
BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT COUNT(*) FROM doctors WHERE on_call = true; -- ได้ 2
UPDATE doctors SET on_call = false WHERE id = :my_id; -- แก้คนละแถว!
COMMIT; -- ผ่านทั้งคู่ จนเหลือหมอ 0 คน`,
        },
      };
    }

    case 'atomic_update': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ใช้ Atomic Conditional UPDATE เช็กและหักค่าจบในคำสั่ง SQL เดียวกัน',
        nodes: [
          {
            id: 'app',
            x: 140,
            y: 250,
            kind: 'server',
            color: 'teal',
            label: 'คำสั่งเดียวจบ',
            sublabel: 'ไม่ดึงมาคิดในแอป',
            visible: true,
          },
          {
            id: 'db',
            x: 385,
            y: 250,
            kind: 'database',
            color: 'emerald',
            label: 'Atomic SQL',
            sublabel: 'SET bal = bal-500 WHERE >=500',
            badge: 'ปลอดภัย 100%',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'out',
            x: 625,
            y: 250,
            kind: 'shield',
            color: 'teal',
            label: 'ไม่มีทางติดลบ',
            sublabel: 'Tx ที่ 2 ได้ 0 rows',
            badge: 'กัน Lost Update',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-d',
            from: { x: 196, y: 250 },
            to: { x: 326, y: 250 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'd-o',
            from: { x: 444, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'วิธีแก้', value: 'Atomic SQL', tone: 'hit', icon: 'shield' },
          { label: 'ROUND-TRIP', value: '1 รอบ', tone: 'hit', icon: 'zap' },
          { label: 'ยอดติดลบ', value: '0% โอกาส', tone: 'hit', icon: 'db' },
          { label: 'เหมาะกับ', value: 'แถวเดียว', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'atomic-card',
          icon: 'shield',
          title: 'ท่าแก้เบาที่สุดสำหรับ 1 แถว',
          rows: [
            { label: 'หักเงิน / ตัดสต็อก', value: 'เช็กใน WHERE เลย', accent: 'teal' },
            { label: 'Tx แรกผ่าน', value: 'Tx สองแก้ 0 แถว', accent: 'teal' },
          ],
        },
        codeSnippet: {
          language: 'sql',
          caption: 'แทนที่ SELECT+if+UPDATE ด้วย Atomic Conditional UPDATE',
          code: `UPDATE accounts
SET balance = balance - 500
WHERE id = 1 AND balance >= 500
RETURNING balance; -- ถ้าว่างแปลว่าเงินไม่พอ`,
        },
      };
    }

    case 'for_update': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'SELECT FOR UPDATE ล็อกแถวที่เกี่ยวข้องไว้ให้ Tx B รอจน Tx A ทำงานเสร็จ',
        nodes: [
          {
            id: 'txa',
            x: 140,
            y: 250,
            kind: 'key',
            color: 'teal',
            label: 'Tx A ถือ Lock',
            sublabel: 'อ่าน → เช็ก → แก้ → Commit',
            badge: 'ทำงานก่อน',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'db',
            x: 385,
            y: 250,
            kind: 'shield',
            color: 'amber',
            label: 'SELECT ... FOR UPDATE',
            sublabel: 'ล็อกแถวที่เกี่ยวไว้ก่อน',
            badge: 'Pessimistic Lock',
            badgeTone: 'amber',
            highlight: true,
            visible: true,
          },
          {
            id: 'txb',
            x: 625,
            y: 250,
            kind: 'queue',
            color: 'amber',
            label: 'Tx B ต่อคิวรอ',
            sublabel: 'รอเห็นค่าล่าสุดหลัง A จบ',
            badge: 'Lock Wait',
            badgeTone: 'amber',
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-d',
            from: { x: 196, y: 250 },
            to: { x: 326, y: 250 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
          {
            id: 'b-d',
            from: { x: 568, y: 250 },
            to: { x: 444, y: 250 },
            visible: true,
            color: 'amber',
            dashed: true,
            label: 'รอปลดล็อก',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.6 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'วิธีแก้', value: 'FOR UPDATE', tone: 'hit', icon: 'shield' },
          { label: 'WRITE SKEW', value: 'กันได้', tone: 'hit', icon: 'db' },
          { label: 'ข้อแลกเปลี่ยน', value: 'รอ Lock', tone: 'warn', icon: 'clock' },
          { label: 'RETRY LOOP', value: 'ไม่ต้องมี', tone: 'hit', icon: 'cpu' },
        ],
        noteCard: {
          id: 'for-upd-card',
          icon: 'bolt',
          title: 'ข้อดี-ข้อเสียของ Row Lock',
          rows: [
            { label: 'ข้อดี', value: 'เข้าใจง่าย ไม่ต้อง Retry', accent: 'teal' },
            { label: 'ข้อเสีย', value: 'คนรุมเยอะคิวยาว', accent: 'amber' },
          ],
          footnote: 'ระวัง Deadlock! ถ้าล็อกหลายแถวให้เรียง id เสมอ',
        },
      };
    }

    case 'serializable_ssi': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'SERIALIZABLE (SSI) ให้รันขนานก่อนแล้วตรวจจับความขัดแย้งโยน Error 40001 ให้แอป Retry',
        nodes: [
          {
            id: 'app',
            x: 140,
            y: 250,
            kind: 'server',
            color: 'violet',
            label: 'App + Retry Loop',
            sublabel: 'จับ SQLSTATE 40001',
            badge: 'ต้องมี Retry!',
            badgeTone: 'violet',
            highlight: true,
            visible: true,
          },
          {
            id: 'ssi',
            x: 385,
            y: 250,
            kind: 'shield',
            color: 'teal',
            label: 'SERIALIZABLE (SSI)',
            sublabel: 'ตรวจจับ Write Skew อัตโนมัติ',
            badge: 'กันได้ 100%',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'out',
            x: 625,
            y: 250,
            kind: 'database',
            color: 'emerald',
            label: 'ข้อมูลถูกต้องเป๊ะ',
            sublabel: 'หมอเหลือ >= 1 เสมอ',
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-s',
            from: { x: 196, y: 250 },
            to: { x: 326, y: 250 },
            visible: true,
            color: 'violet',
            label: '40001 → Retry',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#f59e0b', speed: 1.0 },
          },
          {
            id: 's-o',
            from: { x: 444, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'LEVEL', value: 'SERIALIZABLE', tone: 'hit', icon: 'shield' },
          { label: 'WRITE SKEW', value: 'กัน 100%', tone: 'hit', icon: 'db' },
          { label: 'ERROR ชนกัน', value: '40001', tone: 'warn', icon: 'alert' },
          { label: 'ฝั่งแอป', value: 'ต้อง Idempotent', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'ssi-card',
          icon: 'shield',
          title: 'กฎเหล็กของ SERIALIZABLE',
          rows: [
            { label: 'ชนกันเมื่อไร', value: '→ DB โยน Error 40001', accent: 'amber' },
            { label: 'โค้ดฝั่งแอป', value: '→ ต้องวน Retry เอง', accent: 'violet' },
          ],
          footnote: 'ถ้าไม่มี Retry Loop ผู้ใช้จะเจอ Error 500 ทันทีที่ชนกัน',
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุป ACID, MVCC และวิธีกัน Write Skew',
        nodes: [
          {
            id: 'mvcc',
            x: 145,
            y: 250,
            kind: 'stack',
            color: 'blue',
            label: 'MVCC Snapshot',
            sublabel: 'PG=RC · MySQL=RR',
            visible: true,
          },
          {
            id: 'skew',
            x: 380,
            y: 250,
            kind: 'shield',
            color: 'amber',
            label: 'ระวัง Write Skew',
            sublabel: 'แก้คนละแถวหลุด RR',
            visible: true,
          },
          {
            id: 'fix',
            x: 615,
            y: 250,
            kind: 'key',
            color: 'teal',
            label: 'Atomic / Lock / SSI',
            sublabel: '40001 + Retry Loop',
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
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
          },
          {
            id: 'l2',
            from: { x: 438, y: 250 },
            to: { x: 558, y: 250 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'POSTGRES', value: 'Read Committed', tone: 'flow', icon: 'db' },
          { label: 'MYSQL', value: 'Repeatable Read', tone: 'warn', icon: 'db' },
          { label: 'กับดัก', value: 'Write Skew', tone: 'fault', icon: 'alert' },
          { label: 'ทางแก้', value: 'Lock / SSI', tone: 'hit', icon: 'shield' },
        ],
      };
    }
  }
}
