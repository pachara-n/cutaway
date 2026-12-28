import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function makeBankNodes(opts?: {
  bColor?: DioramaNodeSpec['color'];
  bSub?: string;
  bBadge?: string;
  bTone?: DioramaNodeSpec['badgeTone'];
  bFault?: boolean;
  appKind?: DioramaNodeSpec['kind'];
  appColor?: DioramaNodeSpec['color'];
  appLabel?: string;
  appSub?: string;
  appBadge?: string;
  appTone?: DioramaNodeSpec['badgeTone'];
  appFault?: boolean;
  dbColor?: DioramaNodeSpec['color'];
  dbSub?: string;
  dbBadge?: string;
  dbTone?: DioramaNodeSpec['badgeTone'];
  dbFault?: boolean;
}): DioramaNodeSpec[] {
  return [
    {
      id: 'client-a',
      x: 130,
      y: 255,
      kind: 'laptop',
      color: 'teal',
      label: 'เครื่อง A',
      sublabel: 'ถอน 800 ฿ (T0)',
      badge: 'อนุมัติ 800 ฿',
      badgeTone: 'teal',
      visible: true,
    },
    {
      id: 'app',
      x: 370,
      y: 255,
      kind: opts?.appKind ?? 'server',
      color: opts?.appColor ?? 'blue',
      label: opts?.appLabel ?? 'App Server',
      sublabel: opts?.appSub ?? 'if (bal >= 800)',
      badge: opts?.appBadge,
      badgeTone: opts?.appTone,
      fault: opts?.appFault,
      visible: true,
    },
    {
      id: 'db',
      x: 625,
      y: 255,
      kind: 'database',
      color: opts?.dbColor ?? 'violet',
      label: 'Database',
      sublabel: opts?.dbSub ?? 'balance = 200 ฿',
      badge: opts?.dbBadge,
      badgeTone: opts?.dbTone,
      fault: opts?.dbFault,
      visible: true,
    },
    {
      id: 'client-b',
      x: 370,
      y: 68,
      kind: 'laptop',
      color: opts?.bColor ?? 'amber',
      label: 'เครื่อง B',
      sublabel: opts?.bSub ?? 'ถอน 800 ฿',
      badge: opts?.bBadge,
      badgeTone: opts?.bTone,
      fault: opts?.bFault,
      visible: true,
    },
  ];
}

export function renderRaceStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'conc_vs_par': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Concurrency คือ 1 พ่อครัวสลับทำหลายงาน ส่วน Parallelism คือ 2 พ่อครัวทำพร้อมกันจริง',
        nodes: [
          {
            id: 'conc',
            x: 195,
            y: 255,
            kind: 'cpu',
            color: 'teal',
            label: 'Concurrency',
            sublabel: '1 แกน · สลับหลายงาน',
            badge: 'พ่อครัว 1 คน',
            badgeTone: 'teal',
            metaSlots: ['A', 'B', 'A', 'B'],
            highlight: true,
            visible: true,
          },
          {
            id: 'par',
            x: 555,
            y: 255,
            kind: 'cpu',
            color: 'violet',
            label: 'Parallelism',
            sublabel: '2+ แกน · ทำพร้อมกันจริง',
            badge: 'พ่อครัว 2 คน',
            badgeTone: 'violet',
            metaSlots: ['CORE1:A', 'CORE2:B'],
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'vs',
            from: { x: 260, y: 255 },
            to: { x: 490, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            label: 'คนละความหมาย',
            labelTone: 'neutral',
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'CONCURRENCY', value: 'สลับงาน', tone: 'hit', icon: 'clock' },
          { label: 'PARALLELISM', value: 'ทำพร้อมกัน', tone: 'flow', icon: 'cpu' },
          { label: '1 CPU CORE', value: 'Concur ได้', tone: 'hit', icon: 'zap' },
          { label: 'RACE COND.', value: 'เกิดได้ทั้งคู่', tone: 'warn', icon: 'alert' },
        ],
        noteCard: {
          id: 'conc-par-note',
          icon: 'flag',
          title: 'จำง่ายๆ ด้วยพ่อครัว',
          rows: [
            { label: 'Concurrency', value: '1 คนสลับต้ม+หั่น', accent: 'teal' },
            { label: 'Parallelism', value: '2 คนทำคนละจาน', accent: 'violet' },
          ],
          footnote: 'แค่สลับงานกันก็เกิด Race Condition ได้แล้ว!',
        },
      };
    }

    case 'serial_safe': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เครื่อง B มาช้ากว่าที่ T+3 ทำให้ A บันทึกยอด 200 เสร็จก่อนจึงรอดหวุดหวิด',
        nodes: makeBankNodes({
          bColor: 'emerald',
          bSub: 'มาช้า T+3',
          bBadge: 'ปฏิเสธ (200 < 800)',
          bTone: 'teal',
          appColor: 'amber',
          appBadge: 'รอดเพราะโชค!',
          appTone: 'amber',
          dbSub: 'balance = 200 ฿',
          dbBadge: 'จ่ายออก 800 ฿',
          dbTone: 'teal',
        }),
        links: [
          {
            id: 'a-app',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            label: 'T0–T2 เสร็จก่อน',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
          {
            id: 'b-app',
            from: { x: 370, y: 148 },
            to: { x: 370, y: 202 },
            visible: true,
            color: 'emerald',
            dashed: true,
            label: 'มาทีหลัง T+3',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#f59e0b', speed: 0.7 },
          },
          {
            id: 'app-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 0.8 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'เงินต้น DB', value: '1,000 ฿', tone: 'flow', icon: 'db' },
          { label: 'จ่ายออกรวม', value: '800 ฿', tone: 'hit', icon: 'shield' },
          { label: 'B มาช้า', value: 'T+3', tone: 'warn', icon: 'clock' },
          { label: 'เครื่อง B', value: 'ปฏิเสธ', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'serial-note',
          icon: 'clock',
          title: 'รอดเพราะมาคนละเวลา',
          rows: [
            { label: 'T0–T2 เครื่อง A', value: '1000 → 200 ฿', accent: 'teal' },
            { label: 'T+3 เครื่อง B', value: 'เห็น 200 (ปฏิเสธ)', accent: 'teal' },
          ],
          footnote: 'เทสในเครื่องเลยผ่านตลอดทั้งที่โค้ดมีช่องโหว่',
        },
      };
    }

    case 'rcw_gap': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'if (balance >= 800) แยกเป็น 3 ก้าว Read, Check, Write ที่มีช่องว่างตรงกลาง',
        nodes: [
          {
            id: 'read',
            x: 130,
            y: 255,
            kind: 'database',
            color: 'blue',
            label: '1. READ',
            sublabel: 'อ่านยอด = 1,000',
            metaSlots: ['1000'],
            visible: true,
          },
          {
            id: 'check',
            x: 370,
            y: 255,
            kind: 'cpu',
            color: 'amber',
            label: '2. CHECK',
            sublabel: 'if (1000 >= 800)',
            badge: 'ช่องว่างอันตราย!',
            badgeTone: 'fault',
            metaSlots: ['TRUE!'],
            fault: true,
            visible: true,
          },
          {
            id: 'write',
            x: 625,
            y: 255,
            kind: 'database',
            color: 'violet',
            label: '3. WRITE',
            sublabel: 'บันทึกยอด = 200',
            visible: true,
          },
        ],
        links: [
          {
            id: 'r-c',
            from: { x: 190, y: 255 },
            to: { x: 310, y: 255 },
            visible: true,
            color: 'amber',
            label: 'แทรกได้ตรงนี้!',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.0 },
          },
          {
            id: 'c-w',
            from: { x: 430, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            label: 'แทรกได้ตรงนี้!',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ก้าวที่ 1', value: 'READ', tone: 'flow', icon: 'db' },
          { label: 'ก้าวที่ 2', value: 'CHECK', tone: 'warn', icon: 'cpu' },
          { label: 'ก้าวที่ 3', value: 'WRITE', tone: 'fault', icon: 'alert' },
          { label: 'ATOMIC?', value: 'ไม่!', tone: 'fault', icon: 'zap' },
        ],
        noteCard: {
          id: 'rcw-note',
          icon: 'pulse',
          title: 'Check-Then-Act',
          rows: [
            { label: 'มองด้วยตา', value: 'เหมือน 1 คำสั่ง', accent: 'amber' },
            { label: 'ความจริง', value: 'แยก 3 จังหวะ', accent: 'rose' },
          ],
          footnote: 'ตราบใดที่ไม่ใช่ Atomic ใครก็แทรกกลางได้',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'แพตเทิร์นอันตราย Read → Check → Write ที่ AI ชอบเขียนให้บ่อยสุด',
          code: `const bal = await db.getBalance(1);          // 1. READ
if (bal >= 800) {                            // 2. CHECK
  await db.setBalance(1, bal - 800);         // 3. WRITE (สายไปแล้ว!)
}`,
        },
      };
    }

    case 'interleave': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เครื่อง B กดแทรกคิวที่ T+1 อ่านยอด 1,000 ก่อน A เขียนเสร็จ ทำให้จ่ายเงิน 1,600 บาท',
        nodes: makeBankNodes({
          bColor: 'rose',
          bSub: 'แทรกคิว T+1!',
          bBadge: 'เห็น 1,000 ฿!',
          bTone: 'fault',
          bFault: true,
          appColor: 'rose',
          appBadge: 'ผ่านทั้งคู่!',
          appTone: 'fault',
          appFault: true,
          dbColor: 'rose',
          dbSub: 'เงินต้นมีแค่ 1,000 ฿',
          dbBadge: 'จ่ายออก 1,600 ฿!',
          dbTone: 'fault',
          dbFault: true,
        }),
        links: [
          {
            id: 'a-app',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            label: 'T0: อ่าน 1,000',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#fb7185', speed: 1.3 },
          },
          {
            id: 'b-app',
            from: { x: 370, y: 148 },
            to: { x: 370, y: 202 },
            visible: true,
            color: 'rose',
            label: 'T+1: อ่าน 1,000!',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185', speed: 1.4 },
          },
          {
            id: 'app-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            label: 'Double-Spend!',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.6 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'เงินต้น DB', value: '1,000 ฿', tone: 'flow', icon: 'db' },
          { label: 'จ่ายออกรวม', value: '1,600 ฿!', tone: 'fault', icon: 'alert' },
          { label: 'เครื่อง A', value: 'จ่าย 800 ฿', tone: 'hit', icon: 'zap' },
          { label: 'เครื่อง B', value: 'จ่ายซ้ำ!', tone: 'fault', icon: 'zap' },
        ],
        noteCard: {
          id: 'interleave-note',
          icon: 'bolt',
          title: 'Double-Spend!',
          rows: [
            { label: 'T0 เครื่อง A อ่าน', value: '1,000 ฿', accent: 'amber' },
            { label: 'T1 เครื่อง B อ่าน', value: '1,000 ฿ (เก่า!)', accent: 'rose' },
          ],
          footnote: 'ผ่าน if (1000 >= 800) ทั้งคู่ เงินเลยออกเกินยอด',
        },
      };
    }

    case 'same_tick': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'กดพร้อมกันเป๊ะ T+0 เกิดทั้ง Double-Spend และ Lost Update เขียนทับยอด 200',
        nodes: makeBankNodes({
          bColor: 'rose',
          bSub: 'กดพร้อมกัน T+0!',
          bBadge: 'เขียน 200 ทับ!',
          bTone: 'fault',
          bFault: true,
          appColor: 'rose',
          appBadge: 'Lost Update!',
          appTone: 'fault',
          appFault: true,
          dbColor: 'rose',
          dbSub: 'DB โชว์ 200 (หลอกตา)',
          dbBadge: 'หายจริง 1,600 ฿',
          dbTone: 'fault',
          dbFault: true,
        }),
        links: [
          {
            id: 'a-app',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            label: 'T0: เขียน 200',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
          {
            id: 'b-app',
            from: { x: 370, y: 148 },
            to: { x: 370, y: 202 },
            visible: true,
            color: 'rose',
            label: 'T0: เขียน 200 ทับ!',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
          {
            id: 'app-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.7 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'DB โชว์เหลือ', value: '200 ฿', tone: 'warn', icon: 'db' },
          { label: 'จ่ายจริง', value: '1,600 ฿!', tone: 'fault', icon: 'alert' },
          { label: 'ส่วนต่างหาย', value: '-800 ฿', tone: 'fault', icon: 'zap' },
          { label: 'B OFFSET', value: 'T+0', tone: 'fault', icon: 'clock' },
        ],
        noteCard: {
          id: 'same-tick-note',
          icon: 'flag',
          title: 'Lost Update',
          rows: [
            { label: 'เงินสดออกตู้', value: '1,600 ฿', accent: 'rose' },
            { label: 'ในบัญชีหายไป', value: 'แค่ 800 ฿!', accent: 'amber' },
          ],
          footnote: 'T+0, T+1, T+2 พังหมด รอดแค่ T+3',
        },
      };
    }

    case 'local_lock_fail': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ล็อกใน RAM ของ App Server เครื่องเดียว กันข้ามเครื่องไม่ได้เมื่อมีหลาย Server',
        nodes: [
          {
            id: 'srv1',
            x: 165,
            y: 255,
            kind: 'server',
            color: 'amber',
            label: 'App Server #1',
            sublabel: 'ล็อก RAM ของตัวเอง',
            badge: 'Lock #1',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'srv2',
            x: 370,
            y: 68,
            kind: 'server',
            color: 'rose',
            label: 'App Server #2',
            sublabel: 'ไม่เห็นล็อก #1!',
            badge: 'Lock #2 (แยก!)',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'db',
            x: 590,
            y: 255,
            kind: 'database',
            color: 'rose',
            label: 'Database กลาง',
            sublabel: 'โดนยิงพร้อมกันอยู่ดี!',
            badge: 'ยังพัง!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 's1-db',
            from: { x: 225, y: 255 },
            to: { x: 528, y: 255 },
            visible: true,
            color: 'amber',
            label: 'ทะลุจาก #1',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.2 },
          },
          {
            id: 's2-db',
            from: { x: 425, y: 120 },
            to: { x: 550, y: 205 },
            visible: true,
            color: 'rose',
            label: 'ทะลุจาก #2!',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'APP SERVER', value: 'หลายเครื่อง', tone: 'warn', icon: 'users' },
          { label: 'IN-MEMORY LOCK', value: 'แยกกัน!', tone: 'fault', icon: 'alert' },
          { label: 'ข้ามเครื่อง', value: 'กันไม่ได้', tone: 'fault', icon: 'shield' },
          { label: 'ต้องล็อกที่', value: 'Database', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'local-lock-note',
          icon: 'bolt',
          title: 'ทำไม Mutex ในโค้ดไม่พอ',
          rows: [
            { label: 'Dev (1 เครื่อง)', value: 'ดูเหมือนรอด', accent: 'amber' },
            { label: 'Prod (4 เครื่อง)', value: 'ล็อกคนละตัว!', accent: 'rose' },
          ],
          footnote: 'ตัวคุมคิวต้องอยู่ที่จุดกลางที่ทุกเครื่องแชร์กัน',
        },
      };
    }

    case 'atomic_cas': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Atomic Conditional Update ยุบ Read+Check+Write เป็นคำสั่งเดียวใน Database',
        nodes: makeBankNodes({
          bColor: 'violet',
          bSub: 'รอคิว T+1..T+2',
          bBadge: 'ปฏิเสธ (200 < 800)',
          bTone: 'teal',
          appKind: 'shield',
          appColor: 'teal',
          appLabel: 'Atomic Guard',
          appSub: 'WHERE balance >= 800',
          appBadge: 'คำสั่งเดียวจบ!',
          appTone: 'teal',
          dbColor: 'emerald',
          dbSub: 'balance = 200 ฿',
          dbBadge: 'จ่ายออก 800 ฿',
          dbTone: 'teal',
        }),
        links: [
          {
            id: 'a-app',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            label: 'A ทำก่อน',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
          {
            id: 'b-app',
            from: { x: 370, y: 148 },
            to: { x: 370, y: 202 },
            visible: true,
            color: 'violet',
            dashed: true,
            label: 'B ต่อคิวรอ',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 0.6 },
          },
          {
            id: 'app-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'Atomic SQL',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.8 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'จ่ายออกรวม', value: '800 ฿', tone: 'hit', icon: 'shield' },
          { label: 'DB เหลือ', value: '200 ฿', tone: 'hit', icon: 'db' },
          { label: 'เครื่อง B', value: 'ปฏิเสธ', tone: 'hit', icon: 'zap' },
          { label: 'ทุก T+0..T+3', value: 'รอด 100%', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'atomic-note',
          icon: 'shield',
          title: 'Atomic Conditional Update',
          rows: [
            { label: 'A (1000 >= 800)', value: '1 row updated', accent: 'teal' },
            { label: 'B (200 >= 800)', value: '0 rows updated', accent: 'violet' },
          ],
          footnote: 'รอด 100% ทุกจังหวะ แม้มี 10 App Servers',
        },
        codeSnippet: {
          language: 'sql',
          caption: 'ยุบ Read + Check + Write เป็นคำสั่งเดียวใน Database (เช็ก rowCount === 1)',
          code: `UPDATE accounts
SET balance = balance - 800
WHERE id = 1 AND balance >= 800;`,
        },
      };
    }

    case 'row_lock': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ใช้ Database Row Lock (SELECT FOR UPDATE) เมื่อมีหลายขั้นตอนใน Transaction',
        nodes: makeBankNodes({
          bColor: 'violet',
          bSub: 'WAIT_LOCK',
          bBadge: 'รอ A Commit',
          bTone: 'violet',
          appKind: 'shield',
          appColor: 'violet',
          appLabel: 'Transaction',
          appSub: 'SELECT FOR UPDATE',
          appBadge: 'ล็อกเฉพาะแถวนี้',
          appTone: 'violet',
          dbColor: 'emerald',
          dbSub: 'แถว id=1 ถูกล็อก',
          dbBadge: 'เรียงคิวแม่นยำ',
          dbTone: 'teal',
        }),
        links: [
          {
            id: 'a-app',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            label: 'ถือ Lock',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#a78bfa', speed: 0.9 },
          },
          {
            id: 'b-app',
            from: { x: 370, y: 148 },
            to: { x: 370, y: 202 },
            visible: true,
            color: 'violet',
            dashed: true,
            label: 'รอปลดล็อก',
            labelTone: 'violet',
            packet: { mode: 'none' },
          },
          {
            id: 'app-db',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'violet',
            label: 'ล็อกแถว id=1',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#34d399', speed: 0.8 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'กลไก', value: 'Row Lock', tone: 'flow', icon: 'shield' },
          { label: 'ขอบเขต', value: 'เฉพาะแถว', tone: 'hit', icon: 'db' },
          { label: 'A → B', value: 'ต่อคิวอัตโนมัติ', tone: 'hit', icon: 'clock' },
          { label: 'เหมาะกับ', value: 'หลายตาราง', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'rowlock-note',
          icon: 'shield',
          title: 'เลือก Atomic หรือ Row Lock',
          rows: [
            { label: 'แก้คอลัมน์เดียว', value: 'Atomic UPDATE', accent: 'teal' },
            { label: 'มีหลายเงื่อนไข/ตาราง', value: 'FOR UPDATE', accent: 'violet' },
          ],
          footnote: 'ล็อกเฉพาะแถวที่เกี่ยวข้อง คนอื่นไม่โดนขวาง',
        },
        codeSnippet: {
          language: 'sql',
          caption: 'Row Lock ใน Transaction เมื่อต้องตรวจหลายเงื่อนไขก่อนหักยอด',
          code: `BEGIN;
SELECT balance FROM accounts WHERE id = 1 FOR UPDATE;
-- เช็กเงื่อนไขเพิ่ม / บันทึกตาราง ledger
UPDATE accounts SET balance = balance - 800 WHERE id = 1;
COMMIT;`,
        },
      };
    }

    case 'test_concurrent': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ทดสอบยิงคำขอพร้อมกันหลายเส้นด้วย Promise.all เพื่อพิสูจน์ว่าไม่มี Double-Spend',
        nodes: [
          {
            id: 'test',
            x: 155,
            y: 255,
            kind: 'laptop',
            color: 'teal',
            label: 'Concurrent Test',
            sublabel: 'Promise.all([10 req])',
            badge: 'ยิงพร้อมกันจริง',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'guard',
            x: 370,
            y: 255,
            kind: 'shield',
            color: 'emerald',
            label: 'Atomic Guard',
            sublabel: 'ผ่านได้แค่ 1 เส้น',
            badge: '1 OK · 9 REJECT',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'db',
            x: 615,
            y: 255,
            kind: 'database',
            color: 'emerald',
            label: 'Database',
            sublabel: 'จ่ายรวม 800 ฿ เป๊ะ',
            badge: '0 Race!',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 't-g',
            from: { x: 215, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            label: '10 คำขอพร้อมกัน',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.5 },
          },
          {
            id: 'g-db',
            from: { x: 428, y: 255 },
            to: { x: 555, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'ผ่าน 1 เส้น',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.7 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ยิงพร้อมกัน', value: '10 คำขอ', tone: 'flow', icon: 'users' },
          { label: 'สำเร็จ', value: '1 คำขอ', tone: 'hit', icon: 'shield' },
          { label: 'ถูกปฏิเสธ', value: '9 คำขอ', tone: 'hit', icon: 'zap' },
          { label: 'DOUBLE-SPEND', value: '0', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'test-conc-note',
          icon: 'bolt',
          title: 'จับบั๊กก่อนขึ้น Prod',
          rows: [
            { label: 'Unit Test ทีละเส้น', value: 'ไม่เจอ Race', accent: 'rose' },
            { label: 'Promise.all() ยิงซ้อน', value: 'พิสูจน์ได้จริง', accent: 'teal' },
          ],
          footnote: 'ทดสอบจุดเงิน/สต็อก/โควตาด้วยโหลดพร้อมกันเสมอ',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'ยิงถอนเงินพร้อมกัน 10 คำขอแล้วตรวจว่าสำเร็จแค่ 1 ครั้ง',
          code: `const results = await Promise.all(
  Array.from({ length: 10 }, () => withdraw(accountId, 800))
);
expect(results.filter((r) => r.ok)).toHaveLength(1);`,
        },
      };
    }

    default:
      // recap
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'สรุป Concurrency, Race Condition และ Atomic Guard',
          nodes: makeBankNodes({
            bColor: 'teal',
            bSub: 'ต่อคิวปลอดภัย',
            bBadge: 'ปฏิเสธถูกต้อง',
            bTone: 'teal',
            appKind: 'shield',
            appColor: 'emerald',
            appLabel: 'Atomic / Lock',
            appSub: 'ที่ Database กลาง',
            appBadge: '0 Double-Spend',
            appTone: 'teal',
            dbColor: 'emerald',
            dbSub: 'balance = 200 ฿',
            dbBadge: 'ยอดตรง 100%',
            dbTone: 'teal',
          }),
          links: [
            {
              id: 'a-app',
              from: { x: 185, y: 255 },
              to: { x: 312, y: 255 },
              visible: true,
              color: 'teal',
              packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
            },
            {
              id: 'b-app',
              from: { x: 370, y: 148 },
              to: { x: 370, y: 202 },
              visible: true,
              color: 'teal',
              dashed: true,
              packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.6 },
            },
            {
              id: 'app-db',
              from: { x: 428, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'emerald',
              packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.9 },
            },
          ],
        },
        hud: [
          { label: 'RACE COND.', value: 'ปิดช่องโหว่', tone: 'hit', icon: 'shield' },
          { label: 'ตัวป้องกัน', value: 'Atomic SQL', tone: 'hit', icon: 'db' },
          { label: 'หลาย SERVER', value: 'ปลอดภัย', tone: 'hit', icon: 'users' },
          { label: 'จ่ายออกรวม', value: '800 ฿ เป๊ะ', tone: 'hit', icon: 'zap' },
        ],
      };
  }
}
