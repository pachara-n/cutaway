import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

export function renderAuditingStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'pretty_trap': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'โค้ดที่ AI เจนมาหน้าตาดูสะอาด คอมเมนต์สวย และผ่าน Unit Test แต่ซ่อน 6 จุดตายเชิงระบบไว้ข้างใน',
        nodes: [
          {
            id: 'ai',
            x: 145,
            y: 255,
            kind: 'cpu',
            color: 'violet',
            label: 'AI PR',
            sublabel: 'ฟอร์แมตสวยมาก',
            badge: 'ดูเหมือนดี!',
            badgeTone: 'violet',
            visible: true,
          },
          {
            id: 'surface',
            x: 380,
            y: 255,
            kind: 'doc',
            color: 'amber',
            label: 'ผิวหน้าสะอาด',
            sublabel: 'Test เขียว 100%*',
            badge: 'ระวังลวงตา!',
            badgeTone: 'amber',
            highlight: true,
            visible: true,
          },
          {
            id: 'bugs',
            x: 620,
            y: 255,
            kind: 'shield',
            color: 'rose',
            label: '6 จุดตายซ่อนอยู่',
            sublabel: 'พังเมื่อขึ้น Prod!',
            badge: 'ต้อง Audit',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-s',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'amber',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.9 },
          },
          {
            id: 's-b',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'rose',
            dashed: true,
            fault: true,
            label: 'ซ่อนเนียนมาก',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'STYLE', value: 'สวยมาก', tone: 'hit', icon: 'zap' },
          { label: 'COVERAGE', value: '100%*', tone: 'warn', icon: 'shield' },
          { label: 'จุดตาย', value: '6 จุด', tone: 'fault', icon: 'alert' },
          { label: 'ความเสี่ยง', value: 'ซ่อนลึก', tone: 'fault', icon: 'db' },
        ],
        noteCard: {
          id: 'pretty-note',
          icon: 'flag',
          title: 'Plausible-looking Code',
          rows: [
            { label: 'ผิวหน้า', value: 'ชื่อสวย · คอมเมนต์ครบ', accent: 'amber' },
            { label: 'ข้างใน', value: 'ซ่อนบั๊กระดับ Production', accent: 'rose' },
          ],
          footnote: 'ห้ามกด Approve PR จาก AI เพียงเพราะอ่านแล้วดูสะอาด',
        },
      };
    }

    case 'race_cond': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'จุดตายที่ 1 Race Condition: AI เขียน Check-Then-Act แบบ SELECT มาเช็กแล้วค่อย UPDATE ทำให้เงินติดลบ',
        nodes: [
          {
            id: 'req',
            x: 145,
            y: 255,
            kind: 'laptop',
            color: 'rose',
            label: '2 คำขอพร้อมกัน',
            sublabel: 'ถอน 100 ฿ × 2',
            visible: true,
          },
          {
            id: 'app',
            x: 380,
            y: 255,
            kind: 'server',
            color: 'rose',
            label: 'Check-Then-Act',
            sublabel: 'if (bal >= 100) UPDATE',
            badge: 'จุดตาย #1!',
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
            label: 'Wallet DB',
            sublabel: 'ยอดติดลบ -100 ฿!',
            badge: 'Double-Spend',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'r-a',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
          {
            id: 'a-d',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ผ่านทั้งคู่!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'จุดตาย #1', value: 'Race', tone: 'fault', icon: 'alert' },
          { label: 'เทส 1 คน', value: 'ผ่าน!', tone: 'warn', icon: 'users' },
          { label: 'โหลดพร้อมกัน', value: 'เงินติดลบ', tone: 'fault', icon: 'zap' },
          { label: 'วิธีแก้', value: 'Atomic SQL', tone: 'flow', icon: 'db' },
        ],
        noteCard: {
          id: 'race-audit-note',
          icon: 'bolt',
          title: 'Check-Then-Act',
          rows: [
            { label: 'กดคนเดียวบน Dev', value: 'ผ่านฉลุย ✓', accent: 'amber' },
            { label: 'กดพร้อมกันบน Prod', value: 'ตัดยอดซ้ำได้!', accent: 'rose' },
          ],
          footnote: 'ย้ายเงื่อนไข balance >= amount ลง WHERE ใน SQL เสมอ',
        },
      };
    }

    case 'n_plus_one': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'จุดตายที่ 2 N+1 Query: AI วนลูป for-of ยิง await query ใส่ DB ทีละแถว',
        nodes: [
          {
            id: 'loop',
            x: 145,
            y: 255,
            kind: 'cpu',
            color: 'rose',
            label: 'for (id of ids)',
            sublabel: '50 รอบในลูป',
            badge: 'จุดตาย #2!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'api',
            x: 380,
            y: 255,
            kind: 'server',
            color: 'amber',
            label: 'await db.find()',
            sublabel: 'ยิงทีละ 1 แถว',
            badge: '51 Queries!',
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
            label: 'Database',
            sublabel: 'ช้าจนคอขวด!',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'l-a',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.4 },
          },
          {
            id: 'a-d',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: '×51 รอบ!',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#f59e0b', speed: 1.8 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'จุดตาย #2', value: 'N+1 Query', tone: 'fault', icon: 'db' },
          { label: 'จำนวน DB', value: '51 รอบ!', tone: 'fault', icon: 'zap' },
          { label: 'ข้อมูล 5 แถว', value: 'ดูไม่ช้า', tone: 'warn', icon: 'clock' },
          { label: 'ข้อมูลจริง', value: 'DB ล่ม', tone: 'fault', icon: 'alert' },
        ],
        noteCard: {
          id: 'n1-audit-note',
          icon: 'pulse',
          title: 'จับตา await ในลูป',
          rows: [
            { label: 'ดึงรายชื่อ', value: '1 query', accent: 'teal' },
            { label: 'วนดึงรายละเอียดอีก 50', value: '+50 queries!', accent: 'rose' },
          ],
          footnote: 'บน Dev มีแค่ 3 แถวเลยไม่รู้สึก ช้าทันทีเมื่อขึ้น Prod',
        },
      };
    }

    case 'fix_race_n1': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'หลัง Audit แก้ Race Condition ด้วย Atomic UPDATE และแก้ N+1 ด้วย Batch JOIN เหลือแค่ 2 Queries',
        nodes: [
          {
            id: 'api',
            x: 150,
            y: 255,
            kind: 'server',
            color: 'teal',
            label: 'หลัง Audit',
            sublabel: 'Atomic + Batch',
            badge: 'ปลอดภัย & ไว',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'guard',
            x: 380,
            y: 255,
            kind: 'shield',
            color: 'emerald',
            label: 'WHERE bal >= amt',
            sublabel: '+ WHERE id IN (...)',
            badge: '51 → 2 Queries',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'db',
            x: 620,
            y: 255,
            kind: 'database',
            color: 'emerald',
            label: 'Database',
            sublabel: '0 Double-Spend',
            badge: 'เบาขึ้น 25×',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-g',
            from: { x: 208, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'teal',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'g-d',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'แค่ 2 Queries!',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'QUERIES', value: '51 → 2', tone: 'hit', icon: 'db' },
          { label: 'RACE', value: 'ปิดขาด', tone: 'hit', icon: 'shield' },
          { label: 'ความเร็ว', value: 'ไว 25×', tone: 'hit', icon: 'zap' },
          { label: 'ยอดเงิน', value: 'แม่น 100%', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'fix-sql-note',
          icon: 'shield',
          title: 'แก้ 2 จุดจบในไม่กี่บรรทัด',
          rows: [
            { label: 'Race Condition', value: 'Atomic Conditional SQL', accent: 'teal' },
            { label: 'N+1 Loop', value: 'JOIN / WHERE IN (...)', accent: 'teal' },
          ],
          footnote: 'แก้ตรงจุด DB ทำให้ทนโหลดพร้อมกันได้ดีที่สุด',
        },
        codeSnippet: {
          language: 'sql',
          caption: 'Atomic UPDATE: ตัดเงินเฉพาะตอนยอดพอ ปิด Race Condition ขาด 100%',
          code: `UPDATE wallets
SET balance = balance - $2
WHERE user_id = $1 AND balance >= $2
RETURNING balance; -- ถ้าได้ 0 แถว แปลว่ายอดไม่พอ`,
        },
      };
    }

    case 'idor_bug': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'จุดตายที่ 3 IDOR: เช็กว่าล็อกอินแล้ว (AuthN) แต่ลืมกรอง user_id จาก Session (AuthZ)',
        nodes: [
          {
            id: 'hacker',
            x: 145,
            y: 255,
            kind: 'laptop',
            color: 'rose',
            label: 'User #101',
            sublabel: 'GET /orders/102',
            badge: 'เปลี่ยนเลข ID!',
            badgeTone: 'fault',
            visible: true,
          },
          {
            id: 'api',
            x: 380,
            y: 255,
            kind: 'server',
            color: 'rose',
            label: 'มีแค่ AuthN!',
            sublabel: 'ลืมเช็ก Ownership',
            badge: 'จุดตาย #3 IDOR',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'data',
            x: 620,
            y: 255,
            kind: 'database',
            color: 'rose',
            label: 'ข้อมูล User #102',
            sublabel: 'รั่วไหลทั้งใบ!',
            badge: 'Critical!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'h-a',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
          },
          {
            id: 'a-d',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ไม่กรอง user_id',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#f59e0b', speed: 1.3 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'จุดตาย #3', value: 'IDOR', tone: 'fault', icon: 'alert' },
          { label: 'AUTHN', value: 'ผ่านแล้ว', tone: 'warn', icon: 'shield' },
          { label: 'AUTHZ', value: 'ลืมเช็ก!', tone: 'fault', icon: 'zap' },
          { label: 'ระดับภัย', value: 'Critical', tone: 'fault', icon: 'db' },
        ],
        noteCard: {
          id: 'idor-audit-note',
          icon: 'flag',
          title: 'AuthN ≠ AuthZ',
          rows: [
            { label: '❌ ลืมเจ้าของ', value: 'WHERE id = $1', accent: 'rose' },
            { label: '✅ ผูก Session', value: 'AND user_id = $session', accent: 'teal' },
          ],
          footnote: 'ห้ามเชื่อ userId ที่ส่งมาจาก URL หรือ Body ของลูกค้า',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'แค่เพิ่ม 1 บรรทัดผูก ownerId จาก Session ก็ปิดช่องโหว่ IDOR ได้ขาด',
          code: `// ❌ IDOR: ใครล็อกอินอยู่ก็เดาเลขดูของคนอื่นได้หมด
const order = await db.orders.findUnique({ where: { id: req.params.id } });

// ✅ ปลอดภัย: บังคับความเป็นเจ้าของจาก Server Session เสมอ
const order = await db.orders.findFirst({
  where: { id: req.params.id, userId: session.userId },
});`,
        },
      };
    }

    case 'swallowed_err': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'จุดตายที่ 4 Swallowed Errors: catch แล้วคืนค่าว่างเงียบๆ ทำให้ระบบพังแต่กราฟ Monitoring ยังเขียว 200 OK',
        nodes: [
          {
            id: 'boom',
            x: 145,
            y: 255,
            kind: 'database',
            color: 'rose',
            label: 'DB ล่ม / Error',
            sublabel: 'โยน Exception',
            fault: true,
            visible: true,
          },
          {
            id: 'catch',
            x: 380,
            y: 255,
            kind: 'shield',
            color: 'amber',
            label: 'catch { return [] }',
            sublabel: 'กลืน Error เงียบ!',
            badge: 'จุดตาย #4!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'mon',
            x: 620,
            y: 255,
            kind: 'laptop',
            color: 'emerald',
            label: 'Monitoring',
            sublabel: '200 OK (ตาบอด!)',
            badge: 'ไม่รู้ว่าพัง',
            badgeTone: 'amber',
            visible: true,
          },
        ],
        links: [
          {
            id: 'b-c',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.1 },
          },
          {
            id: 'c-m',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'amber',
            dashed: true,
            label: 'คืน [] หลอกๆ',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'จุดตาย #4', value: 'กลืน Err', tone: 'fault', icon: 'alert' },
          { label: 'STATUS', value: '200 OK*', tone: 'warn', icon: 'zap' },
          { label: 'ALERTS', value: '0 เสียง!', tone: 'fault', icon: 'shield' },
          { label: 'คนรู้ก่อน', value: 'ลูกค้า!', tone: 'fault', icon: 'users' },
        ],
        noteCard: {
          id: 'swallow-note',
          icon: 'bolt',
          title: 'Silent Failure อันตรายมาก',
          rows: [
            { label: 'AI ชอบเขียน', value: 'catch { return null / [] }', accent: 'rose' },
            { label: 'ควรทำจริง', value: 'Log บริบท + Throw ต่อ', accent: 'teal' },
          ],
          footnote: 'ระบบที่พังเงียบทำให้หาต้นตอยากกว่าพังดังๆ หลายเท่า',
        },
      };
    }

    case 'hallu_api': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'จุดตายที่ 5 Hallucinated API: AI เดาชื่อ method, option หรือแพ็กเกจที่ไม่มีจริงในเวอร์ชันที่ติดตั้ง',
        nodes: [
          {
            id: 'ai',
            x: 145,
            y: 255,
            kind: 'cpu',
            color: 'violet',
            label: 'ความจำเก่า LLM',
            sublabel: 'เดาชื่อ option เอง',
            visible: true,
          },
          {
            id: 'call',
            x: 380,
            y: 255,
            kind: 'doc',
            color: 'rose',
            label: 'sdk.verifyFast()',
            sublabel: 'ไม่มีฟังก์ชันนี้จริง!',
            badge: 'จุดตาย #5!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'check',
            x: 620,
            y: 255,
            kind: 'shield',
            color: 'teal',
            label: 'Docs / Lockfile',
            sublabel: 'ตรวจเวอร์ชันจริง',
            badge: 'จับได้ไว',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-c',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.0 },
          },
          {
            id: 'c-ch',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'teal',
            arrow: true,
            label: 'เช็กของจริง',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'จุดตาย #5', value: 'API หลอน', tone: 'fault', icon: 'alert' },
          { label: 'ความเสี่ยง', value: 'Supply Chain', tone: 'warn', icon: 'shield' },
          { label: 'วิธีจับ', value: 'Type + Docs', tone: 'hit', icon: 'cpu' },
          { label: 'แพ็กเกจ', value: 'เช็กเสมอ', tone: 'flow', icon: 'db' },
        ],
        noteCard: {
          id: 'hallu-api-note',
          icon: 'flag',
          title: 'API & Package หลอน',
          rows: [
            { label: 'Method / Option', value: 'เทียบเวอร์ชันใน lockfile', accent: 'teal' },
            { label: 'ชื่อ package ใหม่', value: 'ตรวจว่ามีจริง/น่าเชื่อถือ', accent: 'amber' },
          ],
          footnote: 'Strict TypeScript ช่วยจับ method หลอนได้ตั้งแต่ตอน build',
        },
      };
    }

    case 'over_mock': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'จุดตายที่ 6 Over-Mocked Tests: เทสที่ AI สร้างมัก Mock โค้ดเป้าหมายและ DB จนเขียวปลอม',
        nodes: [
          {
            id: 'test',
            x: 145,
            y: 255,
            kind: 'doc',
            color: 'emerald',
            label: 'AI Unit Test',
            sublabel: 'Coverage 100%!',
            badge: 'เขียวปลอม!',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'mock',
            x: 380,
            y: 255,
            kind: 'bucket',
            color: 'rose',
            label: 'Mock ทุกอย่าง',
            sublabel: 'เทสค่าที่ตั้งเอง',
            badge: 'จุดตาย #6!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'real',
            x: 620,
            y: 255,
            kind: 'database',
            color: 'slate',
            label: 'โค้ดจริง / DB',
            sublabel: 'ไม่เคยถูกทดสอบ!',
            dimmed: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 't-m',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#34d399', speed: 1.0 },
          },
          {
            id: 'm-r',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            label: '✕ ไม่ได้แตะเลย',
            labelTone: 'fault',
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'จุดตาย #6', value: 'Over-Mock', tone: 'fault', icon: 'alert' },
          { label: 'COVERAGE', value: '100%*', tone: 'warn', icon: 'zap' },
          { label: 'จับบั๊กจริง', value: 'แทบไม่ได้', tone: 'fault', icon: 'shield' },
          { label: 'ทางแก้', value: 'Real Test DB', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'overmock-audit-note',
          icon: 'clock',
          title: 'จับตาเทสเขียวปลอม',
          rows: [
            { label: 'Mock สิ่งที่จะเทส', value: 'ไร้ความหมาย', accent: 'rose' },
            { label: 'วิธีพิสูจน์ไวๆ', value: 'แกล้งใส่บั๊กต้องแดง!', accent: 'teal' },
          ],
          footnote: 'อย่าหลงเชื่อเลขเขียวจนกว่าจะแน่ใจว่าเทสแตะโค้ดจริง',
        },
      };
    }

    case 'audit_flow': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เช็กลิสต์ Audit PR จาก AI ภายใน 3 นาที: Concurrency/SQL, AuthZ/Error และ Real Tests',
        nodes: [
          {
            id: 'step1',
            x: 140,
            y: 255,
            kind: 'database',
            color: 'teal',
            label: '1. Data & Race',
            sublabel: 'Atomic SQL + N+1',
            badge: '1 นาที',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'step2',
            x: 380,
            y: 255,
            kind: 'shield',
            color: 'violet',
            label: '2. AuthZ & Err',
            sublabel: 'IDOR + catch + API',
            badge: '1 นาที',
            badgeTone: 'violet',
            highlight: true,
            visible: true,
          },
          {
            id: 'step3',
            x: 620,
            y: 255,
            kind: 'cpu',
            color: 'emerald',
            label: '3. Real Tests',
            sublabel: 'ไม่ Over-Mock',
            badge: '1 นาที',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 's1-s2',
            from: { x: 196, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'teal',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 's2-s3',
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
          { label: 'เวลาตรวจ', value: '3 นาที', tone: 'hit', icon: 'clock' },
          { label: 'ครอบคลุม', value: '6/6 จุด', tone: 'hit', icon: 'shield' },
          { label: 'ความมั่นใจ', value: 'สูงขึ้น', tone: 'hit', icon: 'zap' },
          { label: 'โฟกัส', value: 'ระบบจริง', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'checklist-note',
          icon: 'shield',
          title: 'ลำดับสแกน PR 3 นาที',
          rows: [
            { label: 'นาที 1', value: 'Race Condition · N+1', accent: 'teal' },
            { label: 'นาที 2', value: 'IDOR · catch{} · API', accent: 'violet' },
            { label: 'นาที 3', value: 'Over-Mocked Tests', accent: 'teal' },
          ],
          footnote: 'ประหยัดเวลาและจับบั๊กตัวร้ายได้มากกว่านั่งติชื่อตัวแปร',
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุป 6 จุดตายในโค้ด AI ที่ต้องสแกนก่อน Approve PR',
        nodes: [
          {
            id: 'a',
            x: 140,
            y: 255,
            kind: 'database',
            color: 'teal',
            label: 'Race & N+1',
            sublabel: 'Atomic + Batch',
            visible: true,
          },
          {
            id: 'b',
            x: 375,
            y: 68,
            kind: 'shield',
            color: 'emerald',
            label: 'Audit 6 จุดตาย',
            sublabel: 'พร้อมขึ้น Production',
            badge: 'ผ่านฉลุย',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'c',
            x: 375,
            y: 255,
            kind: 'key',
            color: 'violet',
            label: 'IDOR · Err · API',
            sublabel: 'AuthZ + No Silent',
            visible: true,
          },
          {
            id: 'd',
            x: 620,
            y: 255,
            kind: 'cpu',
            color: 'emerald',
            label: 'Real Tests',
            sublabel: 'ไม่ Mock หลอกตา',
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-c',
            from: { x: 196, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'b-c',
            from: { x: 375, y: 148 },
            to: { x: 375, y: 202 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.85 },
          },
          {
            id: 'c-d',
            from: { x: 432, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'RACE / N+1', value: 'ตรวจแล้ว', tone: 'hit', icon: 'db' },
          { label: 'IDOR', value: 'ปิดขาด', tone: 'hit', icon: 'shield' },
          { label: 'ERR / API', value: 'จริงจัง', tone: 'flow', icon: 'zap' },
          { label: 'TESTS', value: 'ของจริง', tone: 'hit', icon: 'cpu' },
        ],
      };
    }
  }
}
