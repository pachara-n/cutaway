import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';

export type InjectionMode = 'sqli_concat' | 'nosql_operator' | 'cmd_shell' | 'parameterized_safe';

export interface InjectionSimParams {
  mode: InjectionMode;
  sliderValue: number;
  toggleOn: boolean;
  stepIdx?: number;
}

export function simulateInjection({
  mode,
  toggleOn: isAttackPayload,
}: InjectionSimParams): StudioSimOutput {
  switch (mode) {
    case 'sqli_concat': {
      const compromised = isAttackPayload;
      return {
        scene: {
          viewBox: [38, 30, 730, 390],
          ariaLabel: 'แผนภาพ SQL Injection ที่เกิดจากการต่อสตริงจนข้อมูลผู้ใช้เปลี่ยนโครงสร้างคำสั่ง SQL',
          nodes: [
            {
              id: 'input',
              x: 135,
              y: 230,
              kind: 'laptop',
              color: compromised ? 'rose' : 'blue',
              label: 'ช่องกรอก Email',
              sublabel: compromised ? `' OR '1'='1' --` : 'mint@example.com',
              badge: compromised ? 'Payload โจมตี' : 'อินพุตปกติ',
              badgeTone: compromised ? 'fault' : 'teal',
              visible: true,
              fault: compromised,
            },
            {
              id: 'parser',
              x: 405,
              y: 230,
              kind: 'doc',
              color: compromised ? 'rose' : 'amber',
              label: 'ต่อสตริง SQL (Concat)',
              sublabel: compromised ? "WHERE email='' OR '1'='1'" : 'สร้างคำสั่งแบบต่อข้อความ',
              badge: compromised ? 'โครงสร้าง SQL เปลี่ยน!' : 'ยังไม่ปลอดภัย',
              badgeTone: compromised ? 'fault' : 'amber',
              metaSlots: compromised ? ['OR 1=1', '-- ตัดทิ้ง'] : ['CONCAT', 'RISK'],
              visible: true,
              fault: compromised,
            },
            {
              id: 'db',
              x: 665,
              y: 230,
              kind: 'database',
              color: compromised ? 'rose' : 'emerald',
              label: 'SQL Database',
              sublabel: compromised ? 'คืนแถว Admin ทันที!' : 'คืนเฉพาะผู้ใช้ mint',
              badge: compromised ? 'ล็อกอินทะลุ!' : 'ปกติชั่วคราว',
              badgeTone: compromised ? 'fault' : 'teal',
              visible: true,
              fault: compromised,
            },
          ],
          links: [
            {
              id: 'i-to-p',
              from: { x: 196, y: 230 },
              to: { x: 342, y: 230 },
              visible: true,
              color: compromised ? 'rose' : 'blue',
              label: 'ยัดตรงเข้าสตริง',
              labelTone: compromised ? 'fault' : 'amber',
              fault: compromised,
              packet: { mode: 'forward', outboundColor: compromised ? '#fb7185' : '#38bdf8' },
            },
            {
              id: 'p-to-d',
              from: { x: 468, y: 230 },
              to: { x: 602, y: 230 },
              visible: true,
              color: compromised ? 'rose' : 'amber',
              label: compromised ? 'ตีความเป็นเงื่อนไขจริงเสมอ' : 'รัน Query',
              labelTone: compromised ? 'fault' : 'amber',
              fault: compromised,
              packet: { mode: 'bounce', outboundColor: compromised ? '#fb7185' : '#fbbf24', returnColor: compromised ? '#fb7185' : '#2dd4bf' },
            },
          ],
          annotations: [
            {
              id: 'sqli-note',
              x: 405,
              y: 92,
              text: compromised
                ? 'แก่นปัญหา: ข้อมูล (Data) ปนเข้าช่องคำสั่ง (Code) จน Parser อ่านเครื่องหมาย quote เป็นไวยากรณ์ SQL!'
                : 'อินพุตปกติทำงานดูเหมือนไร้ปัญหา — ลองสลับสวิตช์เป็น "Payload โจมตี" เพื่อดูตอนช่องโหว่ทำงาน!',
              tone: compromised ? 'fault' : 'amber',
              visible: true,
            },
          ],
        },
        hud: [
          { label: 'ช่องโหว่', value: 'SQLi', tone: 'fault' },
          { label: 'แยก Data', value: 'ไม่แยก!', tone: 'fault' },
          { label: 'ผลลัพธ์', value: compromised ? 'ล็อกอินทะลุ!' : 'รอวันโดน', tone: compromised ? 'fault' : 'warn' },
          { label: 'วิธีกันขาด', value: 'Param Query', tone: 'hit' },
        ],
        captionTh: compromised
          ? 'SQL Injection: เพราะเอาค่าผู้ใช้มาต่อสตริงตรงๆ เครื่องหมาย \' จึงปิดสตริงเดิมแล้วเติม OR \'1\'=\'1\' -- เปลี่ยนโครงสร้างคำสั่ง SQL ทั้งก้อน!'
          : 'โค้ดต่อสตริงดูทำงานปกติกับอินพุตทั่วไป แต่ทันทีที่เจอเครื่องหมาย \' โครงสร้างคำสั่งจะถูกแทรกแซงทันที',
        codeSnippet: {
          language: 'sql',
          caption: '❌ อันตราย: ต่อสตริง SQL ตรงๆ ทำให้อินพุตกลายเป็นเงื่อนไข OR 1=1',
          code: `-- โค้ด: "SELECT * FROM users WHERE email = '" + email + "' AND pass = '" + pass + "'"
-- เมื่อ email = "' OR '1'='1' --" จะได้คำสั่งจริงคือ:
SELECT * FROM users WHERE email = '' OR '1'='1' --' AND pass = '...'`,
        },
      };
    }

    case 'nosql_operator': {
      const compromised = isAttackPayload;
      return {
        scene: {
          viewBox: [38, 30, 730, 390],
          ariaLabel: 'แผนภาพ NoSQL Injection ที่ส่งอ็อบเจกต์ $ne ผ่าน JSON เพื่อข้ามการตรวจรหัสผ่าน',
          nodes: [
            {
              id: 'input',
              x: 135,
              y: 230,
              kind: 'laptop',
              color: compromised ? 'rose' : 'blue',
              label: 'JSON Request Body',
              sublabel: compromised ? '{"pass":{"$ne":""}}' : '{"pass":"s3cret"}',
              badge: compromised ? 'Operator $ne!' : 'String ปกติ',
              badgeTone: compromised ? 'fault' : 'teal',
              visible: true,
              fault: compromised,
            },
            {
              id: 'api',
              x: 405,
              y: 230,
              kind: 'server',
              color: compromised ? 'rose' : 'amber',
              label: 'API ไม่ตรวจ Schema',
              sublabel: 'โยน req.body เข้า findOne',
              badge: compromised ? 'รับ Object แทน String!' : 'ไม่ตรวจ Type',
              badgeTone: compromised ? 'fault' : 'amber',
              visible: true,
              fault: compromised,
            },
            {
              id: 'mongo',
              x: 665,
              y: 230,
              kind: 'database',
              color: compromised ? 'rose' : 'emerald',
              label: 'MongoDB / NoSQL',
              sublabel: compromised ? 'รหัส != "" → ตรงกับ Admin!' : 'ตรวจรหัสตรงกัน',
              badge: compromised ? 'Bypass สำเร็จ!' : 'ปกติชั่วคราว',
              badgeTone: compromised ? 'fault' : 'teal',
              visible: true,
              fault: compromised,
            },
          ],
          links: [
            {
              id: 'i-to-a',
              from: { x: 196, y: 230 },
              to: { x: 342, y: 230 },
              visible: true,
              color: compromised ? 'rose' : 'blue',
              label: 'ส่ง JSON Object',
              labelTone: compromised ? 'fault' : 'amber',
              fault: compromised,
              packet: { mode: 'forward', outboundColor: compromised ? '#fb7185' : '#38bdf8' },
            },
            {
              id: 'a-to-m',
              from: { x: 468, y: 230 },
              to: { x: 602, y: 230 },
              visible: true,
              color: compromised ? 'rose' : 'amber',
              label: compromised ? 'ตีความ $ne เป็นคำสั่ง' : 'findOne()',
              labelTone: compromised ? 'fault' : 'amber',
              fault: compromised,
              packet: { mode: 'bounce', outboundColor: compromised ? '#fb7185' : '#fbbf24', returnColor: compromised ? '#fb7185' : '#2dd4bf' },
            },
          ],
          annotations: [
            {
              id: 'nosql-note',
              x: 405,
              y: 92,
              text: compromised
                ? 'ใช้ NoSQL ก็โดน Injection ได้! แค่ส่ง JSON Object ที่มีคีย์ $ne / $gt แทน String'
                : 'ถ้าไม่ validate ชนิดข้อมูล (ต้องเป็น string เท่านั้น) ผู้โจมตีส่ง JSON Object แฝง Operator ได้',
              tone: compromised ? 'fault' : 'amber',
              visible: true,
            },
          ],
        },
        hud: [
          { label: 'ช่องโหว่', value: 'NoSQLi', tone: 'fault' },
          { label: 'ตรวจ Schema', value: 'ไม่ตรวจ!', tone: 'fault' },
          { label: 'ผลลัพธ์', value: compromised ? 'Bypass ล็อกอิน!' : 'รอวันโดน', tone: compromised ? 'fault' : 'warn' },
          { label: 'วิธีกันขาด', value: 'Zod/Schema', tone: 'hit' },
        ],
        captionTh: compromised
          ? 'NoSQL Injection: ส่ง {"password": {"$ne": ""}} (ไม่เท่ากับค่าว่าง) เข้า findOne() โดยไม่เช็ก Type ทำให้ข้ามการตรวจรหัสผ่านได้ทันที!'
          : 'หลายคนเข้าใจผิดว่าไม่ใช้ SQL จะไม่โดน Injection แต่ถ้าโยน req.body เข้า Query โดยไม่ Validate ชนิดข้อมูลก็โดน Operator Injection ได้!',
        codeSnippet: {
          language: 'ts',
          caption: '❌ อันตราย: รับ req.body เข้า MongoDB โดยไม่บังคับว่า email/password ต้องเป็น string',
          code: `// ❌ ถ้า req.body.password เป็น { "$ne": "" } จะ match ทันที!
const user = await db.users.findOne({
  email: req.body.email,
  password: req.body.password,
});`,
        },
      };
    }

    case 'cmd_shell': {
      const compromised = isAttackPayload;
      return {
        scene: {
          viewBox: [38, 30, 730, 390],
          ariaLabel: 'แผนภาพ Command Injection ที่ส่งชื่อไฟล์เข้า Shell exec จนรันคำสั่ง OS แปลกปลอม',
          nodes: [
            {
              id: 'input',
              x: 135,
              y: 230,
              kind: 'laptop',
              color: compromised ? 'rose' : 'blue',
              label: 'ชื่อไฟล์จากผู้ใช้',
              sublabel: compromised ? 'a.pdf; cat /etc/passwd' : 'invoice-01.pdf',
              badge: compromised ? 'แทรก ; คำสั่งลับ' : 'ชื่อไฟล์ปกติ',
              badgeTone: compromised ? 'fault' : 'teal',
              visible: true,
              fault: compromised,
            },
            {
              id: 'shell',
              x: 405,
              y: 230,
              kind: 'cpu',
              color: compromised ? 'rose' : 'amber',
              label: 'OS Shell (/bin/sh)',
              sublabel: compromised ? 'รัน 2 คำสั่งต่อเนื่อง!' : 'เรียก exec() ผ่าน Shell',
              badge: compromised ? 'RCE ยึดเครื่อง!' : 'ผ่าน Shell เสี่ยง',
              badgeTone: compromised ? 'fault' : 'amber',
              metaSlots: compromised ? ['EXEC', '; CAT'] : ['SH -C', 'RISK'],
              visible: true,
              fault: compromised,
            },
            {
              id: 'disk',
              x: 665,
              y: 230,
              kind: 'disk',
              color: compromised ? 'rose' : 'emerald',
              label: 'ระบบไฟล์เซิร์ฟเวอร์',
              sublabel: compromised ? 'อ่านความลับ/ลบไฟล์ได้หมด!' : 'แปลงไฟล์ปกติ',
              badge: compromised ? 'ข้อมูลลับรั่ว!' : 'ปกติชั่วคราว',
              badgeTone: compromised ? 'fault' : 'teal',
              visible: true,
              fault: compromised,
            },
          ],
          links: [
            {
              id: 'i-to-s',
              from: { x: 196, y: 230 },
              to: { x: 342, y: 230 },
              visible: true,
              color: compromised ? 'rose' : 'blue',
              label: 'ต่อสตริงเข้า exec()',
              labelTone: compromised ? 'fault' : 'amber',
              fault: compromised,
              packet: { mode: 'forward', outboundColor: compromised ? '#fb7185' : '#38bdf8' },
            },
            {
              id: 's-to-d',
              from: { x: 468, y: 230 },
              to: { x: 602, y: 230 },
              visible: true,
              color: compromised ? 'rose' : 'amber',
              label: compromised ? 'รันคำสั่ง OS เพิ่ม' : 'อ่านไฟล์',
              labelTone: compromised ? 'fault' : 'amber',
              fault: compromised,
              packet: { mode: 'bounce', outboundColor: compromised ? '#fb7185' : '#fbbf24', returnColor: compromised ? '#fb7185' : '#2dd4bf' },
            },
          ],
          annotations: [
            {
              id: 'cmd-note',
              x: 405,
              y: 92,
              text: compromised
                ? 'Command Injection: เครื่องหมาย ; | && ` $(...) สั่งให้ Shell รันคำสั่งที่สองบนเครื่องเซิร์ฟเวอร์ทันที!'
                : 'เลี่ยง exec() ที่เปิด Shell เสมอ ใช้ execFile/spawn แบบส่งอาร์เรย์อาร์กิวเมนต์ + Allowlist แทน',
              tone: compromised ? 'fault' : 'amber',
              visible: true,
            },
          ],
        },
        hud: [
          { label: 'ช่องโหว่', value: 'Cmd Inj.', tone: 'fault' },
          { label: 'เปิด Shell', value: 'exec (อันตราย)', tone: 'fault' },
          { label: 'ผลลัพธ์', value: compromised ? 'ยึดเครื่อง (RCE)' : 'รอวันโดน', tone: compromised ? 'fault' : 'warn' },
          { label: 'วิธีกันขาด', value: 'execFile+List', tone: 'hit' },
        ],
        captionTh: compromised
          ? 'Command Injection: โยนชื่อไฟล์เข้า exec("convert " + name) เมื่อผู้ใช้ส่ง a.pdf; cat /etc/passwd ตัว Shell จะรันคำสั่งลับต่อทันที!'
          : 'แม้จะไม่ใช้ฐานข้อมูล การต่อสตริงเข้า Shell Command ก็ทำให้ข้อมูลกลายเป็นคำสั่ง OS ได้เหมือนกัน',
        codeSnippet: {
          language: 'ts',
          caption: '❌ อันตราย: exec() ส่งสตริงให้ /bin/sh ตีความเครื่องหมาย ; | &&',
          code: `import { exec } from 'node:child_process';
// ❌ ถ้า fileName = "a.pdf; rm -rf /tmp/data" Shell จะรันคำสั่งหลัง ; ทันที!
exec(\`pdftotext uploads/\${fileName}\`);`,
        },
      };
    }

    case 'parameterized_safe': {
      return {
        scene: {
          viewBox: [38, 30, 730, 390],
          ariaLabel: 'แผนภาพการป้องกัน Injection ด้วย Parameterized Query, Schema Validation และ execFile แบบไม่เปิด Shell',
          nodes: [
            {
              id: 'input',
              x: 135,
              y: 230,
              kind: 'laptop',
              color: isAttackPayload ? 'amber' : 'blue',
              label: 'อินพุตจากผู้ใช้',
              sublabel: isAttackPayload ? `' OR '1'='1' --` : 'mint@example.com',
              badge: isAttackPayload ? 'Payload ถูกตีเป็นตัวอักษร' : 'อินพุตปกติ',
              badgeTone: 'teal',
              visible: true,
            },
            {
              id: 'guard',
              x: 405,
              y: 230,
              kind: 'shield',
              color: 'teal',
              label: 'Param + Schema + Allowlist',
              sublabel: 'แยกโครงสร้างคำสั่งกับข้อมูลขาด',
              badge: 'แยก Code / Data',
              badgeTone: 'teal',
              visible: true,
              highlight: true,
            },
            {
              id: 'db',
              x: 665,
              y: 230,
              kind: 'database',
              color: 'emerald',
              label: 'DB / OS ปลอดภัย',
              sublabel: isAttackPayload ? 'หาอีเมลตัวอักษรนี้ไม่เจอ (0 แถว)' : 'ทำงานตามแผนที่คอมไพล์ไว้',
              badge: 'กัน Injection 100%',
              badgeTone: 'teal',
              visible: true,
            },
          ],
          links: [
            {
              id: 'i-to-g',
              from: { x: 196, y: 230 },
              to: { x: 342, y: 230 },
              visible: true,
              color: 'teal',
              label: 'ตรวจ Type/Allowlist',
              labelTone: 'teal',
              packet: { mode: 'forward', outboundColor: '#2dd4bf' },
            },
            {
              id: 'g-to-d',
              from: { x: 468, y: 230 },
              to: { x: 602, y: 230 },
              visible: true,
              color: 'emerald',
              label: 'ส่ง $1 แยกจากแผน SQL',
              labelTone: 'teal',
              packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399' },
            },
          ],
          annotations: [
            {
              id: 'safe-note',
              x: 405,
              y: 92,
              text: 'หลักเดียวใช้ได้ทั้ง 3 โลก: ห้ามเอา Data ไปปนโครงสร้าง Code — ใช้ $1, Schema และ execFile([args])',
              tone: 'teal',
              visible: true,
            },
          ],
        },
        hud: [
          { label: 'แยก Data', value: 'แยกขาด 100%', tone: 'hit' },
          { label: 'SQL/NoSQL', value: 'Param+Schema', tone: 'hit' },
          { label: 'OS Command', value: 'execFile([])', tone: 'hit' },
          { label: 'ผลโจมตี', value: 'กันได้หมด!', tone: 'hit' },
        ],
        captionTh:
          'ทางแก้ที่แท้จริง: Parameterized Query คอมไพล์โครงสร้าง SQL ล่วงหน้าแล้วค่อยผูกค่า $1 เป็นข้อมูลล้วน ส่วนชื่อคอลัมน์ ORDER BY ใช้ Allowlist และงาน Shell ใช้ execFile แบบไม่เปิด Shell!',
        codeSnippet: {
          language: 'ts',
          caption: '✅ ปลอดภัยครบ 3 แบบ: Parameterized SQL + Strict Schema + execFile (shell: false)',
          code: `// 1) SQL: แยกแผนคำสั่งกับพารามิเตอร์ $1
await db.query('SELECT id FROM users WHERE email = $1', [email]);
// 2) NoSQL: บังคับชนิด string ด้วย Schema (เช่น Zod) ก่อนเข้า Query
const cleanEmail = z.string().email().parse(req.body.email);
// 3) OS Command: ส่งอาร์เรย์ args โดยไม่ผ่าน Shell + ตรวจ Allowlist
execFile('pdftotext', [safeFilePath], { shell: false });`,
        },
      };
    }
  }
}
