import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';
import type { DioramaLinkSpec, DioramaNodeSpec } from '@/components/diorama/types';

export type RenderingMode = 'csr' | 'ssr' | 'ssg' | 'islands';

export interface RenderingModeParams {
  mode: RenderingMode;
  sliderValue: number; // JS bundle KB: 50..600
  toggleOn: boolean; // false = HTML matches, true = Hydration Mismatch
  stepIdx: number;
}

export interface RenderingModeMetrics {
  ttfbMs: number;
  fcpMs: number;
  ttiMs: number;
  hydrationGapMs: number;
  shippedJsKb: number;
  mismatchFault: boolean;
}

export function computeRenderingMetrics(
  mode: RenderingMode,
  bundleKb: number,
  mismatchOn: boolean
): RenderingModeMetrics {
  const kb = Math.max(50, Math.min(600, bundleKb));
  const jsParseMs = Math.round(kb * 1.35);

  if (mode === 'csr') {
    const ttfbMs = 45;
    const fcpMs = ttfbMs + jsParseMs + 280; // blank screen until JS downloads + fetches API
    const ttiMs = fcpMs + 90;
    return {
      ttfbMs,
      fcpMs,
      ttiMs,
      hydrationGapMs: 0,
      shippedJsKb: kb,
      mismatchFault: false,
    };
  }

  if (mode === 'ssr') {
    const ttfbMs = 260; // server queries DB + renders HTML
    const fcpMs = ttfbMs + 90;
    const extraMismatch = mismatchOn ? 240 : 0;
    const hydrationGapMs = jsParseMs + extraMismatch;
    return {
      ttfbMs,
      fcpMs,
      ttiMs: fcpMs + hydrationGapMs,
      hydrationGapMs,
      shippedJsKb: kb,
      mismatchFault: mismatchOn,
    };
  }

  if (mode === 'ssg') {
    const ttfbMs = 35; // CDN edge cache hit
    const fcpMs = ttfbMs + 75;
    const extraMismatch = mismatchOn ? 210 : 0;
    const hydrationGapMs = jsParseMs + extraMismatch;
    return {
      ttfbMs,
      fcpMs,
      ttiMs: fcpMs + hydrationGapMs,
      hydrationGapMs,
      shippedJsKb: kb,
      mismatchFault: mismatchOn,
    };
  }

  // islands (partial hydration: ships ~18% of JS only for interactive widgets)
  const islandKb = Math.max(18, Math.round(kb * 0.18));
  const islandParseMs = Math.round(islandKb * 1.35);
  const ttfbMs = 45;
  const fcpMs = ttfbMs + 75;
  const extraMismatch = mismatchOn ? 110 : 0;
  const hydrationGapMs = islandParseMs + extraMismatch;
  return {
    ttfbMs,
    fcpMs,
    ttiMs: fcpMs + hydrationGapMs,
    hydrationGapMs,
    shippedJsKb: islandKb,
    mismatchFault: mismatchOn,
  };
}

export function simulateRenderingMode({
  mode,
  sliderValue,
  toggleOn,
}: RenderingModeParams): StudioSimOutput {
  const kb = Math.max(50, Math.min(600, sliderValue || 250));
  const m = computeRenderingMetrics(mode, kb, toggleOn);
  const isCsr = mode === 'csr';
  const isSsr = mode === 'ssr';
  const isSsg = mode === 'ssg';
  const isIslands = mode === 'islands';
  const hasGapWarn = m.hydrationGapMs >= 300;

  const nodes: DioramaNodeSpec[] = [
    {
      id: 'client',
      x: 145,
      y: 235,
      kind: 'laptop',
      color: m.mismatchFault ? 'rose' : isCsr ? 'amber' : isIslands ? 'teal' : 'blue',
      label: 'Browser Client',
      sublabel: m.mismatchFault
        ? 'DOM ไม่ตรง! Re-render ใหม่'
        : isCsr
          ? 'รอโหลด JS ค่อยวาดจอ'
          : isIslands
            ? 'Hydrate เฉพาะชิ้นโต้ตอบ'
            : `รอ Hydrate ${m.hydrationGapMs}ms`,
      badge: m.mismatchFault
        ? 'Mismatch!'
        : isCsr
          ? 'จอขาวนาน'
          : hasGapWarn
            ? 'กดไม่ติดช่วง Gap'
            : 'พร้อมกดไว',
      badgeTone: m.mismatchFault ? 'fault' : isCsr || hasGapWarn ? 'amber' : 'teal',
      visible: true,
      fault: m.mismatchFault,
    },
    {
      id: 'cdn',
      x: 345,
      y: 145,
      kind: 'tower',
      color: isSsg || isIslands ? 'teal' : isCsr ? 'amber' : 'slate',
      label: 'CDN / Edge',
      sublabel: isSsg || isIslands ? 'ส่ง HTML สำเร็จรูป' : isCsr ? 'ส่ง HTML ว่าง + JS' : 'ส่งผ่านไป App Server',
      badge: isSsg || isIslands ? 'Cache HIT' : isCsr ? 'JS Bundle' : 'Dynamic',
      badgeTone: isSsg || isIslands ? 'teal' : isCsr ? 'amber' : 'neutral',
      visible: true,
      dimmed: isSsr,
    },
    {
      id: 'payload',
      x: 345,
      y: 325,
      kind: 'doc',
      color: m.mismatchFault ? 'rose' : isIslands ? 'teal' : 'violet',
      label: 'HTML + JS Payload',
      sublabel: `ส่ง JS จริง ${m.shippedJsKb} KB`,
      badge: isIslands ? 'Partial JS' : isCsr ? 'Empty Shell' : 'Full HTML',
      badgeTone: m.mismatchFault ? 'fault' : isIslands ? 'teal' : 'violet',
      visible: true,
      fault: m.mismatchFault,
      metaSlots: isCsr
        ? ['<div/>', `${m.shippedJsKb}KB`]
        : isIslands
          ? ['HTML', `${m.shippedJsKb}KB`]
          : ['HTML', `${m.shippedJsKb}KB`],
    },
    {
      id: 'server',
      x: 540,
      y: 195,
      kind: 'server',
      color: isSsr ? 'blue' : isCsr ? 'amber' : 'slate',
      label: 'App Server',
      sublabel: isSsr ? 'ประกอบ HTML ทุกรอบ' : isCsr ? 'ตอบ JSON API ทีหลัง' : 'Build ล่วงหน้าแล้ว',
      badge: isSsr ? 'Render/Req' : isCsr ? 'API Only' : 'Build Time',
      badgeTone: isSsr ? 'teal' : isCsr ? 'amber' : 'neutral',
      visible: true,
      dimmed: isSsg || isIslands,
    },
    {
      id: 'db',
      x: 675,
      y: 285,
      kind: 'database',
      color: isSsr || isCsr ? 'amber' : 'slate',
      label: 'Database',
      sublabel: isSsg || isIslands ? 'ดึงตอน Build เท่านั้น' : 'ดึงข้อมูลสดตอนเปิดหน้า',
      badge: isSsg || isIslands ? '0 Runtime' : 'Live Query',
      badgeTone: isSsg || isIslands ? 'teal' : 'amber',
      visible: true,
      dimmed: isSsg || isIslands,
    },
  ];

  const links: DioramaLinkSpec[] = [
    {
      id: 'client-cdn',
      from: { x: 200, y: 205 },
      to: { x: 295, y: 162 },
      visible: true,
      color: isSsg || isIslands ? 'teal' : 'blue',
      label: `TTFB ${m.ttfbMs}ms`,
      labelTone: m.ttfbMs <= 60 ? 'teal' : 'amber',
      packet: {
        mode: 'bounce',
        outboundColor: '#38bdf8',
        returnColor: '#2dd4bf',
      },
    },
    {
      id: 'cdn-server',
      from: { x: 400, y: 158 },
      to: { x: 492, y: 185 },
      visible: true,
      color: isSsr ? 'blue' : 'slate',
      dashed: isSsg || isIslands,
      dimmed: isSsg || isIslands,
      label: isSsr ? 'SSR HTML' : isCsr ? 'API Fetch' : 'Static',
      labelTone: isSsr ? 'teal' : 'neutral',
      packet: {
        mode: isSsr || isCsr ? 'bounce' : 'none',
        outboundColor: '#f59e0b',
        returnColor: '#38bdf8',
      },
    },
    {
      id: 'server-db',
      from: { x: 585, y: 225 },
      to: { x: 632, y: 262 },
      visible: true,
      color: isSsr || isCsr ? 'amber' : 'slate',
      dashed: isSsg || isIslands,
      dimmed: isSsg || isIslands,
      packet: {
        mode: isSsr || isCsr ? 'bounce' : 'none',
        outboundColor: '#f59e0b',
        returnColor: '#2dd4bf',
      },
    },
    {
      id: 'payload-client',
      from: { x: 292, y: 312 },
      to: { x: 195, y: 265 },
      visible: true,
      color: m.mismatchFault ? 'rose' : isIslands ? 'teal' : 'violet',
      fault: m.mismatchFault,
      label: m.mismatchFault ? 'Hydration Error!' : `Hydrate ${m.shippedJsKb}KB`,
      labelTone: m.mismatchFault ? 'fault' : isIslands ? 'teal' : 'violet',
      packet: {
        mode: 'forward',
        outboundColor: m.mismatchFault ? '#fb7185' : isIslands ? '#2dd4bf' : '#a78bfa',
      },
    },
  ];

  const captionByMode: Record<RenderingMode, string> = {
    csr: `CSR ส่ง HTML ว่างก่อน ต้องรอโหลดและรัน JS ${m.shippedJsKb} KB + ยิง API กว่าจะเห็นภาพ (FCP ${m.fcpMs} ms)`,
    ssr: m.mismatchFault
      ? `SSR ส่ง HTML มาให้เห็นไว (FCP ${m.fcpMs} ms) แต่ค่า Server/Client ไม่ตรงกัน เกิด Hydration Mismatch จนต้องรื้อ DOM วาดใหม่!`
      : `SSR เห็นเนื้อหาไว (FCP ${m.fcpMs} ms) แต่ต้องรอ Hydrate JS ${m.shippedJsKb} KB อีก ${m.hydrationGapMs} ms กว่าปุ่มจะกดติดจริง`,
    ssg: m.mismatchFault
      ? `SSG ส่งจาก CDN ไวมาก (TTFB ${m.ttfbMs} ms) แต่ถ้าโค้ด Client สร้างค่าไม่ตรงกับ HTML ที่ Build ไว้ จะเกิด Hydration Mismatch ทันที`
      : `SSG สร้าง HTML รอไว้บน CDN ทำให้ TTFB ต่ำสุด (${m.ttfbMs} ms) แต่ถ้าหน้าเว็บ Hydrate JS ทั้งหน้าก็ยังมี Gap ${m.hydrationGapMs} ms`,
    islands: `Islands ส่ง HTML ไวจาก Edge และส่ง JS แค่ ${m.shippedJsKb} KB เฉพาะชิ้นที่โต้ตอบได้ ลดเวลา Hydration Gap เหลือแค่ ${m.hydrationGapMs} ms`,
  };

  const codeByMode: Record<RenderingMode, { caption: string; code: string }> = {
    csr: {
      caption: 'CSR — หน้าเว็บว่างจนกว่า JS และ API จะโหลดเสร็จ',
      code: `// index.html ส่งมาแค่เปลือกว่าง
<div id="root"></div>
<script src="/bundle.js"></script>
// ผู้ใช้เห็นจอขาวจนกว่า JS จะดาวน์โหลด + fetch('/api/products') เสร็จ`,
    },
    ssr: {
      caption: m.mismatchFault
        ? 'Hydration Mismatch — ห้ามใช้ค่าที่เปลี่ยนตามเครื่อง/เวลาตอน Render ครั้งแรก'
        : 'SSR + Hydration — ส่ง HTML จาก Server แล้วค่อยผูก Event บน Client',
      code: m.mismatchFault
        ? `// พัง: Server กับ Client ได้เวลาไม่ตรงกัน -> Hydration Mismatch!
export function Clock() {
  return <span>{new Date().toLocaleTimeString()}</span>;
}
// แก้: แสดง placeholder ก่อน แล้วค่อยอัปเดตใน useEffect ฝั่ง Client`
        : `// Server ส่ง HTML เต็มหน้ามาให้เห็นไว (FCP ต่ำ)
// จากนั้น Client โหลด JS มาทำ Hydration ผูก onClick ให้ปุ่มกดได้ (TTI)`,
    },
    ssg: {
      caption: 'SSG — Build HTML ล่วงหน้าแล้วแคชไว้ที่ CDN Edge',
      code: `// รันตอน Build ครั้งเดียว -> ได้ไฟล์ HTML พร้อมเสิร์ฟจาก CDN (TTFB ~35ms)
export async function getStaticProps() {
  const posts = await fetchDocs();
  return { props: { posts } };
}`,
    },
    islands: {
      caption: 'Islands Architecture — ส่ง JS เฉพาะชิ้นที่มีการโต้ตอบ',
      code: `<!-- เนื้อหา 85% เป็น Static HTML 0 KB JS -->
<ArticleContent />
<!-- Hydrate เฉพาะ Interactive Island เมื่อเลื่อนมาเห็น -->
<InteractiveStudio client:visible />`,
    },
  };

  return {
    scene: {
      viewBox: [38, 30, 730, 390],
      ariaLabel: `จำลองโหมดเรนเดอร์เว็บ ${mode}`,
      nodes,
      links,
    },
    hud: [
      {
        label: 'TTFB',
        value: `${m.ttfbMs} ms`,
        tone: m.ttfbMs <= 60 ? 'hit' : m.ttfbMs <= 180 ? 'warn' : 'fault',
      },
      {
        label: 'FCP เห็นจอ',
        value: `${m.fcpMs} ms`,
        tone: m.fcpMs <= 250 ? 'hit' : m.fcpMs <= 450 ? 'warn' : 'fault',
      },
      {
        label: 'TTI กดได้',
        value: `${m.ttiMs} ms`,
        tone: m.ttiMs <= 320 ? 'hit' : m.ttiMs <= 650 ? 'warn' : 'fault',
      },
      {
        label: 'JS ที่ส่ง',
        value: `${m.shippedJsKb} KB`,
        tone: m.shippedJsKb <= 80 ? 'hit' : m.shippedJsKb <= 260 ? 'warn' : 'fault',
      },
    ],
    captionTh: captionByMode[mode],
    codeSnippet: {
      language: 'ts',
      caption: codeByMode[mode].caption,
      code: codeByMode[mode].code,
    },
  };
}
