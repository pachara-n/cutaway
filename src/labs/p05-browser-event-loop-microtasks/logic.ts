import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';
import type { DioramaLinkSpec, DioramaNodeSpec } from '@/components/diorama/types';

export type EventLoopMode = 'normal' | 'microtask_starve' | 'long_task' | 'chunked';

export interface EventLoopParams {
  mode: EventLoopMode;
  sliderValue: number; // task load in ms: 10..240
  toggleOn: boolean; // false = Browser, true = Node.js libuv
  stepIdx: number;
}

export interface EventLoopMetrics {
  inpMs: number;
  microDrained: number;
  renderBlocked: boolean;
  frameState: string;
}

export function computeEventLoopMetrics(
  mode: EventLoopMode,
  taskLoadMs: number
): EventLoopMetrics {
  const load = Math.max(10, Math.min(240, taskLoadMs));

  if (mode === 'normal') {
    return {
      inpMs: +(8 + load * 0.12).toFixed(0),
      microDrained: 3,
      renderBlocked: false,
      frameState: '60 FPS',
    };
  }
  if (mode === 'microtask_starve') {
    return {
      inpMs: +(420 + load * 4.5).toFixed(0),
      microDrained: 999,
      renderBlocked: true,
      frameState: 'Frozen',
    };
  }
  if (mode === 'long_task') {
    const inp = Math.round(load * 1.45 + 35);
    return {
      inpMs: inp,
      microDrained: 2,
      renderBlocked: inp > 50,
      frameState: inp > 50 ? 'Long Task' : 'OK',
    };
  }
  // chunked
  const chunkMs = Math.min(16, Math.max(6, Math.round(load / 8)));
  return {
    inpMs: chunkMs + 10,
    microDrained: 2,
    renderBlocked: false,
    frameState: '60 FPS',
  };
}

export function simulateEventLoop({
  mode,
  sliderValue,
  toggleOn,
}: EventLoopParams): StudioSimOutput {
  const load = Math.max(10, Math.min(240, sliderValue || 120));
  const m = computeEventLoopMetrics(mode, load);
  const isNode = toggleOn;
  const isStarve = mode === 'microtask_starve';
  const isLong = mode === 'long_task';
  const isChunked = mode === 'chunked';

  const nodes: DioramaNodeSpec[] = [
    {
      id: 'callstack',
      x: 155,
      y: 235,
      kind: 'stack',
      color: isLong ? 'rose' : 'blue',
      label: 'Call Stack',
      sublabel: isLong ? `บล็อกนาน ${load}ms` : 'รันโค้ด Sync ทีละเฟรม',
      badge: isLong ? 'Blocked!' : isChunked ? 'Yield 12ms' : '1 Thread',
      badgeTone: isLong ? 'fault' : isChunked ? 'teal' : 'neutral',
      visible: true,
      fault: isLong,
      metaSlots: isLong
        ? ['main()', 'heavy()', 'loop...']
        : isChunked
          ? ['chunk()', 'yield()']
          : ['main()', 'fn()'],
    },
    {
      id: 'micro-q',
      x: 375,
      y: 135,
      kind: 'queue',
      color: isStarve ? 'rose' : 'amber',
      label: isNode ? 'nextTick + Micro' : 'Microtask Queue',
      sublabel: isStarve ? 'คิวเติมเองไม่หยุด!' : 'เคลียร์หมดก่อนวาดจอ',
      badge: isStarve ? 'Starvation!' : 'Priority 1',
      badgeTone: isStarve ? 'fault' : 'amber',
      visible: true,
      fault: isStarve,
      metaSlots: isStarve
        ? ['P1', 'P2', 'P3', 'P∞']
        : isNode
          ? ['tick', 'P1', 'P2']
          : ['P1', 'P2', 'obs'],
    },
    {
      id: 'macro-q',
      x: 375,
      y: 325,
      kind: 'queue',
      color: isStarve || isLong ? 'slate' : 'violet',
      label: isNode ? 'Timers & I/O Q' : 'Macrotask Queue',
      sublabel: isStarve || isLong ? 'รอคิวจนผู้ใช้หงุดหงิด' : 'หยิบทีละ 1 งานต่อรอบ',
      badge: isStarve || isLong ? 'Waiting...' : '1 / Turn',
      badgeTone: isStarve || isLong ? 'fault' : 'violet',
      visible: true,
      dimmed: isStarve,
      metaSlots: isNode ? ['tmr', 'io', 'chk'] : ['clk', 'tmr', 'msg'],
    },
    {
      id: 'render-out',
      x: 625,
      y: 230,
      kind: isNode ? 'server' : 'laptop',
      color: m.renderBlocked ? 'rose' : 'teal',
      label: isNode ? 'libuv Poll Phase' : 'rAF + Render',
      sublabel: isNode ? 'รับ Socket / Disk I/O' : 'วาดจอ 16.6ms & รับคลิก',
      badge: m.renderBlocked ? (isNode ? 'I/O Lag' : 'จอค้าง!') : isNode ? 'I/O Ready' : 'ลื่น 60 FPS',
      badgeTone: m.renderBlocked ? 'fault' : 'teal',
      visible: true,
      fault: m.renderBlocked,
    },
  ];

  const links: DioramaLinkSpec[] = [
    {
      id: 'micro-to-stack',
      from: { x: 315, y: 155 },
      to: { x: 205, y: 205 },
      visible: true,
      color: isStarve ? 'rose' : 'amber',
      label: isStarve ? 'วนไม่จบ!' : 'Drain หมดคิว',
      labelTone: isStarve ? 'fault' : 'amber',
      fault: isStarve,
      packet: {
        mode: isStarve ? 'bounce' : 'forward',
        outboundColor: isStarve ? '#fb7185' : '#f59e0b',
        returnColor: '#fb7185',
        speed: isStarve ? 1.6 : 1,
      },
    },
    {
      id: 'macro-to-stack',
      from: { x: 315, y: 310 },
      to: { x: 205, y: 265 },
      visible: true,
      color: isStarve ? 'slate' : 'violet',
      dashed: isStarve || isLong,
      dimmed: isStarve || isLong,
      label: isChunked ? 'Yield คืนคิว' : 'Macrotask',
      labelTone: isChunked ? 'teal' : 'violet',
      packet: {
        mode: isStarve || isLong ? 'none' : 'forward',
        outboundColor: '#a78bfa',
      },
    },
    {
      id: 'stack-to-render',
      from: { x: 440, y: 165 },
      to: { x: 575, y: 215 },
      visible: true,
      color: m.renderBlocked ? 'rose' : 'teal',
      dashed: m.renderBlocked,
      fault: m.renderBlocked,
      label: m.renderBlocked ? 'ไปไม่ถึง Render' : isNode ? 'เข้า libuv Phase' : 'rAF → Paint',
      labelTone: m.renderBlocked ? 'fault' : 'teal',
      packet: {
        mode: m.renderBlocked ? 'none' : 'forward',
        outboundColor: '#2dd4bf',
      },
    },
  ];

  const captionByMode: Record<EventLoopMode, string> = {
    normal: isNode
      ? 'Node.js เคลียร์ process.nextTick และ Promise Microtask ให้เกลี้ยงก่อนขยับไปเฟส Timers/Poll ของ libuv'
      : 'ลำดับเป๊ะ: Call Stack ว่าง → ล้าง Microtask ทั้งคิว → รัน rAF และวาดหน้าจอ → ค่อยหยิบ Macrotask ถัดไป',
    microtask_starve:
      'Microtask ที่คอยต่อคิว Promise ซ้ำไม่รู้จบทำให้ Event Loop ไม่เคยหลุดไปถึงขั้นวาดหน้าจอหรือรับคลิก เว็บค้างสนิท!',
    long_task: `งาน Sync ชิ้นเดียวยึด Call Stack ยาว ${load} ms เกินเกณฑ์ 50 ms ทำให้คลิกผู้ใช้ต้องรอจนค่า INP พุ่งเป็น ${m.inpMs} ms`,
    chunked: `แบ่งงาน ${load} ms เป็นก้อนเล็กแล้ว Yield คืนคิวให้เบราว์เซอร์แทรกวาดจอและรับคลิกได้ ค่า INP ลดเหลือ ${m.inpMs} ms`,
  };

  const codeByMode: Record<EventLoopMode, { caption: string; code: string }> = {
    normal: {
      caption: 'ลำดับพิมพ์จริง: Sync → Microtask → rAF → Macrotask',
      code: `console.log('1: sync');
setTimeout(() => console.log('4: macrotask'), 0);
requestAnimationFrame(() => console.log('3: rAF before paint'));
Promise.resolve().then(() => console.log('2: microtask'));`,
    },
    microtask_starve: {
      caption: 'Microtask Starvation — วนคิว Promise จนเบราว์เซอร์วาดจอไม่ได้',
      code: `// อันตราย: คิว Microtask ไม่มีวันว่าง!
function loopForever() {
  Promise.resolve().then(loopForever);
}
loopForever(); // ปุ่มกดไม่ติด + rAF ไม่เคยถูกรัน`,
    },
    long_task: {
      caption: 'Long Task (> 50ms) — บล็อก Main Thread จน INP แดง',
      code: `// พัง: ประมวลผล 50,000 แถวรวดเดียวบน Main Thread
function filterHeavy(rows: Item[]) {
  return rows.map(expensiveFormat); // กินเวลา 160ms+ ค้างทั้งแท็บ
}`,
    },
    chunked: {
      caption: 'Yielding / Chunking — คืนเวลาให้เบราว์เซอร์รับคลิกและวาดจอ',
      code: `// ดี: แบ่งทำทีละก้อนแล้วคืนคิวให้ Event Loop หายใจ
async function processInChunks(items: Item[]) {
  for (let i = 0; i < items.length; i += 200) {
    handleBatch(items.slice(i, i + 200));
    await new Promise((r) => setTimeout(r, 0)); // yield macrotask
  }
}`,
    },
  };

  return {
    scene: {
      viewBox: [38, 30, 730, 390],
      ariaLabel: `จำลอง Event Loop โหมด ${mode}`,
      nodes,
      links,
    },
    hud: [
      {
        label: 'ค่า INP',
        value: `${m.inpMs} ms`,
        tone: m.inpMs > 200 ? 'fault' : m.inpMs > 50 ? 'warn' : 'hit',
      },
      {
        label: 'สถานะจอ',
        value: m.frameState,
        tone: m.renderBlocked ? 'fault' : 'hit',
      },
      {
        label: 'Microtask',
        value: isStarve ? '∞ วนซ้ำ' : `${m.microDrained} งาน`,
        tone: isStarve ? 'fault' : 'flow',
      },
      {
        label: 'โหมดรัน',
        value: isNode ? 'Node libuv' : 'Browser',
        tone: 'flow',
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
