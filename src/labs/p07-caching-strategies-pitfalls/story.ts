import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

// Keep generous top padding for floating HUD cards and bottom padding for quiet legend
const STORY_VIEWBOX: [number, number, number, number] = [0, -38, 780, 480];

function makeBaseNodes(opts?: {
  dbColor?: DioramaNodeSpec['color'];
  dbSublabel?: string;
  dbBadge?: string;
  dbBadgeTone?: DioramaNodeSpec['badgeTone'];
  dbFault?: boolean;
  dbDimmed?: boolean;
  appBadge?: string;
  appBadgeTone?: DioramaNodeSpec['badgeTone'];
  appColor?: DioramaNodeSpec['color'];
  userBadge?: string;
  userBadgeTone?: DioramaNodeSpec['badgeTone'];
  userSublabel?: string;
}): DioramaNodeSpec[] {
  return [
    {
      id: 'users',
      x: 130,
      y: 255,
      kind: 'laptop',
      color: 'blue',
      label: 'ผู้ใช้',
      sublabel: opts?.userSublabel ?? '20,000 คน',
      badge: opts?.userBadge,
      badgeTone: opts?.userBadgeTone,
      visible: true,
    },
    {
      id: 'app',
      x: 370,
      y: 255,
      kind: 'server',
      color: opts?.appColor ?? 'blue',
      label: 'App Server',
      badge: opts?.appBadge,
      badgeTone: opts?.appBadgeTone,
      visible: true,
    },
    {
      id: 'db',
      x: 625,
      y: 255,
      kind: 'database',
      color: opts?.dbColor ?? 'blue',
      label: 'Database',
      sublabel: opts?.dbSublabel,
      badge: opts?.dbBadge,
      badgeTone: opts?.dbBadgeTone,
      fault: opts?.dbFault,
      dimmed: opts?.dbDimmed,
      visible: true,
    },
  ];
}

function makeCacheNode(opts?: {
  visible?: boolean;
  color?: DioramaNodeSpec['color'];
  label?: string;
  sublabel?: string;
  badge?: string;
  badgeTone?: DioramaNodeSpec['badgeTone'];
  fault?: boolean;
  highlight?: boolean;
  metaSlots?: string[];
  x?: number;
  y?: number;
}): DioramaNodeSpec {
  return {
    id: 'cache',
    x: opts?.x ?? 370,
    y: opts?.y ?? 68,
    kind: 'bucket',
    color: opts?.color ?? 'emerald',
    label: opts?.label ?? 'Redis Cache',
    sublabel: opts?.sublabel ?? 'เก็บใน RAM',
    badge: opts?.badge,
    badgeTone: opts?.badgeTone,
    fault: opts?.fault,
    highlight: opts?.highlight,
    metaSlots: opts?.metaSlots,
    visible: opts?.visible ?? true,
  };
}

export function renderCachingStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'db_melts': {
      const scene: DioramaSceneSpec = {
        viewBox: STORY_VIEWBOX,
        ariaLabel: 'ผู้ใช้ทุกคนยิงคำขอตรงไปที่ Database จน CPU พุ่ง 92%',
        nodes: makeBaseNodes({
          dbColor: 'rose',
          dbSublabel: 'CPU 92%',
          dbBadge: 'รับโหลดหนัก!',
          dbBadgeTone: 'fault',
          dbFault: true,
        }),
        links: [
          {
            id: 'u-app',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 1.3 },
          },
          {
            id: 'app-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            label: 'ทุกคำขอวิ่งเข้า DB',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#f59e0b', speed: 1.5 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'p95 LATENCY', value: '450 ms', tone: 'warn', icon: 'clock' },
          { label: 'HIT RATE', value: '0%', tone: 'fault', icon: 'zap' },
          { label: 'DB CPU', value: '92%', tone: 'fault', icon: 'cpu' },
          { label: 'ข้อมูล', value: 'สดใหม่', tone: 'flow', icon: 'db' },
        ],
        noteCard: {
          id: 'brief-db-melts',
          icon: 'flag',
          title: 'โจทย์จริง',
          rows: [
            { label: 'ผู้ใช้พร้อมกัน', value: '20,000 คน' },
            { label: 'ทุกคำขอวิ่งลง', value: 'Database', accent: 'rose' },
          ],
          footnote: 'ถ้าไม่ลดงานซ้ำ ต้องขยายเครื่อง DB เรื่อยๆ ซึ่งแพงมาก',
        },
      };
    }

    case 'same_reads': {
      const scene: DioramaSceneSpec = {
        viewBox: STORY_VIEWBOX,
        ariaLabel: 'คำขอ 90% มาจากสินค้าฮิตแค่ 10% เดิมๆ ซ้ำไปซ้ำมา',
        nodes: makeBaseNodes({
          dbColor: 'rose',
          dbSublabel: 'CPU 92%',
          dbBadge: 'อ่านแถวเดิมซ้ำๆ',
          dbBadgeTone: 'fault',
          dbFault: true,
        }),
        links: [
          {
            id: 'u-app',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 1.2 },
          },
          {
            id: 'app-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            label: 'ถามคำถามเดิมซ้ำ',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#f59e0b', speed: 1.4 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'p95 LATENCY', value: '450 ms', tone: 'warn', icon: 'clock' },
          { label: 'HIT RATE', value: '0%', tone: 'fault', icon: 'zap' },
          { label: 'DB CPU', value: '92%', tone: 'fault', icon: 'cpu' },
          { label: 'ข้อมูล', value: 'สดใหม่', tone: 'flow', icon: 'db' },
        ],
        noteCard: {
          id: 'who-reads-what',
          icon: 'pulse',
          title: 'ใครอ่านอะไร',
          rows: [
            { label: 'สินค้าฮิต 1%', value: '→ 60% ของยอดอ่าน', accent: 'amber' },
            { label: 'สินค้าฮิต 10%', value: '→ 90% ของยอดอ่าน', accent: 'amber' },
          ],
          footnote: 'ข้อมูลแถวเดิมๆ ถูกอ่านซ้ำไปซ้ำมา',
        },
      };
    }

    case 'add_cache': {
      const scene: DioramaSceneSpec = {
        viewBox: STORY_VIEWBOX,
        ariaLabel: 'เพิ่ม Redis Cache ด้านหน้าเพื่อให้ App Server ตอบจาก RAM ได้เลย',
        nodes: [
          ...makeBaseNodes({
            appColor: 'teal',
            dbColor: 'emerald',
            dbSublabel: 'CPU 25%',
            dbBadge: 'เบาขึ้นเยอะ',
            dbBadgeTone: 'teal',
          }),
          makeCacheNode({
            color: 'emerald',
            highlight: true,
            badge: 'HIT 80%',
            badgeTone: 'teal',
          }),
        ],
        links: [
          {
            id: 'u-app',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 1.1 },
          },
          {
            id: 'app-cache',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'emerald',
            label: '1. ถามก่อน',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
          {
            id: 'app-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'amber',
            dashed: true,
            label: '2. ไม่เจอค่อยลง DB',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#8b5cf6', speed: 0.7 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'p95 LATENCY', value: '40 ms', tone: 'hit', icon: 'clock' },
          { label: 'HIT RATE', value: '80%', tone: 'warn', icon: 'zap' },
          { label: 'DB CPU', value: '25%', tone: 'hit', icon: 'cpu' },
          { label: 'ข้อมูล', value: 'สดใหม่', tone: 'flow', icon: 'db' },
        ],
        noteCard: {
          id: 'cache-aside-speed',
          icon: 'bolt',
          title: 'Cache-Aside',
          rows: [
            { label: 'อ่านจาก RAM (Hit)', value: '~1–3 ms', accent: 'teal' },
            { label: 'อ่านจาก DB (Miss)', value: '~20–80 ms', accent: 'amber' },
          ],
          footnote: 'เจอใน Redis ตอบได้เลย ไม่ต้องรบกวน DB',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'รูปแบบ Cache-Aside: อ่าน Cache ก่อน ไม่เจอค่อยดึง DB แล้วเติมกลับ',
          code: `const cached = await redis.get('product:42');
if (cached) return JSON.parse(cached); // เจอเลย (~1-3 ms)

const fresh = await db.products.findUnique({ where: { id: 42 } });
await redis.set('product:42', JSON.stringify(fresh), 'EX', 300);
return fresh;`,
        },
      };
    }

    case 'hit_rate': {
      const scene: DioramaSceneSpec = {
        viewBox: STORY_VIEWBOX,
        ariaLabel: 'เมื่อ Hit Rate เพิ่มจาก 80% เป็น 95% โหลดลง DB ลดจาก 25% เหลือ 8%',
        nodes: [
          ...makeBaseNodes({
            appColor: 'teal',
            dbColor: 'emerald',
            dbSublabel: 'CPU 8%',
            dbBadge: 'พักสบาย',
            dbBadgeTone: 'teal',
            dbDimmed: true,
          }),
          makeCacheNode({
            color: 'emerald',
            highlight: true,
            badge: 'HIT 95%',
            badgeTone: 'teal',
          }),
        ],
        links: [
          {
            id: 'u-app',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'app-cache',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.1 },
          },
          {
            id: 'app-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#8b5cf6', speed: 0.45 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'p95 LATENCY', value: '25 ms', tone: 'hit', icon: 'clock' },
          { label: 'HIT RATE', value: '95%', tone: 'hit', icon: 'zap' },
          { label: 'DB CPU', value: '8%', tone: 'hit', icon: 'cpu' },
          { label: 'ข้อมูล', value: 'สดใหม่', tone: 'flow', icon: 'db' },
        ],
        noteCard: {
          id: 'avg-read-time',
          icon: 'pulse',
          title: 'เวลาอ่านเฉลี่ย',
          rows: [
            { label: 'Cache Hit ≈ 1 ms · DB ≈ 20 ms' },
            { label: '80%: 0.8×1 + 0.2×20', value: '= 4.8 ms', accent: 'amber' },
            { label: '95%: 0.95×1 + 0.05×20', value: '= 2.0 ms', accent: 'teal' },
          ],
          footnote: 'ยิ่ง Hit Rate สูง DB ยิ่งว่างขึ้นแบบทวีคูณ',
        },
      };
    }

    case 'stale_data': {
      const scene: DioramaSceneSpec = {
        viewBox: STORY_VIEWBOX,
        ariaLabel: 'DB เปลี่ยนราคาเป็น 790 บาทแล้ว แต่ Cache ยังค้าง 990 บาท ทำให้ผู้ใช้เห็นราคาเก่า',
        nodes: [
          ...makeBaseNodes({
            userBadge: 'เห็น 990 ฿!',
            userBadgeTone: 'fault',
            appColor: 'amber',
            dbColor: 'emerald',
            dbSublabel: 'price = 790',
            dbBadge: '790 ฿ (ใหม่)',
            dbBadgeTone: 'teal',
          }),
          makeCacheNode({
            color: 'rose',
            sublabel: 'price = 990',
            badge: '990 ฿ · เก่า!',
            badgeTone: 'fault',
            fault: true,
          }),
        ],
        links: [
          {
            id: 'u-app',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fb7185', speed: 1.0 },
          },
          {
            id: 'app-cache',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'คืนราคาเก่า!',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185', speed: 1.0 },
          },
          {
            id: 'app-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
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
          { label: 'p95 LATENCY', value: '25 ms', tone: 'hit', icon: 'clock' },
          { label: 'HIT RATE', value: '95%', tone: 'hit', icon: 'zap' },
          { label: 'DB CPU', value: '8%', tone: 'hit', icon: 'cpu' },
          { label: 'ข้อมูล', value: 'เก่า (Stale)', tone: 'fault', icon: 'alert' },
        ],
        noteCard: {
          id: 'stale-mismatch',
          icon: 'flag',
          title: 'ข้อมูลไม่ตรงกัน',
          rows: [
            { label: 'Database (ของจริง)', value: '790 ฿', accent: 'teal' },
            { label: 'Redis Cache (ค้าง)', value: '990 ฿', accent: 'rose' },
          ],
          footnote: 'ลูกค้าเห็นราคาเก่าจนกว่าจะสั่งลบหรือหมดอายุ',
        },
      };
    }

    case 'del_not_set': {
      const scene: DioramaSceneSpec = {
        viewBox: STORY_VIEWBOX,
        ariaLabel: 'เมื่อแก้ข้อมูลให้เขียนลง DB ก่อน แล้วค่อย DEL คีย์ใน Cache ทิ้ง',
        nodes: [
          ...makeBaseNodes({
            userBadge: 'ดึงใหม่ได้ 790 ฿',
            userBadgeTone: 'teal',
            appColor: 'teal',
            dbColor: 'emerald',
            dbSublabel: 'price = 790',
            dbBadge: '1. เขียน DB',
            dbBadgeTone: 'teal',
          }),
          makeCacheNode({
            color: 'amber',
            sublabel: 'DEL key แล้ว',
            badge: '2. ลบ Cache',
            badgeTone: 'amber',
          }),
        ],
        links: [
          {
            id: 'u-app',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.9 },
          },
          {
            id: 'app-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: '1. UPDATE DB',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 },
          },
          {
            id: 'app-cache',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'amber',
            label: '2. DEL key',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'p95 LATENCY', value: '28 ms', tone: 'hit', icon: 'clock' },
          { label: 'HIT RATE', value: '93%', tone: 'hit', icon: 'zap' },
          { label: 'DB CPU', value: '12%', tone: 'hit', icon: 'cpu' },
          { label: 'ข้อมูล', value: 'สดใหม่', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'write-del-order',
          icon: 'shield',
          title: 'ลำดับที่ปลอดภัย',
          rows: [
            { label: '1. UPDATE Database', value: 'เสร็จก่อน', accent: 'teal' },
            { label: '2. DEL Cache key', value: 'ลบออก', accent: 'amber' },
          ],
          footnote: 'ไม่เอาค่าใหม่ SET ทับ กัน 2 คำขอแซงกันเขียนผิด',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'เขียน DB ให้เสร็จก่อน แล้วค่อย DEL Cache (ปลอดภัยกว่าเอาค่าใหม่ SET ทับ)',
          code: `await db.products.update({ where: { id }, data: { price: 790 } });
await redis.del(\`product:\${id}\`); // คนถัดไปจะดึงของสดจาก DB เอง`,
        },
      };
    }

    case 'ttl_safety': {
      const scene: DioramaSceneSpec = {
        viewBox: STORY_VIEWBOX,
        ariaLabel: 'ใส่ TTL ให้ทุกคีย์ใน Cache เป็นตาข่ายนิรภัยกันข้อมูลค้างถาวร',
        nodes: [
          ...makeBaseNodes({
            appColor: 'teal',
            dbColor: 'emerald',
            dbSublabel: 'CPU 8%',
            dbDimmed: true,
          }),
          makeCacheNode({
            color: 'teal',
            sublabel: 'หมดอายุเอง',
            badge: 'TTL: 300s',
            badgeTone: 'teal',
            highlight: true,
          }),
        ],
        links: [
          {
            id: 'u-app',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'app-cache',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'teal',
            label: 'ครบเวลา → ล้างเอง',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
          {
            id: 'app-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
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
          { label: 'p95 LATENCY', value: '25 ms', tone: 'hit', icon: 'clock' },
          { label: 'HIT RATE', value: '95%', tone: 'hit', icon: 'zap' },
          { label: 'DB CPU', value: '8%', tone: 'hit', icon: 'cpu' },
          { label: 'TTL', value: '300 วิ', tone: 'flow', icon: 'clock' },
        ],
        noteCard: {
          id: 'ttl-tradeoff',
          icon: 'clock',
          title: 'ตั้ง TTL เท่าไรดี',
          rows: [
            { label: 'สั้น (10–30 วิ)', value: 'สดมาก แต่ DB หนัก', accent: 'amber' },
            { label: 'ยาว (5–60 นาที)', value: 'DB เบา แต่ค้างนาน', accent: 'teal' },
          ],
          footnote: 'TTL คือตาข่ายนิรภัยกันข้อมูลเก่าค้างถาวร',
        },
      };
    }

    case 'stampede': {
      const scene: DioramaSceneSpec = {
        viewBox: STORY_VIEWBOX,
        ariaLabel: 'เมื่อ Hot Key หมดอายุ คำขอ 1,000 เส้นแห่ทะลุลง DB พร้อมกันจน CPU พุ่ง 100%',
        nodes: [
          ...makeBaseNodes({
            userSublabel: 'แห่เข้า 1,000 req',
            userBadge: 'เปิดหน้าแรกพร้อมกัน',
            userBadgeTone: 'fault',
            appColor: 'rose',
            dbColor: 'rose',
            dbSublabel: 'CPU 100%!',
            dbBadge: '1,000 queries ซ้ำ!',
            dbBadgeTone: 'fault',
            dbFault: true,
          }),
          makeCacheNode({
            color: 'amber',
            sublabel: 'home_page',
            badge: 'หมดอายุ!',
            badgeTone: 'amber',
            fault: true,
          }),
        ],
        links: [
          {
            id: 'u-app',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.8 },
          },
          {
            id: 'app-cache',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'amber',
            dashed: true,
            label: 'MISS พร้อมกันหมด',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.5 },
          },
          {
            id: 'app-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ทะลุลง DB ทั้งหมด!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 2.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'p95 LATENCY', value: '1400 ms', tone: 'fault', icon: 'clock' },
          { label: 'HIT RATE', value: '42%', tone: 'fault', icon: 'zap' },
          { label: 'DB CPU', value: '100%', tone: 'fault', icon: 'cpu' },
          { label: 'QUERY ซ้ำ', value: '1,000', tone: 'fault', icon: 'alert' },
        ],
        noteCard: {
          id: 'stampede-alert',
          icon: 'bolt',
          title: 'ทำไม DB พุ่ง 100%',
          rows: [
            { label: 'คีย์ home_page หมดอายุ', value: '0 HIT', accent: 'rose' },
            { label: 'คำขอแห่เข้าพร้อมกัน', value: '1,000 req', accent: 'rose' },
          ],
          footnote: 'Query หนักตัวเดียวกันถูกยิงซ้ำ 1,000 ครั้ง!',
        },
      };
    }

    case 'singleflight': {
      const scene: DioramaSceneSpec = {
        viewBox: STORY_VIEWBOX,
        ariaLabel: 'Singleflight ยุบคำขอ 1,000 เส้นให้ส่งตัวแทนลง DB แค่ 1 เส้นเท่านั้น',
        nodes: [
          ...makeBaseNodes({
            userSublabel: 'รอแชร์ผล 999 คน',
            appColor: 'teal',
            dbColor: 'emerald',
            dbSublabel: 'CPU 12%',
            dbBadge: 'แค่ 1 query!',
            dbBadgeTone: 'teal',
          }),
          {
            id: 'shield',
            x: 370,
            y: 68,
            kind: 'shield',
            color: 'teal',
            label: 'Singleflight',
            sublabel: 'ตัวแทน 1 เส้น',
            badge: 'ยุบ 1,000 → 1',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'u-app',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'blue',
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'app-shield',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'teal',
            label: 'รวมคำขอคีย์เดียวกัน',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
          {
            id: 'app-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'ส่งไป 1 ครั้ง',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.65 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'p95 LATENCY', value: '55 ms', tone: 'hit', icon: 'clock' },
          { label: 'HIT RATE', value: '95%', tone: 'hit', icon: 'zap' },
          { label: 'DB CPU', value: '12%', tone: 'hit', icon: 'cpu' },
          { label: 'QUERY ซ้ำ', value: '1', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'singleflight-math',
          icon: 'shield',
          title: 'Singleflight',
          rows: [
            { label: 'ตัวแทนลง DB', value: '1 เส้น', accent: 'teal' },
            { label: 'ที่เหลือรอรับผลร่วม', value: '999 เส้น', accent: 'teal' },
          ],
          footnote: 'เติม Cache แค่รอบเดียว ทุกคนได้คำตอบเดียวกัน',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'Singleflight: รวม Promise ของคีย์เดียวกันไว้ให้ส่งลง DB แค่ 1 ครั้ง',
          code: `const inflight = new Map<string, Promise<unknown>>();
async function fetchOnce(key: string) {
  if (inflight.has(key)) return inflight.get(key)!; // อีก 999 เส้นรอตรงนี้
  const work = loadFromDb(key).finally(() => inflight.delete(key));
  inflight.set(key, work);
  return work;
}`,
        },
      };
    }

    case 'avalanche': {
      const scene: DioramaSceneSpec = {
        viewBox: STORY_VIEWBOX,
        ariaLabel: 'กระจายเวลาหมดอายุของคีย์ด้วย Random TTL Jitter กันคีย์หมดพร้อมกันทั้งระบบ',
        nodes: [
          ...makeBaseNodes({
            appColor: 'teal',
            dbColor: 'emerald',
            dbSublabel: 'CPU 18%',
            dbBadge: 'โหลดกระจาย',
            dbBadgeTone: 'teal',
          }),
          makeCacheNode({
            color: 'violet',
            label: 'TTL + Jitter',
            sublabel: '300s + สุ่ม 0–60s',
            badge: 'หมดไม่พร้อมกัน',
            badgeTone: 'violet',
            highlight: true,
          }),
        ],
        links: [
          {
            id: 'u-app',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'app-cache',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'violet',
            label: '312s · 347s · 329s',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'app-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'amber',
            dashed: true,
            packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#8b5cf6', speed: 0.55 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'p95 LATENCY', value: '30 ms', tone: 'hit', icon: 'clock' },
          { label: 'HIT RATE', value: '94%', tone: 'hit', icon: 'zap' },
          { label: 'DB CPU', value: '18%', tone: 'hit', icon: 'cpu' },
          { label: 'JITTER', value: '+0–60 วิ', tone: 'flow', icon: 'clock' },
        ],
        noteCard: {
          id: 'jitter-spread',
          icon: 'clock',
          title: 'ตัวอย่าง TTL + Jitter',
          rows: [
            { label: 'สินค้า A', value: '312 วินาที', accent: 'violet' },
            { label: 'สินค้า B', value: '347 วินาที', accent: 'violet' },
            { label: 'สินค้า C', value: '329 วินาที', accent: 'violet' },
          ],
          footnote: 'ทยอยหมดอายุไม่ชนกัน กัน Cache Avalanche',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'บวกเวลาสุ่มเล็กน้อยทุกครั้งที่ตั้ง TTL เพื่อกัน Avalanche',
          code: `const jitter = Math.floor(Math.random() * 60); // สุ่ม 0–60 วินาที
await redis.set(key, value, 'EX', 300 + jitter);`,
        },
      };
    }

    case 'penetration': {
      const scene: DioramaSceneSpec = {
        viewBox: STORY_VIEWBOX,
        ariaLabel: 'ดักคำขอที่ถามหา ID ไม่มีอยู่จริงด้วย Negative Caching หรือ Bloom Filter',
        nodes: [
          ...makeBaseNodes({
            userSublabel: 'ยิง id=999999',
            userBadge: 'ของที่ไม่มีจริง',
            userBadgeTone: 'amber',
            appColor: 'teal',
            dbColor: 'emerald',
            dbSublabel: 'CPU 10%',
            dbBadge: 'ไม่โดนรบกวน',
            dbBadgeTone: 'teal',
            dbDimmed: true,
          }),
          makeCacheNode({
            color: 'teal',
            label: 'Negative Cache',
            sublabel: 'จำ "ไม่พบ" 60s',
            badge: 'ดักไว้ก่อน',
            badgeTone: 'teal',
            highlight: true,
          }),
        ],
        links: [
          {
            id: 'u-app',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'app-cache',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'teal',
            label: 'ตอบ "ไม่พบ" ทันที',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
          {
            id: 'app-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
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
          { label: 'p95 LATENCY', value: '25 ms', tone: 'hit', icon: 'clock' },
          { label: 'HIT RATE', value: '95%', tone: 'hit', icon: 'zap' },
          { label: 'DB CPU', value: '10%', tone: 'hit', icon: 'cpu' },
          { label: 'ID มั่ว', value: 'ถูกดัก', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'penetration-guard',
          icon: 'shield',
          title: 'ดัก ID ที่ไม่มีจริง',
          rows: [
            { label: 'Negative Cache', value: 'จำ null 60s', accent: 'teal' },
            { label: 'Bloom Filter', value: 'กันหน้าด่าน', accent: 'teal' },
          ],
          footnote: 'คำขอมั่ว id=999999 ไม่ทะลุไปกวน DB',
        },
      };
    }

    default: {
      // recap
      const scene: DioramaSceneSpec = {
        viewBox: STORY_VIEWBOX,
        ariaLabel: 'สรุปสถาปัตยกรรม Caching ที่ปลอดภัยครบทุกจุด',
        nodes: [
          ...makeBaseNodes({
            appColor: 'teal',
            dbColor: 'emerald',
            dbSublabel: 'CPU 8%',
            dbBadge: 'ปลอดภัย',
            dbBadgeTone: 'teal',
            dbDimmed: true,
          }),
          makeCacheNode({
            color: 'emerald',
            label: 'Redis Cache',
            sublabel: 'TTL + Jitter',
            badge: 'HIT 95%',
            badgeTone: 'teal',
            highlight: true,
          }),
        ],
        links: [
          {
            id: 'u-app',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'app-cache',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
          {
            id: 'app-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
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
          { label: 'p95 LATENCY', value: '25 ms', tone: 'hit', icon: 'clock' },
          { label: 'HIT RATE', value: '95%', tone: 'hit', icon: 'zap' },
          { label: 'DB CPU', value: '8%', tone: 'hit', icon: 'cpu' },
          { label: 'ข้อมูล', value: 'สดใหม่', tone: 'hit', icon: 'shield' },
        ],
      };
    }
  }
}
