import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function makeCpuNode(opts?: {
  color?: DioramaNodeSpec['color'];
  badge?: string;
  badgeTone?: DioramaNodeSpec['badgeTone'];
  fault?: boolean;
  sublabel?: string;
  metaSlots?: string[];
}): DioramaNodeSpec {
  return {
    id: 'cpu',
    x: 370,
    y: 68,
    kind: 'cpu',
    color: opts?.color ?? 'amber',
    label: 'CPU · 4 แกน',
    sublabel: opts?.sublabel,
    badge: opts?.badge,
    badgeTone: opts?.badgeTone,
    fault: opts?.fault,
    metaSlots: opts?.metaSlots ?? ['4 CORES'],
    visible: true,
  };
}

export function renderProcessThreadStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'slow_200': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'CPU 4 แกน แต่เปิด 200 Threads จนระบบช้าลงกว่าเดิม',
        nodes: [
          makeCpuNode({ color: 'rose', badge: 'ล้น 50× แกน!', badgeTone: 'fault', fault: true }),
          {
            id: 't-a',
            x: 165,
            y: 255,
            kind: 'stack',
            color: 'rose',
            label: 'Threads 1..100',
            sublabel: 'ต่อคิวแย่ง CPU',
            badge: 'รอคิวยาว',
            badgeTone: 'fault',
            metaSlots: ['T1', 'T50', 'T100'],
            fault: true,
            visible: true,
          },
          {
            id: 't-b',
            x: 575,
            y: 255,
            kind: 'stack',
            color: 'rose',
            label: 'Threads 101..200',
            sublabel: 'โดนพักงานบ่อย',
            badge: 'สลับไม่หยุด',
            badgeTone: 'fault',
            metaSlots: ['T150', 'T199', 'T200'],
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'l-a',
            from: { x: 205, y: 210 },
            to: { x: 325, y: 148 },
            visible: true,
            color: 'rose',
            label: 'แย่ง 4 แกน',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#f59e0b', speed: 1.7 },
          },
          {
            id: 'l-b',
            from: { x: 535, y: 210 },
            to: { x: 415, y: 148 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#f59e0b', speed: 1.8 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'CPU CORES', value: '4 แกน', tone: 'flow', icon: 'cpu' },
          { label: 'THREADS', value: '200 ตัว', tone: 'fault', icon: 'users' },
          { label: 'เร็วขึ้น?', value: 'ช้าลง!', tone: 'fault', icon: 'alert' },
          { label: 'เวลาสลับทิ้ง', value: '76%', tone: 'fault', icon: 'clock' },
        ],
        noteCard: {
          id: 'slow200-note',
          icon: 'flag',
          title: 'ความเข้าใจผิดยอดฮิต',
          rows: [
            { label: 'คิดเอง', value: '200 ตัว = เร็ว 50×', accent: 'amber' },
            { label: 'ความจริง', value: 'รันจริงได้แค่ 4 ตัว!', accent: 'rose' },
          ],
          footnote: 'อีก 196 ตัวต้องสลับคิวไปมาจนเสียเวลาฟรี',
        },
      };
    }

    case 'process_house': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Process แต่ละตัวเปรียบเหมือนบ้านคนละหลังที่มี RAM แยกขาดจากกัน',
        nodes: [
          makeCpuNode({ color: 'teal', badge: 'จัดคิว Process', badgeTone: 'teal' }),
          {
            id: 'proc-a',
            x: 185,
            y: 255,
            kind: 'server',
            color: 'teal',
            label: 'Process A',
            sublabel: 'RAM & Heap แยกขาด',
            badge: 'บ้านหลังที่ 1',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'proc-b',
            x: 555,
            y: 255,
            kind: 'server',
            color: 'blue',
            label: 'Process B',
            sublabel: 'RAM & Heap แยกขาด',
            badge: 'บ้านหลังที่ 2',
            badgeTone: 'neutral',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'cpu-a',
            from: { x: 225, y: 206 },
            to: { x: 332, y: 148 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#fbbf24', speed: 0.9 },
          },
          {
            id: 'cpu-b',
            from: { x: 515, y: 206 },
            to: { x: 408, y: 148 },
            visible: true,
            color: 'blue',
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#fbbf24', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'PROCESS', value: '2 ตัว', tone: 'hit', icon: 'db' },
          { label: 'RAM แยก?', value: 'แยกขาด', tone: 'hit', icon: 'shield' },
          { label: 'ใช้ RAM', value: '~96 MB', tone: 'warn', icon: 'zap' },
          { label: 'แครชลาม?', value: 'ไม่ลาม', tone: 'hit', icon: 'cpu' },
        ],
        noteCard: {
          id: 'proc-house-note',
          icon: 'shield',
          title: 'Process = บ้านคนละหลัง',
          rows: [
            { label: 'Chrome แท็บ A / B', value: 'แยก RAM กัน', accent: 'teal' },
            { label: 'คุยข้ามบ้าน (IPC)', value: 'ช้ากว่าในบ้าน', accent: 'amber' },
          ],
          footnote: 'Address Space แยกขาดกันเพื่อความปลอดภัย',
        },
      };
    }

    case 'process_tradeoff': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Process A แครช แต่ Process B ยังทำงานต่อได้ปกติเพราะแยกหน่วยความจำ',
        nodes: [
          makeCpuNode({ color: 'teal', badge: 'B ยังรันปกติ', badgeTone: 'teal' }),
          {
            id: 'proc-a',
            x: 185,
            y: 255,
            kind: 'server',
            color: 'rose',
            label: 'Process A',
            sublabel: 'Native Addon พัง!',
            badge: 'CRASH!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'proc-b',
            x: 555,
            y: 255,
            kind: 'server',
            color: 'emerald',
            label: 'Process B',
            sublabel: 'ปลอดภัยไม่ดับตาม',
            badge: 'ยังออนไลน์',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'cpu-a',
            from: { x: 225, y: 206 },
            to: { x: 332, y: 148 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'cpu-b',
            from: { x: 515, y: 206 },
            to: { x: 408, y: 148 },
            visible: true,
            color: 'emerald',
            label: 'ทำงานต่อได้',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'PROCESS A', value: 'CRASH', tone: 'fault', icon: 'alert' },
          { label: 'PROCESS B', value: 'รอด 100%', tone: 'hit', icon: 'shield' },
          { label: 'RAM/ตัว', value: '~48 MB', tone: 'warn', icon: 'db' },
          { label: 'ISOLATION', value: 'สูงมาก', tone: 'hit', icon: 'cpu' },
        ],
        noteCard: {
          id: 'proc-iso-note',
          icon: 'shield',
          title: 'ข้อดี–ข้อเสีย Process',
          rows: [
            { label: 'ข้อดี', value: 'พังตัวเดียวไม่ลาม', accent: 'teal' },
            { label: 'ข้อเสีย', value: 'กิน RAM ~48 MB/ตัว', accent: 'amber' },
          ],
          footnote: 'งานเสี่ยงแครชควรแยกเป็นอีก Process',
        },
      };
    }

    case 'thread_room': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Thread หลายตัวอยู่ใน Process เดียวกัน แชร์ Heap กลาง แต่แยก Stack ส่วนตัว',
        nodes: [
          makeCpuNode({ color: 'teal', badge: '4 Threads · 4 Cores', badgeTone: 'teal' }),
          {
            id: 't1',
            x: 165,
            y: 255,
            kind: 'stack',
            color: 'teal',
            label: 'Thread 1',
            sublabel: 'Stack ส่วนตัว',
            metaSlots: ['T1:fn()'],
            highlight: true,
            visible: true,
          },
          {
            id: 'shared-heap',
            x: 370,
            y: 255,
            kind: 'heap',
            color: 'violet',
            label: 'Heap กลาง',
            sublabel: 'แชร์ร่วมกัน',
            badge: '64 MB รวม',
            badgeTone: 'violet',
            metaSlots: ['Shared', 'RAM'],
            highlight: true,
            visible: true,
          },
          {
            id: 't2',
            x: 575,
            y: 255,
            kind: 'stack',
            color: 'blue',
            label: 'Thread 2..4',
            sublabel: 'Stack ส่วนตัว',
            metaSlots: ['T2:fn()'],
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 't1-heap',
            from: { x: 228, y: 255 },
            to: { x: 308, y: 255 },
            visible: true,
            color: 'violet',
            dashed: true,
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 't2-heap',
            from: { x: 512, y: 255 },
            to: { x: 432, y: 255 },
            visible: true,
            color: 'violet',
            dashed: true,
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#38bdf8', speed: 0.9 },
          },
          {
            id: 'cpu-heap',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#fbbf24', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'THREADS', value: '4 ตัว', tone: 'hit', icon: 'users' },
          { label: 'ใช้ RAM', value: '64 MB', tone: 'hit', icon: 'db' },
          { label: 'HEAP', value: 'แชร์ร่วม', tone: 'flow', icon: 'zap' },
          { label: 'STACK', value: 'แยกส่วนตัว', tone: 'hit', icon: 'cpu' },
        ],
        noteCard: {
          id: 'thread-room-note',
          icon: 'pulse',
          title: 'Thread = บ้านเดียวกัน',
          rows: [
            { label: 'แชร์ร่วมกัน', value: 'Heap · ไฟล์ที่เปิด', accent: 'violet' },
            { label: 'แยกส่วนตัว', value: 'Stack · Registers', accent: 'teal' },
          ],
          footnote: 'เปิดเพิ่มกินแค่ ~4 MB/ตัว สื่อสารไวมาก',
        },
      };
    }

    case 'thread_risk': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Thread แชร์ Heap เดียวกัน ถ้าแย่งแก้ข้อมูลหรือแครชจะกระทบทั้ง Process',
        nodes: [
          makeCpuNode({ color: 'amber', badge: 'แชร์ความเสี่ยง', badgeTone: 'amber' }),
          {
            id: 't1',
            x: 165,
            y: 255,
            kind: 'stack',
            color: 'rose',
            label: 'Thread 1',
            sublabel: 'แก้ค่าชน T2!',
            badge: 'Race!',
            badgeTone: 'fault',
            metaSlots: ['WRITE x'],
            fault: true,
            visible: true,
          },
          {
            id: 'shared-heap',
            x: 370,
            y: 255,
            kind: 'heap',
            color: 'rose',
            label: 'Heap กลาง',
            sublabel: 'โดนแย่งเขียน!',
            badge: 'พังทั้งบ้าน!',
            badgeTone: 'fault',
            metaSlots: ['x = ???'],
            fault: true,
            visible: true,
          },
          {
            id: 't2',
            x: 575,
            y: 255,
            kind: 'stack',
            color: 'amber',
            label: 'Thread 2',
            sublabel: 'โดนลากดับตาม',
            metaSlots: ['READ x'],
            visible: true,
          },
        ],
        links: [
          {
            id: 't1-h',
            from: { x: 228, y: 255 },
            to: { x: 308, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
          {
            id: 't2-h',
            from: { x: 512, y: 255 },
            to: { x: 432, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.4 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'SHARED HEAP', value: 'เสี่ยงชน!', tone: 'fault', icon: 'alert' },
          { label: 'RACE COND.', value: 'เกิดได้', tone: 'fault', icon: 'zap' },
          { label: 'CRASH 1 ตัว', value: 'ดับทั้งบ้าน', tone: 'fault', icon: 'shield' },
          { label: 'RAM/ตัว', value: '~4 MB', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'thread-risk-note',
          icon: 'bolt',
          title: 'ข้อแลกเปลี่ยนของ Thread',
          rows: [
            { label: 'ความไว & RAM', value: 'ดีกว่า Process', accent: 'teal' },
            { label: 'ความเสี่ยง', value: 'Race / ล่มยกชุด', accent: 'rose' },
          ],
          footnote: 'ต้องคุมการเข้าถึง Heap ด้วย Lock หรือ Atomic',
        },
      };
    }

    case 'os_switch': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'OS สลับงานไปมาบน CPU 4 แกนเมื่อมี 12 Threads พร้อมกัน',
        nodes: [
          makeCpuNode({ color: 'amber', badge: 'สลับงาน 11%', badgeTone: 'amber' }),
          {
            id: 't1',
            x: 165,
            y: 255,
            kind: 'stack',
            color: 'teal',
            label: 'Threads 1..6',
            sublabel: 'ได้คิวสลับทีละนิด',
            metaSlots: ['T1:RUN', 'T2:WAIT'],
            visible: true,
          },
          {
            id: 'shared-heap',
            x: 370,
            y: 255,
            kind: 'heap',
            color: 'violet',
            label: 'Heap กลาง',
            sublabel: '96 MB รวม',
            metaSlots: ['Shared'],
            visible: true,
          },
          {
            id: 't2',
            x: 575,
            y: 255,
            kind: 'stack',
            color: 'blue',
            label: 'Threads 7..12',
            sublabel: 'รอ OS เรียกขึ้นรัน',
            metaSlots: ['T7:WAIT', 'T8:RUN'],
            visible: true,
          },
        ],
        links: [
          {
            id: 'sw-1',
            from: { x: 205, y: 210 },
            to: { x: 325, y: 148 },
            visible: true,
            color: 'amber',
            label: 'Save State',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#2dd4bf', speed: 1.3 },
          },
          {
            id: 'sw-2',
            from: { x: 535, y: 210 },
            to: { x: 415, y: 148 },
            visible: true,
            color: 'amber',
            label: 'Load State',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#38bdf8', speed: 1.3 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'THREADS', value: '12 ตัว', tone: 'flow', icon: 'users' },
          { label: 'ใช้ RAM', value: '96 MB', tone: 'hit', icon: 'db' },
          { label: 'สลับงานทิ้ง', value: '11%', tone: 'warn', icon: 'clock' },
          { label: 'งานจริง', value: '374 ops/s', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'os-switch-note',
          icon: 'clock',
          title: 'Context Switching',
          rows: [
            { label: 'CPU มีจริง', value: '4 แกน', accent: 'teal' },
            { label: 'OS แบ่งเวลา', value: 'สลับทีละเสี้ยววิ', accent: 'amber' },
          ],
          footnote: 'ทำให้ 12 งานดูเหมือนเดินไปพร้อมๆ กัน',
        },
      };
    }

    case 'switch_cost': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ต้นทุนของ Context Switch คือการเซฟ Register และข้อมูลเก่าใน CPU Cache เย็นลง',
        nodes: [
          makeCpuNode({ color: 'amber', badge: 'Cache Miss!', badgeTone: 'amber', metaSlots: ['L1/L2 COLD'] }),
          {
            id: 'reg',
            x: 185,
            y: 255,
            kind: 'doc',
            color: 'amber',
            label: '1. Save Registers',
            sublabel: 'จดตำแหน่งที่ทำค้าง',
            metaSlots: ['PC', 'SP', 'Regs'],
            visible: true,
          },
          {
            id: 'cache',
            x: 555,
            y: 255,
            kind: 'bucket',
            color: 'rose',
            label: '2. Cache Miss',
            sublabel: 'ข้อมูลเก่าโดนไล่ออก',
            badge: 'เสียเวลาดึงใหม่',
            badgeTone: 'fault',
            metaSlots: ['COLD!'],
            visible: true,
          },
        ],
        links: [
          {
            id: 'c1',
            from: { x: 225, y: 206 },
            to: { x: 332, y: 148 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.0 },
          },
          {
            id: 'c2',
            from: { x: 408, y: 148 },
            to: { x: 515, y: 206 },
            visible: true,
            color: 'rose',
            label: 'ล้าง L1/L2 Cache',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.1 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ต้นทุน #1', value: 'Save Regs', tone: 'warn', icon: 'cpu' },
          { label: 'ต้นทุน #2', value: 'Cache Miss', tone: 'fault', icon: 'alert' },
          { label: 'ความเร็ว L1', value: '~1 ns', tone: 'hit', icon: 'zap' },
          { label: 'ดึงจาก RAM', value: '~100 ns', tone: 'warn', icon: 'clock' },
        ],
        noteCard: {
          id: 'switch-cost-note',
          icon: 'pulse',
          title: 'สลับงานไม่ฟรี!',
          rows: [
            { label: 'เซฟ/โหลดสถานะ', value: 'กินรอบ CPU', accent: 'amber' },
            { label: 'CPU Cache เย็นลง', value: 'ช้าลง 100×', accent: 'rose' },
          ],
          footnote: 'ยิ่งสลับบ่อย งานจริงยิ่งเดินช้าลง',
        },
      };
    }

    case 'thrashing': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Thrashing เมื่อเปิด 48 Threads บน 4 แกน CPU เสียเวลาสลับงานถึง 76%',
        nodes: [
          makeCpuNode({ color: 'rose', badge: 'สลับทิ้ง 76%!', badgeTone: 'fault', fault: true }),
          {
            id: 't1',
            x: 165,
            y: 255,
            kind: 'stack',
            color: 'rose',
            label: 'Threads 1..24',
            sublabel: 'แทบไม่ได้ทำงานจริง',
            metaSlots: ['T22', 'T23', 'T24'],
            fault: true,
            visible: true,
          },
          {
            id: 'shared-heap',
            x: 370,
            y: 255,
            kind: 'heap',
            color: 'amber',
            label: 'Heap กลาง',
            sublabel: '240 MB รวม',
            metaSlots: ['240MB'],
            visible: true,
          },
          {
            id: 't2',
            x: 575,
            y: 255,
            kind: 'stack',
            color: 'rose',
            label: 'Threads 25..48',
            sublabel: 'Context Switch ถี่ยิบ!',
            badge: 'THRASHING!',
            badgeTone: 'fault',
            metaSlots: ['T46', 'T47', 'T48'],
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'th1',
            from: { x: 205, y: 210 },
            to: { x: 325, y: 148 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fbbf24', speed: 2.0 },
          },
          {
            id: 'th2',
            from: { x: 535, y: 210 },
            to: { x: 415, y: 148 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fbbf24', speed: 2.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'THREADS', value: '48 ตัว', tone: 'fault', icon: 'users' },
          { label: 'ใช้ RAM', value: '240 MB', tone: 'warn', icon: 'db' },
          { label: 'สลับงานทิ้ง', value: '76%', tone: 'fault', icon: 'alert' },
          { label: 'งานจริง', value: '96 ops/s', tone: 'fault', icon: 'zap' },
        ],
        noteCard: {
          id: 'thrash-note',
          icon: 'bolt',
          title: 'อาการ Thrashing',
          rows: [
            { label: '4 Threads (4 แกน)', value: '~412 ops/s', accent: 'teal' },
            { label: '48 Threads (ล้น)', value: '96 ops/s!', accent: 'rose' },
          ],
          footnote: 'ช้าลงกว่า 4 เท่า ทั้งที่เครื่องเดิม!',
        },
      };
    }

    case 'sizing_rule': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'กฎตั้งจำนวน Thread แยกตามงาน CPU-bound กับ I/O-bound',
        nodes: [
          makeCpuNode({ color: 'emerald', badge: 'งานจริงเต็มสปีด', badgeTone: 'teal' }),
          {
            id: 'cpu-bound',
            x: 185,
            y: 255,
            kind: 'cpu',
            color: 'emerald',
            label: 'CPU-bound',
            sublabel: 'คำนวณหนัก · แปลงรูป',
            badge: '≈ จำนวนแกน (4)',
            badgeTone: 'teal',
            metaSlots: ['1× CORES'],
            highlight: true,
            visible: true,
          },
          {
            id: 'io-bound',
            x: 555,
            y: 255,
            kind: 'database',
            color: 'blue',
            label: 'I/O-bound',
            sublabel: 'รอเน็ต · รอ Database',
            badge: 'สูงกว่าแกนได้',
            badgeTone: 'neutral',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'sz1',
            from: { x: 225, y: 206 },
            to: { x: 332, y: 148 },
            visible: true,
            color: 'emerald',
            label: '4 Threads',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'sz2',
            from: { x: 515, y: 206 },
            to: { x: 408, y: 148 },
            visible: true,
            color: 'blue',
            dashed: true,
            label: 'ระหว่างรอ CPU ว่าง',
            labelTone: 'neutral',
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 0.7 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'CPU-BOUND', value: '≈ 4 ตัว', tone: 'hit', icon: 'cpu' },
          { label: 'I/O-BOUND', value: 'ตั้งสูงได้', tone: 'flow', icon: 'db' },
          { label: 'สลับงานทิ้ง', value: '2%', tone: 'hit', icon: 'clock' },
          { label: 'งานจริง', value: '412 ops/s', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'sizing-note',
          icon: 'shield',
          title: 'ตั้ง Pool เท่าไรดี',
          rows: [
            { label: 'CPU-bound', value: '≈ CPU Cores', accent: 'teal' },
            { label: 'I/O-bound', value: 'สูงกว่า Cores ได้', accent: 'amber' },
          ],
          footnote: 'อย่าใส่เลข 200 ตายตัวโดยไม่ดูชนิดงาน',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'กำหนดจำนวน Worker ของงาน CPU-bound ตามจำนวนแกนจริงของเครื่อง',
          code: `import os from 'node:os';
const cpuCores = os.cpus().length; // เช่น 4 แกน
const workerCount = Math.max(1, cpuCores - 1); // เหลือ 1 แกนให้ OS/API`,
        },
      };
    }

    default:
      // recap
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'สรุป Process vs Thread และ Context Switching',
          nodes: [
            makeCpuNode({ color: 'emerald', badge: 'เลือกให้ถูกงาน', badgeTone: 'teal' }),
            {
              id: 'proc',
              x: 185,
              y: 255,
              kind: 'server',
              color: 'teal',
              label: 'Process',
              sublabel: 'แยก RAM · ปลอดภัยสูง',
              badge: '~48 MB/ตัว',
              badgeTone: 'teal',
              highlight: true,
              visible: true,
            },
            {
              id: 'thr',
              x: 555,
              y: 255,
              kind: 'stack',
              color: 'violet',
              label: 'Thread',
              sublabel: 'แชร์ Heap · เบาและไว',
              badge: '~4 MB/ตัว',
              badgeTone: 'violet',
              metaSlots: ['Stack แยก'],
              highlight: true,
              visible: true,
            },
          ],
          links: [
            {
              id: 'rp1',
              from: { x: 225, y: 206 },
              to: { x: 332, y: 148 },
              visible: true,
              color: 'teal',
              packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
            },
            {
              id: 'rp2',
              from: { x: 515, y: 206 },
              to: { x: 408, y: 148 },
              visible: true,
              color: 'violet',
              packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 0.9 },
            },
          ],
        },
        hud: [
          { label: 'PROCESS', value: 'แยก RAM', tone: 'hit', icon: 'shield' },
          { label: 'THREAD', value: 'แชร์ Heap', tone: 'flow', icon: 'users' },
          { label: 'CPU-BOUND', value: '≈ Cores', tone: 'hit', icon: 'cpu' },
          { label: 'THRASHING', value: 'ป้องกันแล้ว', tone: 'hit', icon: 'zap' },
        ],
      };
  }
}
