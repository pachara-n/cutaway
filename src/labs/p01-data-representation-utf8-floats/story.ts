import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function makePipeline(opts: {
  inLabel: string;
  inSub: string;
  midLabel: string;
  midSub: string;
  midBadge: string;
  midBadgeTone: DioramaNodeSpec['badgeTone'];
  midColor: DioramaNodeSpec['color'];
  midSlots: string[];
  midFault?: boolean;
  outLabel: string;
  outSub: string;
  outBadge: string;
  outBadgeTone: DioramaNodeSpec['badgeTone'];
  outColor: DioramaNodeSpec['color'];
  outFault?: boolean;
  linkLabel?: string;
  linkColor?: DioramaNodeSpec['color'];
  linkTone?: DioramaNodeSpec['badgeTone'];
  linkFault?: boolean;
}): DioramaSceneSpec {
  return {
    viewBox: VB,
    ariaLabel: `${opts.inLabel} แปลงผ่าน ${opts.midLabel} ได้ผลลัพธ์ ${opts.outSub}`,
    nodes: [
      {
        id: 'input',
        x: 130,
        y: 255,
        kind: 'doc',
        color: 'blue',
        label: opts.inLabel,
        sublabel: opts.inSub,
        metaSlots: [opts.inSub.slice(0, 10)],
        visible: true,
      },
      {
        id: 'encoder',
        x: 370,
        y: 255,
        kind: 'bucket',
        color: opts.midColor,
        label: opts.midLabel,
        sublabel: opts.midSub,
        badge: opts.midBadge,
        badgeTone: opts.midBadgeTone,
        metaSlots: opts.midSlots,
        fault: opts.midFault,
        highlight: !opts.midFault,
        visible: true,
      },
      {
        id: 'output',
        x: 625,
        y: 255,
        kind: 'laptop',
        color: opts.outColor,
        label: opts.outLabel,
        sublabel: opts.outSub,
        badge: opts.outBadge,
        badgeTone: opts.outBadgeTone,
        fault: opts.outFault,
        visible: true,
      },
    ],
    links: [
      {
        id: 'in-mid',
        from: { x: 190, y: 255 },
        to: { x: 308, y: 255 },
        visible: true,
        color: 'blue',
        packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 1.0 },
      },
      {
        id: 'mid-out',
        from: { x: 432, y: 255 },
        to: { x: 565, y: 255 },
        visible: true,
        color: opts.linkColor ?? (opts.outFault ? 'rose' : 'teal'),
        label: opts.linkLabel,
        labelTone: opts.linkTone ?? (opts.outFault ? 'fault' : 'teal'),
        fault: opts.linkFault ?? opts.outFault,
        packet: { mode: 'forward', outboundColor: opts.outFault ? '#fb7185' : '#2dd4bf', speed: 1.1 },
      },
    ],
  };
}

export function renderDataRepStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'float_bug':
      return {
        scene: makePipeline({
          inLabel: 'โค้ดที่เขียน',
          inSub: '0.1 + 0.2',
          midLabel: 'IEEE 754 Float',
          midSub: 'ฐาน 2 (64-bit)',
          midBadge: '8 Bytes',
          midBadgeTone: 'fault',
          midColor: 'rose',
          midSlots: ['0.00011', 'ซ้ำไม่จบ'],
          midFault: true,
          outLabel: 'ผลลัพธ์ที่ได้',
          outSub: '0.30000000000000004',
          outBadge: '=== 0.3 → false!',
          outBadgeTone: 'fault',
          outColor: 'rose',
          outFault: true,
          linkLabel: 'เหลือเศษจิ๋ว!',
        }),
        hud: [
          { label: 'อินพุต', value: '0.1 + 0.2', tone: 'flow', icon: 'db' },
          { label: 'ผลลัพธ์', value: '0.3000...4', tone: 'fault', icon: 'alert' },
          { label: '=== 0.3', value: 'false!', tone: 'fault', icon: 'zap' },
          { label: 'มาตรฐาน', value: 'IEEE 754', tone: 'warn', icon: 'cpu' },
        ],
        noteCard: {
          id: 'float-bug-note',
          icon: 'flag',
          title: 'ไม่ใช่บั๊กของ JS',
          rows: [
            { label: 'JS / Python / Java', value: 'ได้ค่าเดียวกัน', accent: 'rose' },
            { label: 'สาเหตุ', value: 'IEEE 754 ฐาน 2', accent: 'amber' },
          ],
          footnote: 'งานเงินถ้าใช้ Float ยอดจะเพี้ยนสะสม',
        },
      };

    case 'binary_repeat':
      return {
        scene: makePipeline({
          inLabel: 'เลขฐาน 10',
          inSub: '0.1 (ดูง่าย)',
          midLabel: 'แปลงเป็นฐาน 2',
          midSub: '0.0001100110011...',
          midBadge: 'ตัดที่บิต 53',
          midBadgeTone: 'amber',
          midColor: 'amber',
          midSlots: ['0011', '0011...'],
          midFault: true,
          outLabel: 'เปรียบเทียบ',
          outSub: 'เหมือน 1/3 = 0.333...',
          outBadge: 'ปัดเศษเล็กน้อย',
          outBadgeTone: 'amber',
          outColor: 'amber',
          linkLabel: 'เขียนไม่ลงตัว',
          linkColor: 'amber',
          linkTone: 'amber',
        }),
        hud: [
          { label: '0.1 ฐาน 2', value: 'ซ้ำไม่จบ', tone: 'warn', icon: 'cpu' },
          { label: 'MANTISSA', value: '53 บิต', tone: 'flow', icon: 'db' },
          { label: 'เหมือนฐาน 10', value: '1/3 ≈ 0.333', tone: 'warn', icon: 'alert' },
          { label: 'ขนาด', value: '8 Bytes', tone: 'flow', icon: 'zap' },
        ],
        noteCard: {
          id: 'binary-note',
          icon: 'pulse',
          title: 'ทำไมมีเศษ 0.000...4',
          rows: [
            { label: 'ฐาน 10: 1 ÷ 3', value: '0.33333... ไม่จบ', accent: 'amber' },
            { label: 'ฐาน 2: 1 ÷ 10', value: '0.00011... ไม่จบ', accent: 'rose' },
          ],
          footnote: 'คอมพิวเตอร์ต้องตัดทิ้งที่บิตที่ 53 จึงเหลือเศษ',
        },
      };

    case 'money_cents':
      return {
        scene: makePipeline({
          inLabel: 'ราคา (สตางค์)',
          inSub: '10 + 20',
          midLabel: 'Integer / Decimal',
          midSub: 'จำนวนเต็มแม่นยำ',
          midBadge: 'ไม่มีทศนิยม',
          midBadgeTone: 'teal',
          midColor: 'teal',
          midSlots: ['10 + 20', '= 30'],
          outLabel: 'แสดงผลหน้าจอ',
          outSub: '0.30 ฿ (30 สตางค์)',
          outBadge: 'ตรงเป๊ะ 100%',
          outBadgeTone: 'teal',
          outColor: 'emerald',
          linkLabel: 'หาร 100 ตอนโชว์',
        }),
        hud: [
          { label: 'หน่วยเก็บ', value: 'สตางค์ (Int)', tone: 'hit', icon: 'shield' },
          { label: '10 + 20', value: '30 เป๊ะ', tone: 'hit', icon: 'zap' },
          { label: 'คลาดเคลื่อน', value: '0%', tone: 'hit', icon: 'db' },
          { label: 'สถานะ', value: 'ปลอดภัย', tone: 'hit', icon: 'cpu' },
        ],
        noteCard: {
          id: 'cents-note',
          icon: 'shield',
          title: 'กฎเหล็กระบบการเงิน',
          rows: [
            { label: 'ห้ามใช้', value: 'FLOAT / DOUBLE', accent: 'rose' },
            { label: 'ให้ใช้', value: 'INT สตางค์ / DECIMAL', accent: 'teal' },
          ],
          footnote: 'ค่อยหาร 100 เฉพาะตอนแสดงผลให้ผู้ใช้ดู',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'คำนวณเงินด้วยจำนวนเต็มหน่วยสตางค์ แทนการใช้ Float',
          code: `// Bad: 0.1 + 0.2 === 0.3 -> false
const totalSatang = 10 + 20; // 30 สตางค์เป๊ะ 100%
const display = (totalSatang / 100).toFixed(2); // "0.30"`,
        },
      };

    case 'thai_mystery':
      return {
        scene: makePipeline({
          inLabel: 'ข้อความไทย',
          inSub: '"ก้ำ" (1 พยางค์)',
          midLabel: 'UTF-16 / .length',
          midSub: 'นับแยก Code Unit',
          midBadge: 'ได้ 3 ตัว!',
          midBadgeTone: 'amber',
          midColor: 'amber',
          midSlots: ['ก', '้', 'ำ'],
          midFault: true,
          outLabel: 'ใช้ .slice(0, 2)',
          outSub: 'ได้ "ก้" สระอำหาย!',
          outBadge: 'สระแหว่ง!',
          outBadgeTone: 'fault',
          outColor: 'rose',
          outFault: true,
          linkLabel: 'ผ่ากลางพยางค์!',
        }),
        hud: [
          { label: 'ตาเห็น', value: '1 พยางค์', tone: 'flow', icon: 'users' },
          { label: '.length', value: '3 ตัว!', tone: 'warn', icon: 'alert' },
          { label: '.slice(0,2)', value: 'สระแหว่ง', tone: 'fault', icon: 'zap' },
          { label: 'ขนาด UTF-8', value: '9 Bytes', tone: 'warn', icon: 'db' },
        ],
        noteCard: {
          id: 'thai-mystery-note',
          icon: 'flag',
          title: '1 พยางค์ ≠ 1 ตัวอักษร',
          rows: [
            { label: '"ก้ำ".length', value: '3 (ก + ้ + ำ)', accent: 'amber' },
            { label: '"ก้ำ".slice(0, 2)', value: '"ก้" (พัง!)', accent: 'rose' },
          ],
          footnote: 'Emoji และภาษาไทยเจอบั๊กตัดคำนี้บ่อยมาก',
        },
      };

    case 'utf8_bytes':
      return {
        scene: makePipeline({
          inLabel: 'เทียบขนาด',
          inSub: '"A" vs "ก้ำ"',
          midLabel: 'UTF-8 Encoding',
          midSub: 'ก(3B) + ้(3B) + ำ(3B)',
          midBadge: '9 Bytes!',
          midBadgeTone: 'amber',
          midColor: 'violet',
          midSlots: ['ก(3B)', '้(3B)', 'ำ(3B)'],
          outLabel: 'ผลต่อ Database',
          outSub: 'ไทยกินที่ 3× อังกฤษ',
          outBadge: 'ระวัง VARCHAR',
          outBadgeTone: 'amber',
          outColor: 'amber',
          linkLabel: '3 ไบต์/Code Point',
          linkColor: 'violet',
          linkTone: 'violet',
        }),
        hud: [
          { label: 'อังกฤษ "A"', value: '1 Byte', tone: 'hit', icon: 'db' },
          { label: 'ไทย "ก"', value: '3 Bytes', tone: 'warn', icon: 'db' },
          { label: '"ก้ำ" รวม', value: '9 Bytes', tone: 'fault', icon: 'alert' },
          { label: 'EMOJI', value: '4+ Bytes', tone: 'warn', icon: 'zap' },
        ],
        noteCard: {
          id: 'utf8-note',
          icon: 'pulse',
          title: 'UTF-8 ใช้กี่ไบต์',
          rows: [
            { label: 'ASCII (A-Z, 0-9)', value: '1 byte', accent: 'teal' },
            { label: 'ภาษาไทย (1 ตัว)', value: '3 bytes', accent: 'amber' },
            { label: 'Emoji ทั่วไป', value: '4 bytes+', accent: 'violet' },
          ],
          footnote: 'ฟิลด์จำกัด byte ต้องเผื่อพื้นที่สำหรับภาษาไทย',
        },
      };

    case 'grapheme_fix':
      return {
        scene: makePipeline({
          inLabel: 'ข้อความไทย',
          inSub: '"ก้ำดีใจ"',
          midLabel: 'Intl.Segmenter',
          midSub: 'ตัดตาม Grapheme',
          midBadge: 'เข้าใจพยางค์',
          midBadgeTone: 'teal',
          midColor: 'teal',
          midSlots: ['[ก้ำ]', '[ดี]', '[ใ]', '[จ]'],
          outLabel: 'ผลลัพธ์ตัดคำ',
          outSub: '"ก้ำ" ครบไม่แหว่ง!',
          outBadge: 'สมบูรณ์ 100%',
          outBadgeTone: 'teal',
          outColor: 'emerald',
          linkLabel: 'ไม่ผ่ากลางสระ',
        }),
        hud: [
          { label: 'วิธีตัด', value: 'Grapheme', tone: 'hit', icon: 'shield' },
          { label: 'สระ/วรรณยุกต์', value: 'อยู่ครบ', tone: 'hit', icon: 'zap' },
          { label: 'EMOJI', value: 'ไม่แตก', tone: 'hit', icon: 'users' },
          { label: 'สถานะ', value: 'ปลอดภัย', tone: 'hit', icon: 'cpu' },
        ],
        noteCard: {
          id: 'grapheme-note',
          icon: 'shield',
          title: 'ตัดข้อความไทยให้ถูก',
          rows: [
            { label: 'text.slice(0, 2)', value: 'อาจผ่ากลางสระ', accent: 'rose' },
            { label: 'Intl.Segmenter', value: 'ตัดตามตาเห็น', accent: 'teal' },
          ],
          footnote: 'Built-in ใน JS สมัยใหม่ ไม่ต้องลงไลบรารีเพิ่ม',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'ตัดข้อความไทย/Emoji ตาม Grapheme Cluster ด้วย Intl.Segmenter',
          code: `const seg = new Intl.Segmenter('th', { granularity: 'grapheme' });
const parts = [...seg.segment('ก้ำดีใจ')].map((s) => s.segment);
// ['ก้ำ', 'ดี', 'ใ', 'จ'] -> ตัดไม่แหว่ง!`,
        },
      };

    case 'id_round':
      return {
        scene: makePipeline({
          inLabel: 'DB (64-bit ID)',
          inSub: '9007199254740993',
          midLabel: 'JSON.parse()',
          midSub: 'แปลงเป็น JS Number',
          midBadge: 'เกิน 53 บิต!',
          midBadgeTone: 'fault',
          midColor: 'rose',
          midSlots: ['53-bit', 'ปัดเศษ!'],
          midFault: true,
          outLabel: 'ค่าที่หน้าเว็บได้',
          outSub: '9007199254740992 (!)',
          outBadge: 'เปิดผิดออเดอร์!',
          outBadgeTone: 'fault',
          outColor: 'rose',
          outFault: true,
          linkLabel: 'เลขท้าย 3 → 2!',
        }),
        hud: [
          { label: 'ID จาก DB', value: '...0993', tone: 'flow', icon: 'db' },
          { label: 'JS อ่านได้', value: '...0992!', tone: 'fault', icon: 'alert' },
          { label: 'ERROR เตือน', value: 'ไม่มี!', tone: 'fault', icon: 'zap' },
          { label: 'ขีดจำกัด', value: '53 บิต', tone: 'warn', icon: 'cpu' },
        ],
        noteCard: {
          id: 'id-round-note',
          icon: 'bolt',
          title: 'บั๊กเงียบสุดอันตราย',
          rows: [
            { label: 'ส่งออกจาก DB', value: '...993', accent: 'teal' },
            { label: 'ถึงหน้าเว็บ JS', value: '...992', accent: 'rose' },
          ],
          footnote: 'ไม่มี Error เตือน แต่อัปเดตผิดแถวทันที',
        },
      };

    case 'safe_53bit':
      return {
        scene: makePipeline({
          inLabel: 'ขีดจำกัด JS',
          inSub: '2^53 − 1',
          midLabel: 'MAX_SAFE_INTEGER',
          midSub: '9,007,199,254,740,991',
          midBadge: '53 บิตเต็ม',
          midBadgeTone: 'amber',
          midColor: 'amber',
          midSlots: ['64b IEEE', '53b แม่น'],
          outLabel: 'เลข Snowflake',
          outSub: 'ใช้ 64 บิต (เกินไป 11 บิต)',
          outBadge: 'เกินขีดจำกัด',
          outBadgeTone: 'amber',
          outColor: 'amber',
          linkLabel: '11 บิตหายเงียบๆ',
          linkColor: 'amber',
          linkTone: 'amber',
        }),
        hud: [
          { label: 'SAFE INT', value: '53 บิต', tone: 'warn', icon: 'cpu' },
          { label: '64-BIT ID', value: '64 บิต', tone: 'fault', icon: 'db' },
          { label: 'เกินมา', value: '11 บิต', tone: 'fault', icon: 'alert' },
          { label: 'ต้นตอ', value: 'IEEE 754', tone: 'flow', icon: 'zap' },
        ],
        noteCard: {
          id: 'safe53-note',
          icon: 'pulse',
          title: 'ทำไม JS แม่นแค่ 53 บิต',
          rows: [
            { label: 'ทั้ง 64 บิต', value: 'แบ่งเก็บเลขชี้กำลัง', accent: 'amber' },
            { label: 'เนื้อเลขจริง', value: 'เหลือแค่ 53 บิต', accent: 'rose' },
          ],
          footnote: 'เลข Snowflake / Twitter / Stripe มักเกิน 53 บิต',
        },
      };

    case 'id_string':
      return {
        scene: makePipeline({
          inLabel: 'DB (64-bit ID)',
          inSub: '9007199254740993',
          midLabel: 'Serialize String',
          midSub: 'ใส่เครื่องหมาย "..."',
          midBadge: 'JSON String',
          midBadgeTone: 'teal',
          midColor: 'teal',
          midSlots: ['String', 'ครบ 64b'],
          outLabel: 'หน้าเว็บรับค่า',
          outSub: '"9007199254740993"',
          outBadge: 'ตรงเป๊ะทุกหลัก',
          outBadgeTone: 'teal',
          outColor: 'emerald',
          linkLabel: 'ไม่โดนปัดเศษ',
        }),
        hud: [
          { label: 'รูปแบบ JSON', value: 'String', tone: 'hit', icon: 'shield' },
          { label: 'ส่งไป', value: '...0993', tone: 'flow', icon: 'db' },
          { label: 'รับกลับ', value: '...0993', tone: 'hit', icon: 'zap' },
          { label: 'ความแม่นยำ', value: '100%', tone: 'hit', icon: 'cpu' },
        ],
        noteCard: {
          id: 'id-str-note',
          icon: 'shield',
          title: 'ทางแก้มาตรฐาน API',
          rows: [
            { label: 'Bad JSON', value: '{"id": 9007...993}', accent: 'rose' },
            { label: 'Good JSON', value: '{"id": "9007...993"}', accent: 'teal' },
          ],
          footnote: 'ใช้ได้ข้ามทุกภาษาและทุกเบราว์เซอร์ 100%',
        },
        codeSnippet: {
          language: 'json',
          caption: 'ส่ง 64-bit ID เป็น String ใน JSON เสมอเพื่อกัน JS ปัดเศษ',
          code: `{
  "orderId": "9007199254740993",
  "amountSatang": 15900
}`,
        },
      };

    default:
      // recap
      return {
        scene: makePipeline({
          inLabel: 'ข้อมูลจริง',
          inSub: 'เงิน · ไทย · ID',
          midLabel: 'เก็บให้ถูกชนิด',
          midSub: 'Int · Grapheme · String',
          midBadge: 'ครบ 3 ด่าน',
          midBadgeTone: 'teal',
          midColor: 'emerald',
          midSlots: ['สตางค์', 'UTF-8', 'String'],
          outLabel: 'Production',
          outSub: 'แม่นยำ 100% ทุกหลัก',
          outBadge: 'ปลอดภัย!',
          outBadgeTone: 'teal',
          outColor: 'emerald',
          linkLabel: 'ไม่เพี้ยนไม่แหว่ง',
        }),
        hud: [
          { label: 'เงิน', value: 'INT สตางค์', tone: 'hit', icon: 'shield' },
          { label: 'ตัดคำไทย', value: 'Segmenter', tone: 'hit', icon: 'zap' },
          { label: '64-BIT ID', value: 'JSON String', tone: 'hit', icon: 'db' },
          { label: 'ความเพี้ยน', value: '0%', tone: 'hit', icon: 'cpu' },
        ],
      };
  }
}
