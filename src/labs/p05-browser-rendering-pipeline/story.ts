import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function pipelineNodes(opts?: {
  layoutColor?: DioramaNodeSpec['color'];
  layoutDim?: boolean;
  layoutFault?: boolean;
  layoutBadge?: string;
  layoutBadgeTone?: DioramaNodeSpec['badgeTone'];
  paintColor?: DioramaNodeSpec['color'];
  paintDim?: boolean;
  paintFault?: boolean;
  paintBadge?: string;
  paintBadgeTone?: DioramaNodeSpec['badgeTone'];
  compColor?: DioramaNodeSpec['color'];
  compHighlight?: boolean;
  compBadge?: string;
  compBadgeTone?: DioramaNodeSpec['badgeTone'];
}): DioramaNodeSpec[] {
  return [
    {
      id: 'layout',
      x: 155,
      y: 255,
      kind: 'tree',
      color: opts?.layoutColor ?? 'amber',
      label: 'Layout (Reflow)',
      sublabel: 'คำนวณขนาด/พิกัด',
      badge: opts?.layoutBadge,
      badgeTone: opts?.layoutBadgeTone,
      dimmed: opts?.layoutDim,
      fault: opts?.layoutFault,
      visible: true,
    },
    {
      id: 'paint',
      x: 380,
      y: 255,
      kind: 'doc',
      color: opts?.paintColor ?? 'blue',
      label: 'Paint',
      sublabel: 'ระบายสีและเงา',
      badge: opts?.paintBadge,
      badgeTone: opts?.paintBadgeTone,
      dimmed: opts?.paintDim,
      fault: opts?.paintFault,
      visible: true,
    },
    {
      id: 'composite',
      x: 605,
      y: 255,
      kind: 'cpu',
      color: opts?.compColor ?? 'emerald',
      label: 'GPU Composite',
      sublabel: 'ซ้อนเลเยอร์ขึ้นจอ',
      badge: opts?.compBadge,
      badgeTone: opts?.compBadgeTone,
      highlight: opts?.compHighlight,
      visible: true,
    },
  ];
}

export function renderRenderingPipelineStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'frame_budget':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'งบเวลาวาด 1 เฟรมสั้นมาก จอ 60Hz มี 16.6 ms และจอ 120Hz เหลือแค่ 8.3 ms',
          nodes: pipelineNodes({
            layoutColor: 'rose',
            layoutFault: true,
            layoutBadge: '22 ms!',
            layoutBadgeTone: 'fault',
            paintColor: 'rose',
            paintFault: true,
            compColor: 'amber',
            compBadge: 'เฟรมหลุด!',
            compBadgeTone: 'fault',
          }),
          links: [
            { id: 'l-p', from: { x: 215, y: 255 }, to: { x: 320, y: 255 }, visible: true, color: 'rose', fault: true, packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 } },
            { id: 'p-c', from: { x: 440, y: 255 }, to: { x: 545, y: 255 }, visible: true, color: 'rose', fault: true, packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.4 } },
          ],
        },
        hud: [
          { label: 'งบ 60Hz', value: '16.6 ms', tone: 'warn', icon: 'clock' },
          { label: 'งบ 120Hz', value: '8.3 ms', tone: 'fault', icon: 'zap' },
          { label: 'อาการ', value: 'Jank / กระตุก', tone: 'fault', icon: 'alert' },
        ],
        noteCard: {
          id: 'rp-budget',
          icon: 'clock',
          title: 'งบเวลาต่อ 1 เฟรม',
          rows: [
            { label: 'จอ 60Hz (ทั่วไป)', value: '16.6 ms / เฟรม', accent: 'amber' },
            { label: 'จอ 120Hz (มือถือ)', value: '8.3 ms / เฟรม', accent: 'rose' },
          ],
          footnote: 'ทำงานเกินงบเมื่อไร เบราว์เซอร์จะข้ามเฟรมจนจอกระตุก',
        },
      };

    case 'dom_cssom':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'เบราว์เซอร์แปลง HTML เป็น DOM และ CSS เป็น CSSOM แล้วรวมเป็น Render Tree',
          nodes: [
            { id: 'dom', x: 165, y: 250, kind: 'tree', color: 'blue', label: 'DOM', sublabel: 'โครง HTML', visible: true },
            { id: 'cssom', x: 380, y: 250, kind: 'doc', color: 'violet', label: 'CSSOM', sublabel: 'กฎสีและขนาด', visible: true },
            { id: 'rtree', x: 595, y: 250, kind: 'stack', color: 'teal', label: 'Render Tree', sublabel: 'เฉพาะของที่เห็นจริง', badge: 'ไม่รวม display:none', badgeTone: 'teal', highlight: true, visible: true },
          ],
          links: [
            { id: 'd-c', from: { x: 225, y: 250 }, to: { x: 320, y: 250 }, visible: true, color: 'blue', packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 1.0 } },
            { id: 'c-r', from: { x: 440, y: 250 }, to: { x: 535, y: 250 }, visible: true, color: 'teal', packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 } },
          ],
        },
        hud: [
          { label: 'ขั้น 1', value: 'DOM + CSSOM', tone: 'flow', icon: 'db' },
          { label: 'ขั้น 2', value: 'Render Tree', tone: 'hit', icon: 'cpu' },
          { label: 'display:none', value: 'ถูกตัดออก', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'rp-tree',
          icon: 'flag',
          title: 'จุดเริ่มของสายพาน',
          rows: [
            { label: 'DOM + CSSOM', value: 'รวมเป็น Render Tree', accent: 'teal' },
            { label: 'display: none', value: 'ไม่อยู่ใน Render Tree', accent: 'amber' },
          ],
          footnote: 'CSS ที่โหลดช้าอาจขวางการวาดหน้าจอครั้งแรกได้',
        },
      };

    case 'layout_step':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'ขั้น Layout หรือ Reflow คำนวณความกว้าง ความสูง และพิกัดของทุกกล่อง',
          nodes: pipelineNodes({
            layoutColor: 'amber',
            layoutBadge: 'ทำงานหนัก!',
            layoutBadgeTone: 'amber',
            paintDim: true,
            paintColor: 'slate',
            compColor: 'slate',
          }),
          links: [
            { id: 'l-p', from: { x: 215, y: 255 }, to: { x: 320, y: 255 }, visible: true, color: 'slate', dashed: true, dimmed: true, packet: { mode: 'none' } },
            { id: 'p-c', from: { x: 440, y: 255 }, to: { x: 545, y: 255 }, visible: true, color: 'slate', dashed: true, dimmed: true, packet: { mode: 'none' } },
          ],
        },
        hud: [
          { label: 'ขั้นตอน', value: 'Layout', tone: 'warn', icon: 'cpu' },
          { label: 'ชื่อเล่น', value: 'Reflow', tone: 'warn', icon: 'alert' },
          { label: 'ต้นทุน', value: 'สูงมาก', tone: 'fault', icon: 'zap' },
        ],
        noteCard: {
          id: 'rp-layout',
          icon: 'pulse',
          title: 'ขั้น Layout (Reflow)',
          rows: [
            { label: 'หน้าที่', value: 'หาพิกัด x, y, w, h' },
            { label: 'กระทบเพื่อนบ้าน', value: 'ต้องคิดใหม่ทั้งแถว!', accent: 'amber' },
          ],
          footnote: 'แก้แค่ขนาด 1 กล่อง อาจพากล่องอื่นขยับตามทั้งหน้า',
        },
      };

    case 'paint_step':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'ขั้น Paint ระบายสี เงา และตัวอักษร เมื่อตำแหน่งกล่องไม่เปลี่ยนจะข้าม Layout มา Paint ได้เลย',
          nodes: pipelineNodes({
            layoutColor: 'slate',
            layoutDim: true,
            layoutBadge: 'ข้ามได้!',
            layoutBadgeTone: 'teal',
            paintColor: 'blue',
            paintBadge: 'ทำงานอยู่',
            paintBadgeTone: 'amber',
            compColor: 'teal',
          }),
          links: [
            { id: 'l-p', from: { x: 215, y: 255 }, to: { x: 320, y: 255 }, visible: true, color: 'slate', dashed: true, dimmed: true, packet: { mode: 'none' } },
            { id: 'p-c', from: { x: 440, y: 255 }, to: { x: 545, y: 255 }, visible: true, color: 'blue', packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 1.0 } },
          ],
        },
        hud: [
          { label: 'ขั้นตอน', value: 'Paint', tone: 'flow', icon: 'zap' },
          { label: 'Layout', value: 'ข้ามได้', tone: 'hit', icon: 'shield' },
          { label: 'ต้นทุน', value: 'ปานกลาง', tone: 'warn', icon: 'clock' },
        ],
        noteCard: {
          id: 'rp-paint',
          icon: 'bolt',
          title: 'ตัวอย่างที่เริ่มที่ Paint',
          rows: [
            { label: 'color / background', value: 'ไม่ขยับขนาดกล่อง', accent: 'teal' },
            { label: 'box-shadow / border', value: 'ระบายพิกเซลใหม่', accent: 'amber' },
          ],
          footnote: 'เงาเบลอหนักๆ (blur เยอะ) อาจทำให้ Paint ช้าลงได้',
        },
      };

    case 'composite_step':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'ขั้น Composite นำแผ่นภาพแต่ละเลเยอร์มาซ้อนและเลื่อนตำแหน่งบน GPU อย่างรวดเร็ว',
          nodes: pipelineNodes({
            layoutColor: 'slate',
            layoutDim: true,
            layoutBadge: 'ข้าม!',
            layoutBadgeTone: 'teal',
            paintColor: 'slate',
            paintDim: true,
            paintBadge: 'ข้าม!',
            paintBadgeTone: 'teal',
            compColor: 'emerald',
            compHighlight: true,
            compBadge: 'เร็วสุด! <2 ms',
            compBadgeTone: 'teal',
          }),
          links: [
            { id: 'l-p', from: { x: 215, y: 255 }, to: { x: 320, y: 255 }, visible: true, color: 'slate', dashed: true, dimmed: true, packet: { mode: 'none' } },
            { id: 'p-c', from: { x: 440, y: 255 }, to: { x: 545, y: 255 }, visible: true, color: 'emerald', packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.5 } },
          ],
        },
        hud: [
          { label: 'ขั้นตอน', value: 'Composite', tone: 'hit', icon: 'cpu' },
          { label: 'เวลา', value: '~1–2 ms', tone: 'hit', icon: 'clock' },
          { label: 'เฟรมเรต', value: '60/120 FPS', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'rp-gpu',
          icon: 'bolt',
          title: 'Composite บน GPU',
          rows: [
            { label: 'Layout + Paint', value: 'ข้ามทั้งหมด!', accent: 'teal' },
            { label: 'งานของ GPU', value: 'เลื่อน/ซ้อนเลเยอร์เดิม', accent: 'teal' },
          ],
          footnote: 'เหมือนเลื่อนแผ่นใสที่วาดเสร็จแล้ว ไม่ต้องวาดใหม่',
        },
      };

    case 'reflow_cost':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'แอนิเมตด้วย width หรือ top บังคับทำครบ Layout, Paint และ Composite ทุกเฟรม',
          nodes: pipelineNodes({
            layoutColor: 'rose',
            layoutFault: true,
            layoutBadge: 'โดนทุกเฟรม!',
            layoutBadgeTone: 'fault',
            paintColor: 'rose',
            paintFault: true,
            paintBadge: 'วาดใหม่หมด',
            paintBadgeTone: 'fault',
            compColor: 'amber',
          }),
          links: [
            { id: 'l-p', from: { x: 215, y: 255 }, to: { x: 320, y: 255 }, visible: true, color: 'rose', fault: true, label: 'Reflow!', labelTone: 'fault', packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 } },
            { id: 'p-c', from: { x: 440, y: 255 }, to: { x: 545, y: 255 }, visible: true, color: 'rose', fault: true, label: 'Repaint!', labelTone: 'fault', packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 } },
          ],
        },
        hud: [
          { label: 'CSS Property', value: 'top / width', tone: 'fault', icon: 'alert' },
          { label: 'เวลาต่อเฟรม', value: '24 ms', tone: 'fault', icon: 'clock' },
          { label: 'ผลลัพธ์', value: 'กระตุก (~40fps)', tone: 'fault', icon: 'zap' },
        ],
        noteCard: {
          id: 'rp-reflow',
          icon: 'flag',
          title: 'Property ที่แพง (เลี่ยงแอนิเมต)',
          rows: [
            { label: 'ตำแหน่ง', value: 'top / left / margin', accent: 'rose' },
            { label: 'ขนาด', value: 'width / height', accent: 'rose' },
          ],
          footnote: 'บังคับ Main Thread วิ่งครบ 3 ด่านทุกเฟรม',
        },
      };

    case 'gpu_props':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'ใช้ transform และ opacity เพื่อข้ามไปทำงานบน GPU Composite อย่างเดียว',
          nodes: pipelineNodes({
            layoutColor: 'slate',
            layoutDim: true,
            paintColor: 'slate',
            paintDim: true,
            compColor: 'emerald',
            compHighlight: true,
            compBadge: 'transform / opacity',
            compBadgeTone: 'teal',
          }),
          links: [
            { id: 'l-p', from: { x: 215, y: 255 }, to: { x: 320, y: 255 }, visible: true, color: 'slate', dashed: true, dimmed: true, packet: { mode: 'none' } },
            { id: 'p-c', from: { x: 440, y: 255 }, to: { x: 545, y: 255 }, visible: true, color: 'slate', dashed: true, dimmed: true, packet: { mode: 'none' } },
          ],
        },
        hud: [
          { label: 'CSS Property', value: 'transform', tone: 'hit', icon: 'zap' },
          { label: 'เวลาต่อเฟรม', value: '1.8 ms', tone: 'hit', icon: 'clock' },
          { label: 'ผลลัพธ์', value: 'ลื่น 120 FPS', tone: 'hit', icon: 'cpu' },
        ],
        codeSnippet: {
          language: 'ts',
          caption: 'เปลี่ยนจาก top/left มาใช้ transform: translateX() เพื่อให้อยู่บน GPU Composite',
          code: `/* ❌ กระตุ้น Layout + Paint ทุกเฟรม */
/* el.style.left = x + 'px'; */

/* ✅ ข้ามไปจบที่ GPU Composite ทันที */
el.style.transform = \`translate3d(\${x}px, 0, 0)\`;
el.style.opacity = '0.85';`,
        },
      };

    case 'thrashing':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'Layout Thrashing เกิดจากโค้ดเขียน style แล้วอ่าน offsetHeight สลับกันในลูป',
          nodes: [
            { id: 'js', x: 195, y: 250, kind: 'cpu', color: 'rose', label: 'JS Loop (40 รอบ)', sublabel: 'write → read → write', badge: 'บังคับ Reflow!', badgeTone: 'fault', fault: true, visible: true },
            { id: 'layout', x: 525, y: 250, kind: 'tree', color: 'rose', label: 'Forced Layout!', sublabel: 'คำนวณซ้ำ 40 ครั้ง', badge: '38 ms!', badgeTone: 'fault', fault: true, visible: true },
          ],
          links: [
            { id: 'j-l', from: { x: 258, y: 250 }, to: { x: 462, y: 250 }, visible: true, color: 'rose', fault: true, label: 'offsetHeight → Reflow 40x!', labelTone: 'fault', packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185', speed: 2.0 } },
          ],
        },
        hud: [
          { label: 'Forced Reflow', value: '40 ครั้ง!', tone: 'fault', icon: 'alert' },
          { label: 'เวลาต่อเฟรม', value: '38 ms', tone: 'fault', icon: 'clock' },
          { label: 'อาการ', value: 'Thrashing', tone: 'fault', icon: 'zap' },
        ],
        noteCard: {
          id: 'rp-thrash',
          icon: 'flag',
          title: 'ทำไมถึงค้าง?',
          rows: [
            { label: '1. แก้ style.width', value: 'ทำให้ Layout สกปรก', accent: 'amber' },
            { label: '2. อ่าน offsetHeight', value: 'บังคับคิดใหม่ทันที!', accent: 'rose' },
          ],
          footnote: 'วนในลูป 40 รอบ = คำนวณ Layout 40 ครั้งในเฟรมเดียว',
        },
      };

    case 'batch_rw':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'แก้ Layout Thrashing ด้วย Batch Read ก่อน แล้วค่อย Batch Write รวดเดียว',
          nodes: [
            { id: 'read', x: 185, y: 250, kind: 'doc', color: 'teal', label: '1. Batch Read', sublabel: 'อ่านขนาดเก็บไว้ก่อน', badge: 'อ่านอย่างเดียว', badgeTone: 'teal', visible: true },
            { id: 'write', x: 525, y: 250, kind: 'cpu', color: 'emerald', label: '2. Batch Write', sublabel: 'แก้ style รวดเดียว', badge: 'Reflow แค่ 1x!', badgeTone: 'teal', highlight: true, visible: true },
          ],
          links: [
            { id: 'r-w', from: { x: 248, y: 250 }, to: { x: 462, y: 250 }, visible: true, color: 'emerald', label: 'Layout ครั้งเดียวจบ', labelTone: 'teal', packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 } },
          ],
        },
        hud: [
          { label: 'Reflow', value: '1 ครั้ง!', tone: 'hit', icon: 'shield' },
          { label: 'เวลาต่อเฟรม', value: '3.2 ms', tone: 'hit', icon: 'clock' },
          { label: 'ลดเวลา', value: '10 เท่า', tone: 'hit', icon: 'zap' },
        ],
        codeSnippet: {
          language: 'ts',
          caption: 'แยกการอ่าน (Read) ออกจากการเขียน (Write) เพื่อจบใน 1 Layout',
          code: `// ❌ Thrashing: อ่านสลับเขียนในลูปเดียวกัน
// items.forEach(el => { el.style.height = el.offsetHeight + 10 + 'px'; });

// ✅ Batch Read ก่อน แล้วค่อย Batch Write
const heights = items.map(el => el.offsetHeight);
items.forEach((el, i) => { el.style.height = heights[i] + 10 + 'px'; });`,
        },
      };

    default:
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'สรุปสายพาน Browser Rendering Pipeline',
          nodes: pipelineNodes({
            layoutColor: 'amber',
            paintColor: 'blue',
            compColor: 'emerald',
            compHighlight: true,
            compBadge: 'เน้นจบที่นี่!',
            compBadgeTone: 'teal',
          }),
          links: [
            { id: 'l-p', from: { x: 215, y: 255 }, to: { x: 320, y: 255 }, visible: true, color: 'amber', packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 } },
            { id: 'p-c', from: { x: 440, y: 255 }, to: { x: 545, y: 255 }, visible: true, color: 'emerald', packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.2 } },
          ],
        },
        hud: [
          { label: '60Hz / 120Hz', value: '16.6 / 8.3 ms', tone: 'flow', icon: 'clock' },
          { label: 'แอนิเมต', value: 'transform', tone: 'hit', icon: 'zap' },
          { label: 'Thrashing', value: 'Batch R/W', tone: 'hit', icon: 'shield' },
        ],
      };
  }
}
