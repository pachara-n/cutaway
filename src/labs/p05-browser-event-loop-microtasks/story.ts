import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function loopNodes(opts?: {
  stackColor?: DioramaNodeSpec['color'];
  stackBadge?: string;
  stackBadgeTone?: DioramaNodeSpec['badgeTone'];
  stackFault?: boolean;
  stackSlots?: string[];
  microColor?: DioramaNodeSpec['color'];
  microBadge?: string;
  microBadgeTone?: DioramaNodeSpec['badgeTone'];
  microFault?: boolean;
  microSlots?: string[];
  renderColor?: DioramaNodeSpec['color'];
  renderBadge?: string;
  renderBadgeTone?: DioramaNodeSpec['badgeTone'];
  renderDim?: boolean;
  renderFault?: boolean;
  macroColor?: DioramaNodeSpec['color'];
  macroBadge?: string;
  macroBadgeTone?: DioramaNodeSpec['badgeTone'];
  macroSlots?: string[];
}): DioramaNodeSpec[] {
  return [
    {
      id: 'stack',
      x: 135,
      y: 255,
      kind: 'stack',
      color: opts?.stackColor ?? 'blue',
      label: 'Call Stack',
      sublabel: 'โค้ด Sync',
      badge: opts?.stackBadge,
      badgeTone: opts?.stackBadgeTone,
      fault: opts?.stackFault,
      metaSlots: opts?.stackSlots,
      visible: true,
    },
    {
      id: 'micro',
      x: 375,
      y: 68,
      kind: 'queue',
      color: opts?.microColor ?? 'amber',
      label: 'Microtask Queue',
      sublabel: 'Promise.then',
      badge: opts?.microBadge,
      badgeTone: opts?.microBadgeTone,
      fault: opts?.microFault,
      metaSlots: opts?.microSlots,
      visible: true,
    },
    {
      id: 'render',
      x: 375,
      y: 255,
      kind: 'cpu',
      color: opts?.renderColor ?? 'teal',
      label: 'rAF + Render',
      sublabel: 'วาดเฟรมขึ้นจอ',
      badge: opts?.renderBadge,
      badgeTone: opts?.renderBadgeTone,
      dimmed: opts?.renderDim,
      fault: opts?.renderFault,
      visible: true,
    },
    {
      id: 'macro',
      x: 620,
      y: 255,
      kind: 'queue',
      color: opts?.macroColor ?? 'violet',
      label: 'Macrotask Queue',
      sublabel: 'setTimeout / click',
      badge: opts?.macroBadge,
      badgeTone: opts?.macroBadgeTone,
      metaSlots: opts?.macroSlots,
      visible: true,
    },
  ];
}

export function renderEventLoopStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'main_thread':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'เบราว์เซอร์ทำงาน JS รับคลิก และวาดหน้าจอบน Main Thread เส้นเดียว',
          nodes: loopNodes({
            stackColor: 'teal',
            stackBadge: '1 Thread',
            stackBadgeTone: 'teal',
            microColor: 'amber',
            renderColor: 'teal',
            macroColor: 'violet',
          }),
          links: [
            { id: 's-r', from: { x: 198, y: 255 }, to: { x: 312, y: 255 }, visible: true, color: 'teal', packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 } },
            { id: 'r-m', from: { x: 438, y: 255 }, to: { x: 557, y: 255 }, visible: true, color: 'violet', packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 1.0 } },
            { id: 'r-mi', from: { x: 375, y: 202 }, to: { x: 375, y: 148 }, visible: true, color: 'amber', packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 1.0 } },
          ],
        },
        hud: [
          { label: 'เธรดหลัก', value: '1 Thread', tone: 'flow', icon: 'cpu' },
          { label: 'หน้าที่', value: 'JS + UI + คลิก', tone: 'warn', icon: 'zap' },
          { label: 'จังหวะจอ', value: '16.6 ms', tone: 'flow', icon: 'clock' },
        ],
        noteCard: {
          id: 'el-main',
          icon: 'flag',
          title: 'Main Thread ทำทีละอย่าง',
          rows: [
            { label: 'รัน JavaScript', value: 'คิวเดียวกัน', accent: 'amber' },
            { label: 'รับคลิก + วาดหน้าจอ', value: 'คิวเดียวกัน', accent: 'teal' },
          ],
          footnote: 'ถ้า JS ยึดสายนาน หน้าเว็บจะค้างทันที',
        },
      };

    case 'long_task':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'Long Task เกิน 50 ms ยึด Call Stack ทำให้ปุ่มกดไม่ติดและค่า INP พุ่งสูง',
          nodes: loopNodes({
            stackColor: 'rose',
            stackFault: true,
            stackBadge: '180 ms!',
            stackBadgeTone: 'fault',
            stackSlots: ['heavy()'],
            renderColor: 'rose',
            renderDim: true,
            renderFault: true,
            renderBadge: 'รอค้าง!',
            renderBadgeTone: 'fault',
            macroColor: 'amber',
            macroBadge: 'คลิกค้างคิว',
            macroBadgeTone: 'fault',
            macroSlots: ['click'],
          }),
          links: [
            { id: 's-r', from: { x: 198, y: 255 }, to: { x: 312, y: 255 }, visible: true, color: 'rose', dashed: true, fault: true, label: 'บล็อกทั้งสาย!', labelTone: 'fault', packet: { mode: 'none' } },
            { id: 'r-m', from: { x: 438, y: 255 }, to: { x: 557, y: 255 }, visible: true, color: 'slate', dashed: true, dimmed: true, packet: { mode: 'none' } },
          ],
        },
        hud: [
          { label: 'Long Task', value: '180 ms (>50)', tone: 'fault', icon: 'alert' },
          { label: 'INP', value: '240 ms!', tone: 'fault', icon: 'clock' },
          { label: 'หน้าเว็บ', value: 'ค้างชั่วขณะ', tone: 'fault', icon: 'zap' },
        ],
        noteCard: {
          id: 'el-long',
          icon: 'flag',
          title: 'เกณฑ์ Long Task',
          rows: [
            { label: 'งาน > 50 ms', value: 'นับเป็น Long Task', accent: 'rose' },
            { label: 'ผลกับ INP', value: 'กดแล้วจอไม่ตอบสนอง', accent: 'rose' },
          ],
          footnote: 'ผู้ใช้รู้สึกว่าปุ่มเสียทั้งที่โค้ดยังคำนวณอยู่',
        },
      };

    case 'call_stack':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'โค้ด Sync บน Call Stack ต้องทำงานจนว่างเกลี้ยงก่อน Event Loop จะหยิบคิวอื่น',
          nodes: loopNodes({
            stackColor: 'emerald',
            stackBadge: 'อันดับ 1!',
            stackBadgeTone: 'teal',
            stackSlots: ['sync()', 'console'],
            microColor: 'slate',
            renderColor: 'slate',
            renderDim: true,
            macroColor: 'slate',
          }),
          links: [
            { id: 's-r', from: { x: 198, y: 255 }, to: { x: 312, y: 255 }, visible: true, color: 'slate', dashed: true, dimmed: true, packet: { mode: 'none' } },
          ],
        },
        hud: [
          { label: 'อันดับ 1', value: 'Call Stack', tone: 'hit', icon: 'cpu' },
          { label: 'กติกา', value: 'ทำจนว่าง', tone: 'flow', icon: 'zap' },
          { label: 'คิวอื่น', value: 'รอไปก่อน', tone: 'warn', icon: 'clock' },
        ],
        noteCard: {
          id: 'el-sync',
          icon: 'bolt',
          title: 'ลำดับแรกสุดเสมอ',
          rows: [
            { label: 'โค้ด Sync ปกติ', value: 'รันบน Call Stack', accent: 'teal' },
            { label: 'ต้องรอจน', value: 'Stack ว่างสนิท', accent: 'amber' },
          ],
          footnote: 'setTimeout(fn, 0) ก็ยังต้องรอโค้ด Sync จบก่อน',
        },
      };

    case 'microtask':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'Microtask Queue เช่น Promise.then ได้สิทธิ์ล้างหมดเกลี้ยงก่อน Render และ Macrotask',
          nodes: loopNodes({
            stackColor: 'blue',
            microColor: 'amber',
            microBadge: 'อันดับ 2 (ล้างหมด!)',
            microBadgeTone: 'amber',
            microSlots: ['then()', 'micro'],
            renderColor: 'slate',
            renderDim: true,
            macroColor: 'slate',
          }),
          links: [
            { id: 'r-mi', from: { x: 375, y: 202 }, to: { x: 375, y: 148 }, visible: true, color: 'amber', label: 'ล้างจนเกลี้ยง!', labelTone: 'amber', packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fbbf24', speed: 1.3 } },
          ],
        },
        hud: [
          { label: 'อันดับ 2', value: 'Microtask', tone: 'warn', icon: 'zap' },
          { label: 'กติกา', value: 'Drain to empty', tone: 'warn', icon: 'alert' },
          { label: 'ตัวอย่าง', value: 'Promise.then', tone: 'flow', icon: 'cpu' },
        ],
        codeSnippet: {
          language: 'ts',
          caption: 'คำถามสัมภาษณ์คลาสสิก: ลำดับการพิมพ์คือ 1 → 4 → 3 → 2',
          code: `console.log('1 sync');
setTimeout(() => console.log('2 macrotask'), 0);
Promise.resolve().then(() => console.log('3 microtask'));
console.log('4 sync');
// ผลลัพธ์: 1 sync → 4 sync → 3 microtask → 2 macrotask`,
        },
      };

    case 'raf_render':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'เมื่อ Microtask ว่างแล้ว หากถึงรอบหน้าจอ เบราว์เซอร์จะรัน rAF และ Paint',
          nodes: loopNodes({
            stackColor: 'blue',
            microColor: 'slate',
            microBadge: 'ว่างแล้ว',
            microBadgeTone: 'teal',
            renderColor: 'emerald',
            renderBadge: 'อันดับ 3 (วาดจอ)',
            renderBadgeTone: 'teal',
            macroColor: 'violet',
          }),
          links: [
            { id: 's-r', from: { x: 198, y: 255 }, to: { x: 312, y: 255 }, visible: true, color: 'emerald', packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 } },
            { id: 'r-m', from: { x: 438, y: 255 }, to: { x: 557, y: 255 }, visible: true, color: 'teal', dashed: true, packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 } },
          ],
        },
        hud: [
          { label: 'อันดับ 3', value: 'rAF + Render', tone: 'hit', icon: 'clock' },
          { label: 'จังหวะ', value: 'ก่อนขึ้นจอใหม่', tone: 'hit', icon: 'zap' },
          { label: '60Hz', value: 'ทุก 16.6 ms', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'el-raf',
          icon: 'clock',
          title: 'ทำไมใช้ rAF ทำแอนิเมชัน?',
          rows: [
            { label: 'requestAnimationFrame', value: 'รันก่อน Paint พอดี', accent: 'teal' },
            { label: 'setTimeout(fn, 16)', value: 'อาจคลาดรอบจอ', accent: 'amber' },
          ],
          footnote: 'rAF ซิงก์กับจังหวะรีเฟรชจริงของจอ 60Hz/120Hz',
        },
      };

    case 'macrotask':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'Macrotask Queue หยิบมารันทีละ 1 งานต่อรอบ เพื่อให้เบราว์เซอร์มีโอกาสวาดหน้าจอ',
          nodes: loopNodes({
            stackColor: 'blue',
            microColor: 'slate',
            renderColor: 'teal',
            macroColor: 'violet',
            macroBadge: 'อันดับ 4 (ทีละ 1!)',
            macroBadgeTone: 'violet',
            macroSlots: ['t1', 't2', 'click'],
          }),
          links: [
            { id: 'r-m', from: { x: 438, y: 255 }, to: { x: 557, y: 255 }, visible: true, color: 'violet', label: 'หยิบ 1 งาน / รอบ', labelTone: 'violet', packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 1.0 } },
          ],
        },
        hud: [
          { label: 'อันดับ 4', value: 'Macrotask', tone: 'flow', icon: 'zap' },
          { label: 'ต่อ 1 รอบ', value: 'หยิบ 1 งาน', tone: 'hit', icon: 'shield' },
          { label: 'ตัวอย่าง', value: 'setTimeout', tone: 'flow', icon: 'clock' },
        ],
        noteCard: {
          id: 'el-macro',
          icon: 'bolt',
          title: 'ทำไมหยิบแค่ 1 งาน?',
          rows: [
            { label: 'จบ 1 Macrotask', value: 'เช็ก Microtask + Render', accent: 'teal' },
            { label: 'ผลดี', value: 'ไม่ปล่อยให้หน้าจอค้างยาว', accent: 'teal' },
          ],
          footnote: 'ต่างจาก Microtask ที่ต้องล้างให้หมดเกลี้ยงทีเดียว',
        },
      };

    case 'starvation':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'Microtask Starvation เกิดเมื่อ Promise.then เติมตัวเองไม่หยุดจนหน้าจอค้างสนิท',
          nodes: loopNodes({
            stackColor: 'rose',
            stackFault: true,
            microColor: 'rose',
            microFault: true,
            microBadge: 'วน ∞ ไม่ยอมว่าง!',
            microBadgeTone: 'fault',
            microSlots: ['∞', '∞', '∞'],
            renderColor: 'rose',
            renderDim: true,
            renderFault: true,
            renderBadge: 'จอค้างสนิท!',
            renderBadgeTone: 'fault',
            macroColor: 'slate',
          }),
          links: [
            { id: 'r-mi', from: { x: 375, y: 202 }, to: { x: 375, y: 148 }, visible: true, color: 'rose', fault: true, label: 'เติมตัวเองซ้ำ ∞!', labelTone: 'fault', packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185', speed: 2.0 } },
          ],
        },
        hud: [
          { label: 'อาการ', value: 'Starvation', tone: 'fault', icon: 'alert' },
          { label: 'Render', value: 'อดคิวถาวร!', tone: 'fault', icon: 'clock' },
          { label: 'คลิก', value: 'ไม่ตอบสนอง', tone: 'fault', icon: 'zap' },
        ],
        noteCard: {
          id: 'el-starve',
          icon: 'flag',
          title: 'กับดักห่อ Promise',
          rows: [
            { label: 'ห่องานหนักด้วย Promise', value: 'ยังบล็อก Render!', accent: 'rose' },
            { label: 'queueMicrotask วนซ้ำ', value: 'แท็บค้าง 100%', accent: 'rose' },
          ],
          footnote: 'async/await ไม่ได้ย้ายงานออกจาก Main Thread',
        },
      };

    case 'chunk_yield':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'แบ่งงานหนักเป็นก้อนเล็กแล้ว Yield คืนคิวหรือย้ายไป Web Worker เพื่อไม่ให้ UI ค้าง',
          nodes: [
            { id: 'chunk', x: 165, y: 250, kind: 'queue', color: 'emerald', label: '1. แบ่งเป็น Chunk', sublabel: 'ก้อนละ ~12 ms', badge: 'Yield คืนคิว', badgeTone: 'teal', metaSlots: ['12ms', '12ms'], highlight: true, visible: true },
            { id: 'render', x: 390, y: 250, kind: 'cpu', color: 'teal', label: 'แทรกวาดจอได้!', sublabel: 'คลิกตอบสนองไว', badge: 'INP < 30ms', badgeTone: 'teal', visible: true },
            { id: 'worker', x: 615, y: 250, kind: 'server', color: 'violet', label: '2. Web Worker', sublabel: 'แยกอีก Thread เลย', badge: 'งานหนักมาก', badgeTone: 'violet', visible: true },
          ],
          links: [
            { id: 'c-r', from: { x: 228, y: 250 }, to: { x: 327, y: 250 }, visible: true, color: 'emerald', packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.0 } },
            { id: 'r-w', from: { x: 453, y: 250 }, to: { x: 552, y: 250 }, visible: true, color: 'violet', dashed: true, packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 0.9 } },
          ],
        },
        hud: [
          { label: 'Chunk', value: '~12 ms/ก้อน', tone: 'hit', icon: 'clock' },
          { label: 'INP', value: '< 30 ms', tone: 'hit', icon: 'zap' },
          { label: 'Offload', value: 'Web Worker', tone: 'flow', icon: 'cpu' },
        ],
        codeSnippet: {
          language: 'ts',
          caption: 'คืนคิวให้ Event Loop ด้วย setTimeout / scheduler.yield แทน Promise.then',
          code: `// ❌ ยังบล็อกจอ เพราะ Promise อยู่ใน Microtask เดิม
// await Promise.resolve();

// ✅ Yield คืนคิวระดับ Macrotask ให้เบราว์เซอร์แทรกวาดจอได้
async function processInChunks(items: number[]) {
  for (let i = 0; i < items.length; i += 500) {
    doWork(items.slice(i, i + 500));
    await new Promise((r) => setTimeout(r, 0));
  }
}`,
        },
      };

    case 'vs_node':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'เทียบ Browser Event Loop ที่มี rAF/Render กับ Node.js libuv ที่มีเฟส I/O และ process.nextTick',
          nodes: [
            { id: 'br', x: 210, y: 235, kind: 'laptop', color: 'teal', label: 'Browser Loop', sublabel: 'Micro → rAF + Render', badge: 'เน้นจอ 16.6ms', badgeTone: 'teal', highlight: true, visible: true },
            { id: 'node', x: 530, y: 235, kind: 'server', color: 'emerald', label: 'Node.js libuv', sublabel: 'Timers → Poll → Check', badge: 'nextTick ก่อน!', badgeTone: 'amber', highlight: true, visible: true },
          ],
          links: [],
        },
        hud: [
          { label: 'Browser', value: 'มี rAF + Paint', tone: 'flow', icon: 'cpu' },
          { label: 'Node.js', value: 'libuv Phases', tone: 'hit', icon: 'db' },
          { label: 'Node พิเศษ', value: 'nextTick ก่อน', tone: 'warn', icon: 'zap' },
        ],
        noteCard: {
          id: 'el-node',
          icon: 'shield',
          title: 'Browser vs Node.js',
          rows: [
            { label: 'Browser', value: 'มีขั้น rAF + Render', accent: 'teal' },
            { label: 'Node.js libuv', value: 'Timers/Poll/Check', accent: 'teal' },
            { label: 'process.nextTick', value: 'แทรกหน้า Promise!', accent: 'amber' },
          ],
        },
      };

    default:
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'สรุปลำดับการทำงานของ Browser Event Loop',
          nodes: loopNodes({
            stackColor: 'blue',
            stackBadge: '1. Sync',
            stackBadgeTone: 'teal',
            microColor: 'amber',
            microBadge: '2. ล้างหมด',
            microBadgeTone: 'amber',
            renderColor: 'emerald',
            renderBadge: '3. Render',
            renderBadgeTone: 'teal',
            macroColor: 'violet',
            macroBadge: '4. ทีละ 1',
            macroBadgeTone: 'violet',
          }),
          links: [
            { id: 's-r', from: { x: 198, y: 255 }, to: { x: 312, y: 255 }, visible: true, color: 'emerald', packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 } },
            { id: 'r-mi', from: { x: 375, y: 202 }, to: { x: 375, y: 148 }, visible: true, color: 'amber', packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 1.0 } },
            { id: 'r-m', from: { x: 438, y: 255 }, to: { x: 557, y: 255 }, visible: true, color: 'violet', packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 1.0 } },
          ],
        },
        hud: [
          { label: 'ลำดับ', value: 'Sync→Micro→rAF→Macro', tone: 'hit', icon: 'zap' },
          { label: 'Long Task', value: '> 50 ms', tone: 'warn', icon: 'clock' },
          { label: 'ทางแก้', value: 'Yield / Worker', tone: 'hit', icon: 'shield' },
        ],
      };
  }
}
