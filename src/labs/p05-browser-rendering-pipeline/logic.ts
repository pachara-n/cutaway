import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';
import type { DioramaLinkSpec, DioramaNodeSpec } from '@/components/diorama/types';

export type RenderPipelineMode = 'composite' | 'paint' | 'reflow' | 'thrashing';

export interface RenderPipelineParams {
  mode: RenderPipelineMode;
  sliderValue: number; // element count: 10..500
  toggleOn: boolean; // false = 60Hz (16.6ms), true = 120Hz (8.3ms)
  stepIdx: number;
}

export interface RenderPipelineMetrics {
  frameMs: number;
  budgetMs: number;
  fps: number;
  layoutRuns: number;
  paintRuns: number;
  droppedFrame: boolean;
}

export function computeRenderMetrics(
  mode: RenderPipelineMode,
  elements: number,
  is120Hz: boolean
): RenderPipelineMetrics {
  const count = Math.max(10, Math.min(500, elements));
  const budgetMs = is120Hz ? 8.3 : 16.6;
  const maxFps = is120Hz ? 120 : 60;

  let frameMs = 1.8;
  let layoutRuns = 0;
  let paintRuns = 0;

  if (mode === 'composite') {
    frameMs = +(1.1 + count * 0.004).toFixed(1);
    layoutRuns = 0;
    paintRuns = 0;
  } else if (mode === 'paint') {
    frameMs = +(2.6 + count * 0.022).toFixed(1);
    layoutRuns = 0;
    paintRuns = 1;
  } else if (mode === 'reflow') {
    frameMs = +(4.2 + count * 0.068).toFixed(1);
    layoutRuns = 1;
    paintRuns = 1;
  } else {
    // Forced synchronous layout inside loop
    layoutRuns = Math.max(10, Math.round(count / 4));
    paintRuns = 1;
    frameMs = +(9.5 + count * 0.24).toFixed(1);
  }

  const droppedFrame = frameMs > budgetMs;
  const fps = droppedFrame ? Math.max(8, Math.round(1000 / frameMs)) : maxFps;

  return { frameMs, budgetMs, fps, layoutRuns, paintRuns, droppedFrame };
}

export function simulateRenderPipeline({
  mode,
  sliderValue,
  toggleOn,
}: RenderPipelineParams): StudioSimOutput {
  const count = Math.max(10, Math.min(500, sliderValue || 120));
  const m = computeRenderMetrics(mode, count, toggleOn);
  const hzLabel = toggleOn ? '120Hz' : '60Hz';

  const layoutActive = mode === 'reflow' || mode === 'thrashing';
  const paintActive = mode === 'paint' || mode === 'reflow' || mode === 'thrashing';
  const isThrash = mode === 'thrashing';

  const nodes: DioramaNodeSpec[] = [
    {
      id: 'dom',
      x: 135,
      y: 160,
      kind: 'tree',
      color: isThrash ? 'rose' : 'blue',
      label: 'DOM + CSSOM',
      sublabel: 'Render Tree',
      badge: `${count} nodes`,
      badgeTone: isThrash ? 'fault' : 'neutral',
      visible: true,
      fault: isThrash,
      metaSlots: ['DOM', 'CSSOM', 'Style'],
    },
    {
      id: 'layout',
      x: 315,
      y: 155,
      kind: 'cpu',
      color: isThrash ? 'rose' : layoutActive ? 'amber' : 'slate',
      label: 'Layout (Reflow)',
      sublabel: layoutActive ? 'คำนวณตำแหน่งใหม่' : 'ข้ามขั้นตอนนี้',
      badge: layoutActive ? `${m.layoutRuns}x Reflow` : 'Skipped',
      badgeTone: isThrash ? 'fault' : layoutActive ? 'amber' : 'teal',
      visible: true,
      dimmed: !layoutActive,
      fault: isThrash,
      metaSlots: [isThrash ? 'THRASH!' : layoutActive ? 'REFLOW' : 'SKIP'],
    },
    {
      id: 'paint',
      x: 495,
      y: 155,
      kind: 'doc',
      color: paintActive ? (isThrash ? 'rose' : 'violet') : 'slate',
      label: 'Paint (Raster)',
      sublabel: paintActive ? 'วาดสีและเงาใหม่' : 'ข้ามขั้นตอนนี้',
      badge: paintActive ? 'Repaint' : 'Skipped',
      badgeTone: paintActive ? (isThrash ? 'fault' : 'violet') : 'teal',
      visible: true,
      dimmed: !paintActive,
      fault: isThrash,
      metaSlots: paintActive ? ['Fill', 'Shadow'] : ['Cached'],
    },
    {
      id: 'gpu',
      x: 655,
      y: 255,
      kind: 'laptop',
      color: m.droppedFrame ? 'rose' : 'teal',
      label: 'GPU Composite',
      sublabel: `งบ ${m.budgetMs}ms (${hzLabel})`,
      badge: m.droppedFrame ? `${m.fps} FPS กระตุก` : `${m.fps} FPS ลื่น`,
      badgeTone: m.droppedFrame ? 'fault' : 'teal',
      visible: true,
      fault: m.droppedFrame,
    },
    {
      id: 'js-loop',
      x: 225,
      y: 315,
      kind: 'stack',
      color: isThrash ? 'rose' : 'teal',
      label: 'JS Animation Loop',
      sublabel: isThrash ? 'เขียนแล้วอ่านสลับในลูป' : 'อัปเดตสไตล์ชุดเดียว',
      badge: isThrash ? 'Forced Sync' : 'Batched',
      badgeTone: isThrash ? 'fault' : 'teal',
      visible: true,
      fault: isThrash,
      metaSlots: isThrash
        ? ['el.top', 'offsetH!', 'el.top']
        : mode === 'composite'
          ? ['xform', 'opacity']
          : mode === 'paint'
            ? ['bg-color', 'shadow']
            : ['width++', 'top++'],
    },
  ];

  const links: DioramaLinkSpec[] = [
    {
      id: 'js-dom',
      from: { x: 205, y: 280 },
      to: { x: 155, y: 205 },
      visible: true,
      color: isThrash ? 'rose' : 'blue',
      label: isThrash ? 'Write/Read Loop' : 'Style Update',
      labelTone: isThrash ? 'fault' : 'neutral',
      fault: isThrash,
      packet: {
        mode: isThrash ? 'bounce' : 'forward',
        outboundColor: isThrash ? '#fb7185' : '#38bdf8',
        returnColor: '#fb7185',
        speed: isThrash ? 1.4 : 1,
      },
    },
    {
      id: 'dom-layout',
      from: { x: 190, y: 155 },
      to: { x: 262, y: 155 },
      visible: true,
      color: layoutActive ? (isThrash ? 'rose' : 'amber') : 'slate',
      dashed: !layoutActive,
      dimmed: !layoutActive,
      fault: isThrash,
      packet: { mode: layoutActive ? 'forward' : 'none', outboundColor: '#f59e0b' },
    },
    {
      id: 'layout-paint',
      from: { x: 370, y: 155 },
      to: { x: 440, y: 155 },
      visible: true,
      color: paintActive ? 'violet' : 'slate',
      dashed: !paintActive,
      dimmed: !paintActive,
      packet: { mode: paintActive ? 'forward' : 'none', outboundColor: '#a78bfa' },
    },
    {
      id: 'paint-gpu',
      from: { x: 545, y: 185 },
      to: { x: 615, y: 230 },
      visible: true,
      color: m.droppedFrame ? 'rose' : 'teal',
      label: mode === 'composite' ? 'GPU Only' : 'Layers',
      labelTone: mode === 'composite' ? 'teal' : m.droppedFrame ? 'fault' : 'neutral',
      packet: { mode: 'forward', outboundColor: m.droppedFrame ? '#fb7185' : '#2dd4bf' },
    },
    {
      id: 'fast-skip',
      from: { x: 185, y: 190 },
      to: { x: 598, y: 262 },
      control: { x: 410, y: 280 },
      visible: mode === 'composite',
      color: 'teal',
      label: 'ข้าม Layout & Paint',
      labelTone: 'teal',
      packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.3 },
    },
  ];

  const captionByMode: Record<RenderPipelineMode, string> = {
    composite: `ขยับด้วย transform/opacity ข้ามทั้ง Layout และ Paint ไปให้ GPU ซ้อนเลเยอร์ ใช้แค่ ${m.frameMs} ms ลื่นเต็ม ${m.fps} FPS`,
    paint: `เปลี่ยนสีหรือเงาไม่ต้องคำนวณขนาดใหม่ (ข้าม Layout) แต่ยังต้อง Repaint ใหม่ ใช้ ${m.frameMs} ms`,
    reflow: `แก้ width/top ทำให้เกิด Reflow คำนวณตำแหน่งใหม่ทั้งแผงแล้วค่อย Paint ใช้ ${m.frameMs} ms (งบ ${m.budgetMs} ms)`,
    thrashing: `เขียนสไตล์แล้วอ่าน offsetHeight สลับกันในลูป บังคับเบราว์เซอร์คำนวณ Layout ซ้ำ ${m.layoutRuns} รอบในเฟรมเดียว จอค้างเหลือ ${m.fps} FPS!`,
  };

  const codeByMode: Record<RenderPipelineMode, { caption: string; code: string }> = {
    composite: {
      caption: 'GPU Composite Only — ข้าม Layout และ Paint',
      code: `// ดี: ย้ายการ์ดด้วย transform (รันบน Compositor Thread)
card.style.transform = \`translate3d(\${x}px, 0, 0)\`;
card.style.opacity = '0.9';`,
    },
    paint: {
      caption: 'Paint + Composite — ข้าม Layout',
      code: `// กลาง: เปลี่ยนสีพื้นหลัง ไม่เปลี่ยนขนาด/ตำแหน่ง
card.style.backgroundColor = '#0f766e';
card.style.boxShadow = '0 8px 24px rgba(0,0,0,0.25)';`,
    },
    reflow: {
      caption: 'Reflow + Paint + Composite — ต้นทุนสูง',
      code: `// หนัก: แก้ top/width บังคับคำนวณตำแหน่งใหม่ทั้งแถว
card.style.top = \`\${y}px\`;
card.style.width = \`\${w}px\`;`,
    },
    thrashing: {
      caption: 'Layout Thrashing — ห้ามเขียนแล้วอ่านค่าขนาดในลูป',
      code: `// พัง: Write แล้ว Read สลับกัน บังคับ Reflow ทุกรอบ!
for (const el of items) {
  el.style.height = '80px';      // Write (invalidates layout)
  const h = el.offsetHeight;     // Read  (forces sync layout!)
}
// แก้: อ่านทั้งหมดก่อน แล้วค่อยเขียนทั้งหมด (Batch Read/Write)`,
    },
  };

  return {
    scene: {
      viewBox: [38, 30, 730, 390],
      ariaLabel: `จำลอง Browser Rendering Pipeline โหมด ${mode}`,
      nodes,
      links,
    },
    hud: [
      {
        label: 'เวลา/เฟรม',
        value: `${m.frameMs} ms`,
        tone: m.droppedFrame ? 'fault' : m.frameMs > m.budgetMs * 0.65 ? 'warn' : 'hit',
      },
      {
        label: 'งบเฟรม',
        value: `${m.budgetMs} ms`,
        tone: 'flow',
      },
      {
        label: 'Reflow',
        value: `${m.layoutRuns}x`,
        tone: m.layoutRuns > 1 ? 'fault' : m.layoutRuns === 1 ? 'warn' : 'hit',
      },
      {
        label: 'เฟรมเรต',
        value: `${m.fps} FPS`,
        tone: m.droppedFrame ? 'fault' : 'hit',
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
