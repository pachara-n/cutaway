import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function baseNodes(opts: {
  inputSub?: string;
  inputBadge?: string;
  inputTone?: DioramaNodeSpec['badgeTone'];
  inputColor?: DioramaNodeSpec['color'];
  midKind?: DioramaNodeSpec['kind'];
  midColor?: DioramaNodeSpec['color'];
  midLabel?: string;
  midSub?: string;
  midBadge?: string;
  midTone?: DioramaNodeSpec['badgeTone'];
  midFault?: boolean;
  midHighlight?: boolean;
  midSlots?: string[];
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
      color: opts.inputColor ?? 'blue',
      label: 'รหัสผ่านผู้ใช้',
      sublabel: opts.inputSub ?? 'password123',
      badge: opts.inputBadge,
      badgeTone: opts.inputTone,
      visible: true,
    },
    {
      id: 'transform',
      x: 370,
      y: 255,
      kind: opts.midKind ?? 'doc',
      color: opts.midColor ?? 'amber',
      label: opts.midLabel ?? 'ตัวแปลงข้อมูล',
      sublabel: opts.midSub,
      badge: opts.midBadge,
      badgeTone: opts.midTone,
      fault: opts.midFault,
      highlight: opts.midHighlight,
      metaSlots: opts.midSlots,
      visible: true,
    },
    {
      id: 'db',
      x: 625,
      y: 255,
      kind: 'database',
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

export function renderCryptoStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'plain_pw': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เก็บรหัสผ่านเป็นข้อความธรรมดาใน Database พอหลุดก็โดนเปิดอ่านทันที',
        nodes: baseNodes({
          midColor: 'rose',
          midLabel: 'ไม่แปลงเลย',
          midSub: 'Plaintext',
          midBadge: 'เก็บตรงๆ!',
          midTone: 'fault',
          midFault: true,
          dbColor: 'rose',
          dbSub: 'password123',
          dbBadge: 'หลุด = จบ!',
          dbTone: 'fault',
          dbFault: true,
        }),
        links: [
          {
            id: 'i-t',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
          },
          {
            id: 't-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'เก็บตัวอักษรดิบ',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ย้อนกลับได้', value: 'อ่านได้ทันที', tone: 'fault', icon: 'alert' },
          { label: 'SECRET KEY', value: 'ไม่มี', tone: 'fault', icon: 'zap' },
          { label: 'เวลาแกะ', value: '0 วิ', tone: 'fault', icon: 'clock' },
          { label: 'เก็บรหัสผ่าน', value: 'ห้ามเด็ดขาด', tone: 'fault', icon: 'shield' },
        ],
        noteCard: {
          id: 'plain-risk',
          icon: 'flag',
          title: 'ถ้า DB หลุด',
          rows: [
            { label: 'แฮกเกอร์เปิดดู', value: 'เห็นรหัสจริง', accent: 'rose' },
            { label: 'เอาไปลองเว็บอื่น', value: 'Credential Stuffing', accent: 'rose' },
          ],
          footnote: 'คนส่วนใหญ่มักใช้รหัสเดียวกันหลายเว็บ',
        },
      };
    }

    case 'base64_encode': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Base64 แค่เปลี่ยนหน้าตาข้อมูลเพื่อส่งข้อความให้ไม่เพี้ยน ไม่มีกุญแจลับ',
        nodes: baseNodes({
          midColor: 'amber',
          midLabel: 'Base64 Encode',
          midSub: 'เปลี่ยนรูปแบบ',
          midBadge: 'ไม่มี Key!',
          midTone: 'amber',
          midSlots: ['TEXT', 'BASE64'],
          dbColor: 'amber',
          dbSub: 'cGFzc3dvcmQxMjM=',
          dbBadge: 'ดูเหมือนลับแต่ไม่ใช่',
          dbTone: 'amber',
        }),
        links: [
          {
            id: 'i-t',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            label: 'btoa()',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fbbf24', speed: 1.0 },
          },
          {
            id: 't-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'amber',
            label: '2 ทาง (ไร้กุญแจ)',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#f59e0b', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ย้อนกลับได้', value: '2 ทาง', tone: 'warn', icon: 'zap' },
          { label: 'SECRET KEY', value: 'ไม่มี', tone: 'fault', icon: 'alert' },
          { label: 'เวลาแกะ', value: '0 วิ', tone: 'fault', icon: 'clock' },
          { label: 'เป้าหมาย', value: 'ขนส่งข้อมูล', tone: 'flow', icon: 'db' },
        ],
        noteCard: {
          id: 'base64-use',
          icon: 'pulse',
          title: 'Encoding ใช้ทำอะไร',
          rows: [
            { label: 'Base64 / URL Encode', value: 'ส่งไฟล์ไม่เพี้ยน', accent: 'amber' },
            { label: 'ความปลอดภัย', value: '0% (ไม่ลับ)', accent: 'rose' },
          ],
          footnote: 'เช่น แนบรูปใน Data URL หรือส่วน Header ของ JWT',
        },
      };
    }

    case 'not_secret': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ใครก็กด atob() ถอด Base64 กลับเป็น password123 ได้ใน 0 วินาที',
        nodes: baseNodes({
          inputSub: 'cGFzc3dvcmQxMjM=',
          inputBadge: 'ก๊อปมาจาก DB',
          inputTone: 'amber',
          midColor: 'rose',
          midLabel: 'atob() / Decoder',
          midSub: 'ถอดกลับฟรี',
          midBadge: '0 วินาที!',
          midTone: 'fault',
          midFault: true,
          dbColor: 'rose',
          dbLabel: 'ข้อความจริง',
          dbSub: 'password123',
          dbBadge: 'หลุดหมด!',
          dbTone: 'fault',
          dbFault: true,
        }),
        links: [
          {
            id: 'i-t',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
          {
            id: 't-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ถอดกลับได้ทันที!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ย้อนกลับได้', value: 'ง่ายมาก', tone: 'fault', icon: 'alert' },
          { label: 'SECRET KEY', value: 'ไม่ต้องใช้', tone: 'fault', icon: 'zap' },
          { label: 'เวลาแกะ', value: '0 วิ', tone: 'fault', icon: 'clock' },
          { label: 'เก็บรหัสผ่าน', value: 'ไม่ผ่าน!', tone: 'fault', icon: 'shield' },
        ],
        codeSnippet: {
          language: 'ts',
          caption: 'Base64 ไม่ใช่การเข้ารหัส — ใครก็ถอดกลับได้ในบรรทัดเดียว',
          code: `const encoded = btoa('password123'); // 'cGFzc3dvcmQxMjM='
const leaked  = atob(encoded);       // 'password123' (0 วินาที!)`,
        },
      };
    }

    case 'aes_encrypt': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Encryption ใช้ Secret Key ล็อกข้อมูลที่ต้องเปิดกลับมาอ่านได้ เช่น เลขบัตรประชาชน',
        nodes: [
          ...baseNodes({
            inputSub: 'เลขบัตรประชาชน',
            midKind: 'key',
            midColor: 'blue',
            midLabel: 'AES-256 Lock',
            midSub: '2 ทาง (ต้องมี Key)',
            midBadge: 'Encryption',
            midTone: 'teal',
            midHighlight: true,
            dbColor: 'blue',
            dbSub: 'aes256:9f82a1...',
            dbBadge: 'ถอดกลับได้ด้วย Key',
            dbTone: 'teal',
          }),
          {
            id: 'kms',
            x: 370,
            y: 68,
            kind: 'shield',
            color: 'violet',
            label: 'Secret Key (KMS)',
            sublabel: 'เก็บแยกจาก DB',
            badge: 'ห้ามทำหาย/รั่ว',
            badgeTone: 'violet',
            visible: true,
          },
        ],
        links: [
          {
            id: 'i-t',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'blue',
            label: 'Encrypt',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 't-k',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'violet',
            label: 'ใช้กุญแจลับ',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#38bdf8', speed: 0.8 },
          },
          {
            id: 't-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'teal',
            label: 'Decrypt กลับได้',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#38bdf8', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ย้อนกลับได้', value: '2 ทาง (Key)', tone: 'flow', icon: 'zap' },
          { label: 'SECRET KEY', value: 'จำเป็น (KMS)', tone: 'hit', icon: 'shield' },
          { label: 'เหมาะกับ', value: 'PII / HTTPS', tone: 'hit', icon: 'db' },
          { label: 'เก็บรหัสผ่าน', value: 'ไม่แนะนำ', tone: 'warn', icon: 'alert' },
        ],
        noteCard: {
          id: 'enc-note',
          icon: 'shield',
          title: 'ทำไมไม่ใช้กับรหัสผ่าน',
          rows: [
            { label: 'ถ้า Key รั่ว', value: 'ถอดออกได้ทุกคน', accent: 'rose' },
            { label: 'ใช้กับอะไรดี', value: 'เลขบัตร, API Token', accent: 'teal' },
          ],
          footnote: 'รหัสผ่านเราแค่ต้อง "เทียบว่าตรง" ไม่ต้องเปิดอ่านกลับ',
        },
      };
    }

    case 'hash_oneway': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Hashing บดข้อมูลเป็นลายนิ้วมือทางเดียว ย้อนกลับเป็นข้อความเดิมไม่ได้',
        nodes: baseNodes({
          midKind: 'cpu',
          midColor: 'teal',
          midLabel: 'Hash Function',
          midSub: 'ทางเดียวเท่านั้น',
          midBadge: 'One-Way',
          midTone: 'teal',
          midHighlight: true,
          dbColor: 'emerald',
          dbSub: 'ef92b778bafe...',
          dbBadge: 'ลายนิ้วมือคงที่',
          dbTone: 'teal',
        }),
        links: [
          {
            id: 'i-t',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            label: 'ใส่รหัสผ่าน',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 't-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'ย้อนกลับไม่ได้!',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ย้อนกลับได้', value: 'ทางเดียว', tone: 'hit', icon: 'shield' },
          { label: 'SECRET KEY', value: 'ไม่ต้องใช้', tone: 'flow', icon: 'zap' },
          { label: 'วิธีตรวจ', value: 'Hash เทียบกัน', tone: 'hit', icon: 'db' },
          { label: 'ตัวอย่าง', value: 'SHA / Argon2', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'oneway-note',
          icon: 'bolt',
          title: 'ล็อกอินตรวจยังไง',
          rows: [
            { label: 'ตอนสมัคร', value: 'Hash → เก็บลง DB', accent: 'teal' },
            { label: 'ตอนล็อกอิน', value: 'Hash ใหม่มาเทียบ', accent: 'teal' },
          ],
          footnote: 'แม้แต่เจ้าของเว็บก็ไม่ควรรู้รหัสจริงของผู้ใช้',
        },
      };
    }

    case 'sha256_fast': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'SHA-256 คำนวณเร็วมาก ทำให้ GPU แฮกเกอร์เดารหัสผ่านได้หลายพันล้านครั้งต่อวินาที',
        nodes: baseNodes({
          inputSub: 'GPU เดาคำศัพท์',
          inputBadge: '10,000,000,000/วิ',
          inputTone: 'fault',
          inputColor: 'rose',
          midKind: 'cpu',
          midColor: 'rose',
          midLabel: 'SHA-256 เปล่า',
          midSub: 'เร็วเกินไป!',
          midBadge: 'Fast Hash',
          midTone: 'fault',
          midFault: true,
          dbColor: 'rose',
          dbSub: 'แตกใน ~2 นาที!',
          dbBadge: 'Brute-Force ผ่าน',
          dbTone: 'fault',
          dbFault: true,
        }),
        links: [
          {
            id: 'i-t',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ยิงเดารัวๆ',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 2.0 },
          },
          {
            id: 't-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'เทียบเจอไวมาก!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 2.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ความเร็ว GPU', value: '~10B/วินาที', tone: 'fault', icon: 'zap' },
          { label: 'เวลาแกะ', value: '~2 นาที!', tone: 'fault', icon: 'clock' },
          { label: 'ย้อนกลับได้', value: 'ทางเดียว', tone: 'hit', icon: 'shield' },
          { label: 'เก็บรหัสผ่าน', value: 'เสี่ยงมาก!', tone: 'fault', icon: 'alert' },
        ],
        noteCard: {
          id: 'sha-fast-card',
          icon: 'bolt',
          title: 'SHA-256 ออกแบบเพื่อ',
          rows: [
            { label: 'ตรวจไฟล์ / Checksum', value: 'ยิ่งเร็วยิ่งดี', accent: 'teal' },
            { label: 'เก็บรหัสผ่าน', value: 'เร็ว = อันตราย', accent: 'rose' },
          ],
          footnote: 'รหัสผ่านที่ดีต้องใช้ Hash ที่ "ตั้งใจทำให้ช้า"',
        },
      };
    }

    case 'same_hash': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ไม่ใส่ Salt ทำให้คน 2 คนที่ใช้รหัสเหมือนกันได้ค่า Hash ซ้ำกันเป๊ะ',
        nodes: baseNodes({
          inputSub: 'A และ B: pass123',
          inputBadge: 'รหัสเหมือนกัน',
          inputTone: 'amber',
          midKind: 'cpu',
          midColor: 'rose',
          midLabel: 'SHA-256 (ไร้ Salt)',
          midSub: 'ไม่มีค่าสุ่ม',
          midBadge: 'ได้ค่าซ้ำเป๊ะ!',
          midTone: 'fault',
          midFault: true,
          dbColor: 'rose',
          dbSub: 'ef92b7 = ef92b7',
          dbBadge: 'โดน Rainbow Table',
          dbTone: 'fault',
          dbFault: true,
        }),
        links: [
          {
            id: 'i-t',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.2 },
          },
          {
            id: 't-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'Hash เดียวกันหมด!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'UNIQUE SALT', value: 'ไม่มี!', tone: 'fault', icon: 'alert' },
          { label: 'HASH ซ้ำกัน', value: '100% ตรงกัน', tone: 'fault', icon: 'db' },
          { label: 'RAINBOW TABLE', value: 'ค้นเจอทันที', tone: 'fault', icon: 'zap' },
          { label: 'เก็บรหัสผ่าน', value: 'ไม่ผ่าน!', tone: 'fault', icon: 'shield' },
        ],
        noteCard: {
          id: 'rainbow-card',
          icon: 'flag',
          title: 'อันตรายเมื่อไม่ใส่ Salt',
          rows: [
            { label: 'A: password123', value: 'ef92b7...', accent: 'rose' },
            { label: 'B: password123', value: 'ef92b7...', accent: 'rose' },
          ],
          footnote: 'แก้รหัส 1 คนได้ ก็รู้รหัสทุกคนที่ตั้งเหมือนกัน',
        },
      };
    }

    case 'add_salt': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เติม Unique Random Salt แยกแต่ละคน ทำให้รหัสเหมือนกันได้ Hash ต่างกัน',
        nodes: [
          ...baseNodes({
            inputSub: 'A และ B: pass123',
            inputBadge: 'รหัสเหมือนกัน',
            inputTone: 'amber',
            midKind: 'cpu',
            midColor: 'teal',
            midLabel: 'Password + Salt',
            midSub: 'เติมค่าสุ่มเฉพาะคน',
            midBadge: 'Unique Salt',
            midTone: 'teal',
            midHighlight: true,
            dbColor: 'emerald',
            dbSub: 'A: $x9K · B: $m2P',
            dbBadge: 'Hash ต่างกันหมด!',
            dbTone: 'teal',
          }),
          {
            id: 'salt',
            x: 370,
            y: 68,
            kind: 'key',
            color: 'amber',
            label: 'Unique Salt',
            sublabel: 'สุ่มแยกทุกบัญชี',
            badge: 'เก็บคู่ Hash ได้เลย',
            badgeTone: 'amber',
            visible: true,
          },
        ],
        links: [
          {
            id: 'i-t',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 't-s',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'amber',
            label: 'เติมเกลือสุ่ม',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 0.9 },
          },
          {
            id: 't-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'ผลลัพธ์ไม่ซ้ำ',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'UNIQUE SALT', value: 'สุ่มแยกทุกคน', tone: 'hit', icon: 'shield' },
          { label: 'HASH ซ้ำกัน', value: 'ไม่ซ้ำ!', tone: 'hit', icon: 'db' },
          { label: 'RAINBOW TABLE', value: 'ใช้ไม่ได้แล้ว', tone: 'hit', icon: 'zap' },
          { label: 'ขั้นตอนถัดไป', value: 'ต้องหน่วงช้า', tone: 'warn', icon: 'clock' },
        ],
        noteCard: {
          id: 'salt-card',
          icon: 'pulse',
          title: 'Salt ไม่ใช่ความลับ',
          rows: [
            { label: 'A: pass123 + x9K', value: '→ hash_A', accent: 'teal' },
            { label: 'B: pass123 + m2P', value: '→ hash_B', accent: 'teal' },
          ],
          footnote: 'เก็บ Salt คู่กับ Hash ใน DB ได้เลย เพื่อไว้ใช้ตอนล็อกอิน',
        },
      };
    }

    case 'argon2_slow': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Argon2id และ bcrypt ใส่ Salt อัตโนมัติพร้อมหน่วงเวลาและกิน RAM ต้าน GPU',
        nodes: [
          ...baseNodes({
            inputSub: 'password123',
            inputBadge: 'ล็อกอิน ~0.2 วิ',
            inputTone: 'teal',
            midKind: 'shield',
            midColor: 'teal',
            midLabel: 'Argon2id / bcrypt',
            midSub: 'Salt + Work Factor',
            midBadge: 'Memory-Hard',
            midTone: 'teal',
            midHighlight: true,
            dbColor: 'emerald',
            dbSub: '$argon2id$salt=x9K...',
            dbBadge: 'ทน GPU หลายร้อยปี',
            dbTone: 'teal',
          }),
          {
            id: 'work',
            x: 370,
            y: 68,
            kind: 'cpu',
            color: 'emerald',
            label: 'Work Factor + RAM',
            sublabel: 'ตั้งใจหน่วง ~200 ms',
            badge: 'GPU เดาไม่คุ้ม!',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'i-t',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 't-w',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'emerald',
            label: 'กินเวลา+RAM',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.7 },
          },
          {
            id: 't-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'ปลอดภัยระดับทองคำ',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.8 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ย้อนกลับได้', value: 'ทางเดียว', tone: 'hit', icon: 'shield' },
          { label: 'UNIQUE SALT', value: 'อัตโนมัติ', tone: 'hit', icon: 'zap' },
          { label: 'เวลาแกะ GPU', value: 'หลายร้อยปี', tone: 'hit', icon: 'clock' },
          { label: 'เก็บรหัสผ่าน', value: 'มาตรฐาน!', tone: 'hit', icon: 'db' },
        ],
        codeSnippet: {
          language: 'ts',
          caption: 'ใช้ Argon2id (หรือ bcrypt) ที่สร้าง Unique Salt และคุม Work Factor ให้อัตโนมัติ',
          code: `import argon2 from 'argon2';

// ตอนสมัครสมาชิก: สร้าง Salt อัตโนมัติ + กิน RAM ต้าน GPU
const hash = await argon2.hash(password, { type: argon2.argon2id });
// ตอนล็อกอิน: เทียบกับ Hash เดิม
const ok = await argon2.verify(hash, inputPassword);`,
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุปความต่างระหว่าง Encoding, Encryption และ Hashing ในหน้าเดียว',
        nodes: [
          {
            id: 'enc',
            x: 145,
            y: 255,
            kind: 'doc',
            color: 'amber',
            label: 'Encoding',
            sublabel: 'Base64 / URL',
            badge: '2 ทาง · ไม่ลับ',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'crypt',
            x: 370,
            y: 255,
            kind: 'key',
            color: 'blue',
            label: 'Encryption',
            sublabel: 'AES-256 / RSA',
            badge: '2 ทาง · มี Key',
            badgeTone: 'violet',
            visible: true,
          },
          {
            id: 'hash',
            x: 605,
            y: 255,
            kind: 'shield',
            color: 'emerald',
            label: 'Password Hash',
            sublabel: 'Argon2id + Salt',
            badge: 'ทางเดียว · ช้า',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'e-c',
            from: { x: 205, y: 255 },
            to: { x: 310, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'c-h',
            from: { x: 430, y: 255 },
            to: { x: 545, y: 255 },
            visible: true,
            color: 'teal',
            dashed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ENCODING', value: 'Base64', tone: 'warn', icon: 'zap' },
          { label: 'ENCRYPTION', value: 'AES + Key', tone: 'flow', icon: 'shield' },
          { label: 'FAST HASH', value: 'ตรวจไฟล์', tone: 'flow', icon: 'cpu' },
          { label: 'PASSWORD', value: 'Argon2id', tone: 'hit', icon: 'db' },
        ],
      };
    }
  }
}
