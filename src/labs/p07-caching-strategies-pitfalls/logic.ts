import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';
import type { DioramaSceneSpec } from '@/components/diorama/types';

export type CacheMode =
  | 'cache_aside'
  | 'write_invalidation'
  | 'stampede_storm'
  | 'singleflight_jitter';

export interface CacheSimParams {
  mode: CacheMode;
  sliderValue: number; // Concurrent requests hitting hot key (50..2000)
  toggleOn: boolean; // Toggle: Cache Hit vs Miss / Singleflight / Jitter
  stepIdx: number;
}

export function simulateCacheBehavior({
  mode,
  sliderValue,
  toggleOn,
}: CacheSimParams): StudioSimOutput {
  const rps = Math.max(50, Math.min(2000, sliderValue || 500));

  if (mode === 'cache_aside') {
    const isHit = toggleOn;
    const dbQueries = isHit ? 0 : 1;
    const latencyMs = isHit ? 3 : 85;
    const scene: DioramaSceneSpec = {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพการทำงานของ Cache-Aside ทั้งจังหวะ Cache Hit และ Cache Miss',
      nodes: [
        {
          id: 'client',
          x: 125,
          y: 230,
          kind: 'laptop',
          color: 'blue',
          label: 'Client Requests',
          sublabel: `${rps} req/s`,
          badge: isHit ? 'ตอบใน 3 ms' : 'รอ DB 85 ms',
          badgeTone: isHit ? 'teal' : 'amber',
          visible: true,
        },
        {
          id: 'app',
          x: 345,
          y: 230,
          kind: 'server',
          color: isHit ? 'teal' : 'amber',
          label: 'App Server',
          sublabel: 'Cache-Aside',
          badge: isHit ? 'Cache HIT!' : 'Cache MISS',
          badgeTone: isHit ? 'teal' : 'amber',
          visible: true,
        },
        {
          id: 'redis',
          x: 565,
          y: 135,
          kind: 'bucket',
          color: isHit ? 'teal' : 'amber',
          label: 'Redis Cache',
          sublabel: isHit ? 'product:42 มีอยู่!' : 'ว่าง -> เติมหลังอ่าน DB',
          badge: isHit ? 'HIT 99%' : 'SET TTL 300s',
          badgeTone: isHit ? 'teal' : 'amber',
          metaSlots: isHit ? ['p:42 OK', 'TTL:210'] : ['MISS', 'FILLING'],
          visible: true,
          highlight: isHit,
        },
        {
          id: 'db',
          x: 615,
          y: 310,
          kind: 'database',
          color: isHit ? 'slate' : 'blue',
          label: 'Primary DB',
          sublabel: isHit ? 'พักสบาย (0 query)' : 'SELECT * FROM items',
          badge: isHit ? 'ไม่โดนแตะ' : 'ยิง 1 Query',
          badgeTone: isHit ? 'neutral' : 'amber',
          dimmed: isHit,
          visible: true,
        },
      ],
      links: [
        {
          id: 'c-app',
          from: { x: 185, y: 230 },
          to: { x: 285, y: 230 },
          visible: true,
          color: isHit ? 'teal' : 'blue',
          label: 'GET /product/42',
          labelTone: isHit ? 'teal' : 'neutral',
          packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf' },
        },
        {
          id: 'app-redis',
          from: { x: 405, y: 205 },
          to: { x: 505, y: 150 },
          visible: true,
          color: isHit ? 'teal' : 'amber',
          label: isHit ? '1. เจอเลย!' : '1. ถามก่อน -> ไม่เจอ',
          labelTone: isHit ? 'teal' : 'amber',
          packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#fbbf24' },
        },
        {
          id: 'app-db',
          from: { x: 405, y: 255 },
          to: { x: 552, y: 300 },
          visible: true,
          color: isHit ? 'slate' : 'amber',
          dashed: isHit,
          dimmed: isHit,
          label: isHit ? 'ข้าม DB' : '2. ดึง DB แล้ว SET Cache',
          labelTone: isHit ? 'neutral' : 'amber',
          packet: { mode: isHit ? 'none' : 'bounce', outboundColor: '#fbbf24', returnColor: '#38bdf8' },
        },
      ],
    };

    return {
      scene,
      hud: [
        { label: 'สถานะ Cache', value: isHit ? 'HIT' : 'MISS -> เติม', tone: isHit ? 'hit' : 'warn' },
        { label: 'เวลาตอบสนอง', value: `${latencyMs} ms`, tone: isHit ? 'hit' : 'warn' },
        { label: 'Query ลง DB', value: `${dbQueries} ครั้ง`, tone: isHit ? 'hit' : 'flow' },
        { label: 'รูปแบบ', value: 'Cache-Aside', tone: 'flow' },
      ],
      captionTh: isHit
        ? 'Cache-Aside (Hit): แอปถาม Redis ก่อน เจอข้อมูลในแรมก็ตอบกลับใน 3 ms โดยไม่ต้องรบกวน Database เลย!'
        : 'Cache-Aside (Miss): ถาม Redis แล้วไม่เจอ แอปจึงไปดึงจาก DB (85 ms) แล้วค่อยเขียนลง Redis พร้อมตั้ง TTL เพื่อเร่งความเร็วคำขอถัดไป',
      codeSnippet: {
        language: 'ts',
        caption: 'รูปแบบ Cache-Aside (Lazy Loading) ที่ใช้กันมากที่สุด',
        code: `const cached = await redis.get(key);
if (cached) return JSON.parse(cached); // Cache Hit (~2-3ms)

const fresh = await db.products.findUnique({ where: { id } });
await redis.set(key, JSON.stringify(fresh), 'EX', 300); // เติมพร้อม TTL
return fresh;`,
      },
    };
  }

  if (mode === 'write_invalidation') {
    const deleteAfterWrite = toggleOn;
    const scene: DioramaSceneSpec = {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพการอัปเดตข้อมูลและการลบ Cache (Invalidation) เพื่อลดความเสี่ยงข้อมูลเก่าค้าง',
      nodes: [
        {
          id: 'writer',
          x: 125,
          y: 230,
          kind: 'laptop',
          color: 'amber',
          label: 'Admin แก้ราคา',
          sublabel: '990 -> 790 บาท',
          badge: 'UPDATE price',
          badgeTone: 'amber',
          visible: true,
        },
        {
          id: 'app',
          x: 365,
          y: 230,
          kind: 'server',
          color: deleteAfterWrite ? 'teal' : 'rose',
          label: 'App Server',
          sublabel: deleteAfterWrite ? '1) Write DB 2) DEL Cache' : 'ลืมลบ / แข่งกันเขียน',
          badge: deleteAfterWrite ? 'ลำดับปลอดภัยกว่า' : 'Stale Data!',
          badgeTone: deleteAfterWrite ? 'teal' : 'fault',
          visible: true,
          fault: !deleteAfterWrite,
        },
        {
          id: 'db',
          x: 625,
          y: 145,
          kind: 'database',
          color: 'emerald',
          label: 'Primary DB (ความจริง)',
          sublabel: 'price = 790',
          badge: 'Commit แล้ว',
          badgeTone: 'teal',
          metaSlots: ['p:790'],
          visible: true,
        },
        {
          id: 'redis',
          x: 625,
          y: 315,
          kind: 'bucket',
          color: deleteAfterWrite ? 'teal' : 'rose',
          label: 'Redis Cache',
          sublabel: deleteAfterWrite ? 'DEL แล้ว + TTL กันพลาด' : 'ค้างราคาเก่า 990!',
          badge: deleteAfterWrite ? 'บังคับดึงใหม่' : 'ข้อมูลเพี้ยน!',
          badgeTone: deleteAfterWrite ? 'teal' : 'fault',
          metaSlots: deleteAfterWrite ? ['DELETED'] : ['p:990!', 'STALE'],
          visible: true,
          fault: !deleteAfterWrite,
        },
      ],
      links: [
        {
          id: 'w-app',
          from: { x: 185, y: 230 },
          to: { x: 302, y: 230 },
          visible: true,
          color: 'amber',
          label: 'PATCH /price',
          labelTone: 'amber',
          packet: { mode: 'forward', outboundColor: '#fbbf24' },
        },
        {
          id: 'app-db',
          from: { x: 425, y: 205 },
          to: { x: 562, y: 155 },
          visible: true,
          color: 'emerald',
          label: '1. UPDATE DB',
          labelTone: 'teal',
          packet: { mode: 'forward', outboundColor: '#34d399' },
        },
        {
          id: 'app-redis',
          from: { x: 425, y: 255 },
          to: { x: 562, y: 305 },
          visible: true,
          color: deleteAfterWrite ? 'teal' : 'rose',
          dashed: !deleteAfterWrite,
          label: deleteAfterWrite ? '2. DEL key (ไม่ SET ทับ)' : 'ข้อมูลเก่าค้าง!',
          labelTone: deleteAfterWrite ? 'teal' : 'fault',
          fault: !deleteAfterWrite,
          packet: { mode: deleteAfterWrite ? 'forward' : 'none', outboundColor: '#2dd4bf' },
        },
      ],
    };

    return {
      scene,
      hud: [
        { label: 'ลำดับอัปเดต', value: deleteAfterWrite ? 'DB -> DEL' : 'ค้าง Stale', tone: deleteAfterWrite ? 'hit' : 'fault' },
        { label: 'ความตรงค่า', value: deleteAfterWrite ? 'ใกล้เคียงมาก' : 'ราคาเพี้ยน!', tone: deleteAfterWrite ? 'hit' : 'fault' },
        { label: 'กัน Race', value: 'ตั้ง TTL เสมอ', tone: 'flow' },
        { label: 'ความเสี่ยง', value: deleteAfterWrite ? 'ต่ำ (Residual)' : 'สูงมาก!', tone: deleteAfterWrite ? 'hit' : 'fault' },
      ],
      captionTh: deleteAfterWrite
        ? 'Write DB แล้วค่อย DEL Cache (ไม่ใช่ SET ทับ) ช่วยลดโอกาสที่คำขอ 2 เส้นเขียนทับกันมั่ว แต่ยังมี Residual Race เล็กๆ ได้ จึงต้องตั้ง TTL เป็นตาข่ายนิรภัยเสมอ!'
        : 'ถ้าอัปเดต DB แล้วลืม Invalidate หรือเผลอสั่ง DEL ก่อนเขียน DB คนที่เข้ามาอ่านเสี้ยววินาทีนั้นจะเอาข้อมูลเก่ากลับไปยัดใส่ Cache ค้างยาว!',
      codeSnippet: {
        language: 'ts',
        caption: 'เขียน DB ให้เสร็จก่อน แล้วค่อย DEL Cache (พร้อม TTL เสมอ)',
        code: `await db.products.update({ where: { id }, data: { price: 790 } });
// ลบทิ้งให้คนถัดไปดึงสดใหม่ ดีกว่าเอาค่าไป SET ทับแข่งกับ Request อื่น
await redis.del(\`product:\${id}\`);`,
      },
    };
  }

  if (mode === 'stampede_storm') {
    const dbLoad = rps;
    const scene: DioramaSceneSpec = {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพภัยพิบัติ Cache Stampede เมื่อ Hot Key หมดอายุพร้อมกันแล้วคำขอทั้งหมดทะลุลง DB',
      nodes: [
        {
          id: 'crowd',
          x: 125,
          y: 230,
          kind: 'tower',
          color: 'rose',
          label: 'ทราฟฟิกถล่มพร้อมกัน',
          sublabel: `${rps} req/s -> Hot Key`,
          badge: 'Thundering Herd!',
          badgeTone: 'fault',
          visible: true,
          fault: true,
        },
        {
          id: 'redis',
          x: 385,
          y: 230,
          kind: 'bucket',
          color: 'rose',
          label: 'Redis (เพิ่งหมด TTL!)',
          sublabel: 'promo:flash -> EXPIRED',
          badge: 'MISS พร้อมกันหมด!',
          badgeTone: 'fault',
          metaSlots: ['EXPIRED', '0 HIT'],
          visible: true,
          fault: true,
        },
        {
          id: 'db',
          x: 650,
          y: 230,
          kind: 'database',
          color: 'rose',
          label: 'Primary DB (ล่ม!)',
          sublabel: `โดนยิง ${dbLoad} query ซ้ำๆ`,
          badge: 'CPU 100% / 503!',
          badgeTone: 'fault',
          metaSlots: ['CPU:100%', 'LOCKED'],
          visible: true,
          fault: true,
        },
      ],
      links: [
        {
          id: 'crowd-redis',
          from: { x: 188, y: 230 },
          to: { x: 322, y: 230 },
          visible: true,
          color: 'rose',
          label: `${rps} req ถามคีย์เดียวกัน`,
          labelTone: 'fault',
          fault: true,
          packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.7 },
        },
        {
          id: 'redis-db',
          from: { x: 448, y: 230 },
          to: { x: 588, y: 230 },
          visible: true,
          color: 'rose',
          label: `ทะลุลง DB ทั้ง ${dbLoad} เส้น!`,
          labelTone: 'fault',
          fault: true,
          packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.9 },
        },
      ],
    };

    return {
      scene,
      hud: [
        { label: 'โหลดเข้ามา', value: `${rps} req/s`, tone: 'warn' },
        { label: 'Query ลง DB', value: `${dbLoad} ครั้ง!`, tone: 'fault' },
        { label: 'สถานะ DB', value: 'CPU 100% ล่ม', tone: 'fault' },
        { label: 'ปัญหาที่เกิด', value: 'Stampede', tone: 'fault' },
      ],
      captionTh: `Cache Stampede (Thundering Herd): ทันทีที่ Hot Key หมดอายุ คำขอทั้ง ${rps} เส้นเห็น Cache Miss พร้อมกันแล้วแห่กันทะลุลงไปยิง Query เดียวกันใส่ DB จนฐานข้อมูลน็อก!`,
      codeSnippet: {
        language: 'ts',
        caption: 'จุดพัง: ปล่อยให้ทั้ง 1,000 คำขอที่ Miss วิ่งไปยิง DB พร้อมกันหมด',
        code: `// ถ้าไม่มี Lock / Singleflight และทุก Key หมดอายุพร้อมกัน
const v = await redis.get('flash_sale_home');
if (!v) {
  // 1,000 Requests เข้ามาบรรทัดนี้พร้อมกัน -> DB ล่มทันที!
  const rows = await db.query('SELECT ... HEAVY JOIN ...');
}`,
      },
    };
  }

  // singleflight_jitter
  const jitterOn = toggleOn;
  const dbQueries = 1;
  const scene: DioramaSceneSpec = {
    viewBox: [38, 30, 730, 390],
    ariaLabel: 'แผนภาพการกัน Cache Stampede และ Avalanche ด้วย Singleflight Coalescing และ TTL Jitter',
    nodes: [
      {
        id: 'crowd',
        x: 120,
        y: 230,
        kind: 'tower',
        color: 'blue',
        label: 'ทราฟฟิกถล่ม',
        sublabel: `${rps} req/s`,
        badge: 'รวมคำขอซ้ำ',
        badgeTone: 'neutral',
        visible: true,
      },
      {
        id: 'guard',
        x: 375,
        y: 230,
        kind: 'shield',
        color: 'teal',
        label: 'Singleflight + Jitter',
        sublabel: jitterOn ? 'TTL = 300s + สุ่ม 0–60s' : 'ยุบเหลือ 1 Flight',
        badge: 'ส่งตัวแทนแค่ 1 เส้น!',
        badgeTone: 'teal',
        metaSlots: jitterOn ? ['1-FLIGHT', '+JITTER'] : ['1-FLIGHT', 'WAIT'],
        visible: true,
        highlight: true,
      },
      {
        id: 'db',
        x: 645,
        y: 230,
        kind: 'database',
        color: 'emerald',
        label: 'Primary DB (ชิลมาก)',
        sublabel: 'โดนยิงแค่ 1 Query!',
        badge: 'CPU 12% ปกติ',
        badgeTone: 'teal',
        metaSlots: ['Q:1', 'HEALTHY'],
        visible: true,
      },
    ],
    links: [
      {
        id: 'crowd-guard',
        from: { x: 182, y: 230 },
        to: { x: 312, y: 230 },
        visible: true,
        color: 'blue',
        label: `${rps - 1} เส้นรอรับผลร่วม`,
        labelTone: 'neutral',
        packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf' },
      },
      {
        id: 'guard-db',
        from: { x: 438, y: 230 },
        to: { x: 582, y: 230 },
        visible: true,
        color: 'teal',
        label: 'ตัวแทน 1 Query เท่านั้น',
        labelTone: 'teal',
        packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399' },
      },
    ],
  };

  return {
    scene,
    hud: [
      { label: 'โหลดเข้ามา', value: `${rps} req/s`, tone: 'flow' },
      { label: 'Query ลง DB', value: `${dbQueries} ครั้ง!`, tone: 'hit' },
      { label: 'กันล่มพร้อม', value: jitterOn ? 'TTL + Jitter' : 'เปิด Jitter ได้', tone: jitterOn ? 'hit' : 'warn' },
      { label: 'สถานะ DB', value: 'ปลอดภัย 100%', tone: 'hit' },
    ],
    captionTh: `Singleflight + TTL Jitter: แม้มีคำขอเข้ามาพร้อมกัน ${rps} เส้นตอน Cache หมดอายุ ระบบจะส่งตัวแทนแค่ 1 เส้นลงไปดึง DB ที่เหลือรอแชร์ผล แถมสุ่มบวก TTL Jitter กันคีย์หมดอายุพร้อมกันทั้งระบบ!`,
    codeSnippet: {
      language: 'ts',
      caption: 'Singleflight (Request Coalescing) + สุ่ม TTL Jitter กัน Avalanche',
      code: `const inflight = new Map<string, Promise<unknown>>();
async function getWithSingleflight(key: string) {
  if (inflight.has(key)) return inflight.get(key)!; // รอรับผลจากตัวแทนเส้นแรก
  const work = fetchFromDbAndSetCache(key, 300 + Math.floor(Math.random() * 60))
    .finally(() => inflight.delete(key));
  inflight.set(key, work);
  return work;
}`,
    },
  };
}
