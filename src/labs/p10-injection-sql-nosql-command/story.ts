import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function baseNodes(opts: {
  inLabel?: string;
  inSub?: string;
  inBadge?: string;
  inTone?: DioramaNodeSpec['badgeTone'];
  inColor?: DioramaNodeSpec['color'];
  midKind?: DioramaNodeSpec['kind'];
  midColor?: DioramaNodeSpec['color'];
  midLabel?: string;
  midSub?: string;
  midBadge?: string;
  midTone?: DioramaNodeSpec['badgeTone'];
  midFault?: boolean;
  midHighlight?: boolean;
  midSlots?: string[];
  dbKind?: DioramaNodeSpec['kind'];
  dbColor?: DioramaNodeSpec['color'];
  dbLabel?: string;
  dbSub?: string;
  dbBadge?: string;
  dbTone?: DioramaNodeSpec['badgeTone'];
  dbFault?: boolean;
  dbDimmed?: boolean;
}): DioramaNodeSpec[] {
  return [
    {
      id: 'input',
      x: 130,
      y: 255,
      kind: 'laptop',
      color: opts.inColor ?? 'blue',
      label: opts.inLabel ?? 'ช่องกรอกผู้ใช้',
      sublabel: opts.inSub,
      badge: opts.inBadge,
      badgeTone: opts.inTone,
      visible: true,
    },
    {
      id: 'parser',
      x: 370,
      y: 255,
      kind: opts.midKind ?? 'doc',
      color: opts.midColor ?? 'amber',
      label: opts.midLabel ?? 'สร้างคำสั่ง',
      sublabel: opts.midSub,
      badge: opts.midBadge,
      badgeTone: opts.midTone,
      fault: opts.midFault,
      highlight: opts.midHighlight,
      metaSlots: opts.midSlots,
      visible: true,
    },
    {
      id: 'target',
      x: 625,
      y: 255,
      kind: opts.dbKind ?? 'database',
      color: opts.dbColor ?? 'blue',
      label: opts.dbLabel ?? 'Database',
      sublabel: opts.dbSub,
      badge: opts.dbBadge,
      badgeTone: opts.dbTone,
      fault: opts.dbFault,
      dimmed: opts.dbDimmed,
      visible: true,
    },
  ];
}

export function renderInjectionStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'sqli_concat': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ต่อข้อความจากผู้ใช้เข้าไปในคำสั่ง SQL ตรงๆ ดูทำงานปกติกับอินพุตทั่วไป',
        nodes: baseNodes({
          inSub: 'mint@example.com',
          inBadge: 'อินพุตปกติ',
          inTone: 'teal',
          midColor: 'amber',
          midLabel: 'ต่อสตริง SQL',
          midSub: 'WHERE email = "..."',
          midBadge: 'ยังไม่แยกข้อมูล!',
          midTone: 'amber',
          midSlots: ['CONCAT', 'RISK'],
          dbColor: 'emerald',
          dbSub: 'คืนข้อมูล mint',
          dbBadge: 'ดูเหมือนปกติ',
          dbTone: 'teal',
        }),
        links: [
          {
            id: 'i-p',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            label: 'บวกสตริงตรงๆ',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
          },
          {
            id: 'p-t',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'รูปแบบ', value: 'String Concat', tone: 'warn', icon: 'zap' },
          { label: 'แยก DATA', value: 'ไม่แยก!', tone: 'fault', icon: 'alert' },
          { label: 'สถานะ', value: 'รอวันโดน', tone: 'warn', icon: 'clock' },
          { label: 'ความปลอดภัย', value: 'เสี่ยงสูง', tone: 'fault', icon: 'shield' },
        ],
        noteCard: {
          id: 'concat-brief',
          icon: 'flag',
          title: 'โค้ดที่ดูไร้พิษภัย',
          rows: [
            { label: 'อินพุตปกติ', value: 'ทำงานผ่านฉลุย', accent: 'teal' },
            { label: 'ซ่อนระเบิด', value: 'ไม่แยกโค้ดกับข้อมูล', accent: 'rose' },
          ],
          footnote: 'ปัญหาจะโผล่ทันทีเมื่อผู้ใช้พิมพ์อักขระพิเศษอย่าง Quote',
        },
      };
    }

    case 'sqli_payload': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Payload Quote และ OR 1=1 ปิดข้อความเดิมแล้วเปลี่ยนเงื่อนไข SQL ให้เป็นจริงเสมอ',
        nodes: baseNodes({
          inColor: 'rose',
          inSub: "' OR '1'='1' --",
          inBadge: 'Payload โจมตี',
          inTone: 'fault',
          midColor: 'rose',
          midLabel: 'SQL ถูกแก้โครงสร้าง',
          midSub: "email='' OR '1'='1'",
          midBadge: 'ตัดเช็กรหัสทิ้ง!',
          midTone: 'fault',
          midFault: true,
          midSlots: ['OR 1=1', '-- SKIP'],
          dbColor: 'rose',
          dbSub: 'คืนแถว Admin!',
          dbBadge: 'ล็อกอินทะลุ!',
          dbTone: 'fault',
          dbFault: true,
        }),
        links: [
          {
            id: 'i-p',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: "แทรก ' + --",
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
          {
            id: 'p-t',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'จริงเสมอ!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ช่องโหว่', value: 'SQLi', tone: 'fault', icon: 'alert' },
          { label: 'แยก DATA', value: 'ไม่แยก!', tone: 'fault', icon: 'db' },
          { label: 'เงื่อนไข', value: 'เป็นจริงเสมอ', tone: 'fault', icon: 'zap' },
          { label: 'ผลลัพธ์', value: 'ล็อกอินทะลุ!', tone: 'fault', icon: 'shield' },
        ],
        codeSnippet: {
          language: 'sql',
          caption: 'แค่ Quote ตัวเดียวก็เปลี่ยนความหมายของ Query ทั้งบรรทัดได้',
          code: `-- อินพุตผู้ใช้: ' OR '1'='1' --
SELECT * FROM users
WHERE email = '' OR '1'='1' --' AND password = '...'`,
        },
      };
    }

    case 'data_vs_code': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ต้นตอร่วมของ Injection ทุกชนิดคือ Data ปะปนเข้าไปในช่อง Code จน Parser ตีความผิด',
        nodes: baseNodes({
          inColor: 'rose',
          inLabel: 'Untrusted Data',
          inSub: 'ข้อความจากผู้ใช้',
          midKind: 'cpu',
          midColor: 'rose',
          midLabel: 'Parser (SQL/Shell)',
          midSub: 'แยกไม่ออก!',
          midBadge: 'Data = Code?',
          midTone: 'fault',
          midFault: true,
          dbColor: 'rose',
          dbLabel: 'รันคำสั่งผิด',
          dbSub: 'DB / NoSQL / OS',
          dbFault: true,
        }),
        links: [
          {
            id: 'i-p',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ปนเข้าไวยากรณ์',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
          },
          {
            id: 'p-t',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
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
          { label: 'SQLi', value: 'ปน SQL', tone: 'fault', icon: 'db' },
          { label: 'NoSQLi', value: 'ปน JSON $op', tone: 'fault', icon: 'zap' },
          { label: 'CMD INJ.', value: 'ปน Shell ;', tone: 'fault', icon: 'cpu' },
          { label: 'ต้นตอ', value: 'เหมือนกันหมด', tone: 'warn', icon: 'alert' },
        ],
        noteCard: {
          id: 'root-cause',
          icon: 'pulse',
          title: 'กฎทองข้อเดียว',
          rows: [
            { label: 'Data (ข้อมูล)', value: 'ห้ามเปลี่ยนโครงสร้าง', accent: 'teal' },
            { label: 'Code (คำสั่ง)', value: 'คอมไพล์แยกไว้ก่อน', accent: 'amber' },
          ],
          footnote: 'เข้าใจจุดนี้แล้วจะมองออกทุก Injection ในโลก',
        },
      };
    }

    case 'blocklist_fail': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Blocklist ที่ไล่ลบคำต้องห้ามอย่าง DROP หรือช่องว่างหลบได้เสมอ',
        nodes: baseNodes({
          inColor: 'rose',
          inSub: 'DrOp / /**/ / \\x27',
          inBadge: 'พลิกแพลงหนีได้',
          inTone: 'fault',
          midColor: 'amber',
          midLabel: 'Blocklist Regex',
          midSub: 'ลบคำว่า DROP / OR',
          midBadge: 'หลุดตลอด!',
          midTone: 'amber',
          midFault: true,
          dbColor: 'rose',
          dbSub: 'ยังโดนเจาะ!',
          dbBadge: 'ไม่ปลอดภัย',
          dbTone: 'fault',
          dbFault: true,
        }),
        links: [
          {
            id: 'i-p',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.2 },
          },
          {
            id: 'p-t',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'หลุด Regex ได้',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.3 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'BLOCKLIST', value: 'หลบได้เสมอ', tone: 'fault', icon: 'alert' },
          { label: 'การดูแล', value: 'ไล่ตามไม่จบ', tone: 'warn', icon: 'clock' },
          { label: 'ทางเลือกดี', value: 'Param / Allow', tone: 'hit', icon: 'shield' },
          { label: 'ความมั่นใจ', value: 'ต่ำมาก', tone: 'fault', icon: 'zap' },
        ],
        noteCard: {
          id: 'blocklist-card',
          icon: 'flag',
          title: 'ทำไม Blocklist พัง',
          rows: [
            { label: 'DR/**/OP / oR', value: 'ข้ามคำต้องห้าม', accent: 'rose' },
            { label: 'ข้อมูลจริงพัง', value: 'เช่น นามสกุล O’Brien', accent: 'amber' },
          ],
          footnote: 'อย่าเดาว่าคนร้ายจะพิมพ์อะไร ให้แยกโครงสร้างคำสั่งแทน',
        },
      };
    }

    case 'param_query': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Parameterized Query คอมไพล์แผน SQL แยกไว้ก่อน แล้วส่งค่า $1 เป็นข้อมูลล้วน',
        nodes: baseNodes({
          inColor: 'amber',
          inSub: "' OR '1'='1' --",
          inBadge: 'ส่งมาเป็น $1',
          inTone: 'teal',
          midKind: 'shield',
          midColor: 'teal',
          midLabel: 'Parameterized ($1)',
          midSub: 'แผน SQL ล็อกตายตัว',
          midBadge: 'แยก Code/Data',
          midTone: 'teal',
          midHighlight: true,
          dbColor: 'emerald',
          dbSub: 'หาอีเมลนี้ไม่เจอ (0)',
          dbBadge: 'กัน SQLi 100%',
          dbTone: 'teal',
        }),
        links: [
          {
            id: 'i-p',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            label: 'ผูกเป็นค่า $1',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'p-t',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'มองเป็นตัวอักษรล้วน',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'แยก DATA', value: 'ขาด 100%', tone: 'hit', icon: 'shield' },
          { label: 'แผน SQL', value: 'ล็อกก่อนรับค่า', tone: 'hit', icon: 'db' },
          { label: 'ผลโจมตี', value: '0 แถว (ปลอดภัย)', tone: 'hit', icon: 'zap' },
          { label: 'รูปแบบ', value: '$1 / ?', tone: 'flow', icon: 'cpu' },
        ],
        codeSnippet: {
          language: 'ts',
          caption: 'Parameterized Query: ต่อให้พิมพ์ \' OR \'1\'=\'1\' ระบบก็มองเป็นแค่ชื่ออีเมลธรรมดา',
          code: `// ✅ ปลอดภัย: แยกคำสั่งกับค่าข้อมูลผ่าน $1
await db.query(
  'SELECT id, email FROM users WHERE email = $1',
  [req.body.email]
);`,
        },
      };
    }

    case 'order_allowlist': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ชื่อคอลัมน์ใน ORDER BY ใส่ $1 ไม่ได้ ต้อง Map ผ่าน Allowlist คงที่เท่านั้น',
        nodes: baseNodes({
          inSub: 'sort=price_asc',
          inBadge: 'เลือกคอลัมน์',
          inTone: 'amber',
          midKind: 'shield',
          midColor: 'violet',
          midLabel: 'Allowlist Map',
          midSub: 'รับเฉพาะที่อนุญาต',
          midBadge: 'ORDER BY ปลอดภัย',
          midTone: 'violet',
          midHighlight: true,
          dbColor: 'emerald',
          dbSub: 'ORDER BY price ASC',
          dbBadge: 'ไม่มีสตริงดิบ',
          dbTone: 'teal',
        }),
        links: [
          {
            id: 'i-p',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'violet',
            label: 'เทียบคีย์ที่รู้จัก',
            labelTone: 'violet',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 0.9 },
          },
          {
            id: 'p-t',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'ส่งค่าคงที่เท่านั้น',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ORDER BY', value: 'ใส่ $1 ไม่ได้', tone: 'warn', icon: 'alert' },
          { label: 'ทางแก้', value: 'Allowlist Map', tone: 'hit', icon: 'shield' },
          { label: 'คีย์แปลก', value: 'fallback ค่าเดิม', tone: 'hit', icon: 'zap' },
          { label: 'ความปลอดภัย', value: 'แน่น 100%', tone: 'hit', icon: 'db' },
        ],
        codeSnippet: {
          language: 'ts',
          caption: 'Dynamic ORDER BY: ห้ามเอาอินพุตมาต่อตรงๆ ให้แมปผ่าน Allowlist Map เสมอ',
          code: `const SORT_MAP: Record<string, string> = {
  newest: 'created_at DESC',
  price_asc: 'price ASC',
};
const orderClause = SORT_MAP[req.query.sort] ?? 'created_at DESC';
await db.query(\`SELECT id, name FROM products ORDER BY \${orderClause}\`);`,
        },
      };
    }

    case 'nosql_operator': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'NoSQL Injection ส่ง JSON Object ที่มี $ne แทน String เพื่อข้ามการตรวจรหัสผ่าน',
        nodes: baseNodes({
          inColor: 'rose',
          inLabel: 'JSON Request Body',
          inSub: '{"pass":{"$ne":""}}',
          inBadge: 'Operator $ne!',
          inTone: 'fault',
          midColor: 'rose',
          midLabel: 'API ไม่ตรวจ Type',
          midSub: 'โยน req.body ตรงๆ',
          midBadge: 'รับ Object!',
          midTone: 'fault',
          midFault: true,
          dbColor: 'rose',
          dbLabel: 'MongoDB',
          dbSub: 'รหัส != "" → ผ่าน!',
          dbBadge: 'Bypass Admin!',
          dbTone: 'fault',
          dbFault: true,
        }),
        links: [
          {
            id: 'i-p',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ส่ง Object แทน Text',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
          {
            id: 'p-t',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ตีความ $ne!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ช่องโหว่', value: 'NoSQLi', tone: 'fault', icon: 'alert' },
          { label: 'OPERATOR', value: '$ne / $gt', tone: 'fault', icon: 'zap' },
          { label: 'SCHEMA', value: 'ไม่ได้ตรวจ', tone: 'fault', icon: 'shield' },
          { label: 'ผลลัพธ์', value: 'Bypass ล็อกอิน', tone: 'fault', icon: 'db' },
        ],
        noteCard: {
          id: 'nosql-risk',
          icon: 'bolt',
          title: 'ไม่ใช่ SQL ก็โดนได้',
          rows: [
            { label: 'คาดหวัง', value: 'password: string', accent: 'teal' },
            { label: 'ได้รับจริง', value: '{ "$ne": "" }', accent: 'rose' },
          ],
          footnote: 'MongoDB แปลคีย์ที่ขึ้นต้นด้วย $ เป็นเงื่อนไขเปรียบเทียบ',
        },
      };
    }

    case 'nosql_schema': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ตรวจชนิดข้อมูลด้วย Schema Validation บังคับเป็น String ก่อนเข้า NoSQL Query',
        nodes: baseNodes({
          inColor: 'amber',
          inLabel: 'JSON Request Body',
          inSub: '{"pass":{"$ne":""}}',
          inBadge: 'ส่ง Object มา',
          inTone: 'amber',
          midKind: 'shield',
          midColor: 'teal',
          midLabel: 'Strict Schema (Zod)',
          midSub: 'บังคับ z.string()',
          midBadge: 'ปฏิเสธ 400!',
          midTone: 'teal',
          midHighlight: true,
          dbColor: 'emerald',
          dbLabel: 'MongoDB',
          dbSub: 'ไม่ได้รับคำขอปลอม',
          dbBadge: 'ปลอดภัย',
          dbTone: 'teal',
          dbDimmed: true,
        }),
        links: [
          {
            id: 'i-p',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'p-t',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            label: 'กันก่อนเข้า DB',
            labelTone: 'teal',
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'SCHEMA', value: 'Zod string()', tone: 'hit', icon: 'shield' },
          { label: 'OBJECT $NE', value: 'ปัดตก 400', tone: 'hit', icon: 'zap' },
          { label: 'DB โดนกวน', value: 'ไม่โดน', tone: 'hit', icon: 'db' },
          { label: 'ความปลอดภัย', value: 'แน่น 100%', tone: 'hit', icon: 'clock' },
        ],
        codeSnippet: {
          language: 'ts',
          caption: 'บังคับชนิดข้อมูลที่ขอบ API ให้เป็น primitive string เสมอ',
          code: `import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
const { email, password } = loginSchema.parse(req.body);`,
        },
      };
    }

    case 'cmd_shell': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เลี่ยง exec ที่เปิด Shell เปลี่ยนไปใช้ execFile แบบส่งอาร์เรย์อาร์กิวเมนต์แทน',
        nodes: baseNodes({
          inSub: 'a.pdf; cat /etc/passwd',
          inBadge: 'มีอักขระ ;',
          inTone: 'amber',
          midKind: 'shield',
          midColor: 'teal',
          midLabel: 'execFile([], shell:false)',
          midSub: 'ไม่เปิด /bin/sh',
          midBadge: 'มองเป็นชื่อไฟล์ล้วน',
          midTone: 'teal',
          midHighlight: true,
          dbKind: 'disk',
          dbColor: 'emerald',
          dbLabel: 'OS / ระบบไฟล์',
          dbSub: 'ไม่รันคำสั่งหลัง ;',
          dbBadge: 'กัน RCE ขาด!',
          dbTone: 'teal',
        }),
        links: [
          {
            id: 'i-p',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            label: 'ส่งเป็น Array args',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'p-t',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'shell: false',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'SHELL', value: 'ปิด (false)', tone: 'hit', icon: 'shield' },
          { label: 'อักขระ ; | &&', value: 'ไม่ถูกตีความ', tone: 'hit', icon: 'cpu' },
          { label: 'ความเสี่ยง RCE', value: 'ถูกปิด', tone: 'hit', icon: 'zap' },
          { label: 'วิธีเรียก', value: 'execFile([])', tone: 'flow', icon: 'db' },
        ],
        codeSnippet: {
          language: 'ts',
          caption: 'ห้ามใช้ exec() ต่อสตริง — เปลี่ยนเป็น execFile ที่ปิด Shell และส่ง args เป็น Array',
          code: `import { execFile } from 'node:child_process';

// ❌ อันตราย: exec(\`pdftotext \${fileName}\`)
// ✅ ปลอดภัย: ไม่ผ่าน /bin/sh จึงไม่ตีความ ; | &&
execFile('pdftotext', [safeFilePath], { shell: false });`,
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุปแนวทางป้องกัน SQL, NoSQL และ Command Injection ด้วยการแยก Code ออกจาก Data',
        nodes: [
          {
            id: 'sql',
            x: 145,
            y: 255,
            kind: 'database',
            color: 'emerald',
            label: 'SQL',
            sublabel: '$1 + Allowlist',
            badge: 'ปลอดภัย',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'nosql',
            x: 370,
            y: 255,
            kind: 'shield',
            color: 'teal',
            label: 'NoSQL',
            sublabel: 'Zod Schema',
            badge: 'กัน $ne',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'os',
            x: 605,
            y: 255,
            kind: 'cpu',
            color: 'violet',
            label: 'OS Command',
            sublabel: 'execFile([])',
            badge: 'shell: false',
            badgeTone: 'violet',
            visible: true,
          },
        ],
        links: [
          {
            id: 's-n',
            from: { x: 205, y: 255 },
            to: { x: 310, y: 255 },
            visible: true,
            color: 'teal',
            dashed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'n-o',
            from: { x: 430, y: 255 },
            to: { x: 545, y: 255 },
            visible: true,
            color: 'violet',
            dashed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'SQLi', value: '$1 + Allowlist', tone: 'hit', icon: 'db' },
          { label: 'NoSQLi', value: 'Strict Schema', tone: 'hit', icon: 'shield' },
          { label: 'CMD INJ.', value: 'execFile([])', tone: 'hit', icon: 'cpu' },
          { label: 'กฎทอง', value: 'แยก Code/Data', tone: 'hit', icon: 'zap' },
        ],
      };
    }
  }
}
