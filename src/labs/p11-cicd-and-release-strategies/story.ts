import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function baseNodes(opts: {
  uSub?: string;
  uBadge?: string;
  uTone?: DioramaNodeSpec['badgeTone'];
  lbKind?: DioramaNodeSpec['kind'];
  lbColor?: DioramaNodeSpec['color'];
  lbLabel?: string;
  lbSub?: string;
  lbBadge?: string;
  lbTone?: DioramaNodeSpec['badgeTone'];
  lbFault?: boolean;
  lbHighlight?: boolean;
  appKind?: DioramaNodeSpec['kind'];
  appColor?: DioramaNodeSpec['color'];
  appLabel?: string;
  appSub?: string;
  appBadge?: string;
  appTone?: DioramaNodeSpec['badgeTone'];
  appFault?: boolean;
  appHighlight?: boolean;
  appSlots?: string[];
  extraNodes?: DioramaNodeSpec[];
}): DioramaNodeSpec[] {
  return [
    {
      id: 'users',
      x: 130,
      y: 255,
      kind: 'laptop',
      color: 'blue',
      label: 'ผู้ใช้จริง',
      sublabel: opts.uSub ?? '100% ทราฟฟิก',
      badge: opts.uBadge,
      badgeTone: opts.uTone,
      visible: true,
    },
    {
      id: 'lb',
      x: 370,
      y: 255,
      kind: opts.lbKind ?? 'server',
      color: opts.lbColor ?? 'blue',
      label: opts.lbLabel ?? 'Load Balancer',
      sublabel: opts.lbSub,
      badge: opts.lbBadge,
      badgeTone: opts.lbTone,
      fault: opts.lbFault,
      highlight: opts.lbHighlight,
      visible: true,
    },
    {
      id: 'app',
      x: 620,
      y: 255,
      kind: opts.appKind ?? 'server',
      color: opts.appColor ?? 'emerald',
      label: opts.appLabel ?? 'App Servers',
      sublabel: opts.appSub,
      badge: opts.appBadge,
      badgeTone: opts.appTone,
      fault: opts.appFault,
      highlight: opts.appHighlight,
      metaSlots: opts.appSlots,
      visible: true,
    },
    ...(opts.extraNodes ?? []),
  ];
}

export function renderReleaseStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'big_bang': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Big-Bang Deploy หยุดเว็บเก่าแล้ววางของใหม่ทับทีเดียว 100% ทำให้เกิด Downtime และเสี่ยงพังยกแผง',
        nodes: baseNodes({
          uBadge: 'เว็บล่ม 3 นาที!',
          uTone: 'fault',
          lbColor: 'rose',
          lbSub: 'ปิดรับคำขอ',
          lbBadge: 'Downtime',
          lbTone: 'fault',
          lbFault: true,
          appColor: 'rose',
          appLabel: 'v2 (100%)',
          appSub: 'ทับทั้งหมดทีเดียว',
          appBadge: 'Blast Radius 100%',
          appTone: 'fault',
          appFault: true,
        }),
        links: [
          {
            id: 'u-l',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            dashed: true,
            fault: true,
            label: '503 Maintenance',
            labelTone: 'fault',
            packet: { mode: 'none' },
          },
          {
            id: 'l-a',
            from: { x: 428, y: 255 },
            to: { x: 560, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'Deploy ทับหมด',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'DOWNTIME', value: '~3 นาที', tone: 'fault', icon: 'clock' },
          { label: 'BLAST RADIUS', value: '100%', tone: 'fault', icon: 'alert' },
          { label: 'ต้นทุนเครื่อง', value: '1.0x', tone: 'hit', icon: 'cpu' },
          { label: 'ROLLBACK', value: '5–15 นาที', tone: 'fault', icon: 'zap' },
        ],
        noteCard: {
          id: 'bigbang-card',
          icon: 'flag',
          title: 'ปัญหาของ Big-Bang',
          rows: [
            { label: 'ช่วงอัปเดต', value: 'ลูกค้าเข้าเว็บไม่ได้', accent: 'rose' },
            { label: 'ถ้า v2 มีบั๊ก', value: 'โดนพร้อมกันทุกคน', accent: 'rose' },
          ],
          footnote: 'ต้นทุนเครื่องถูกสุด (1x) แต่ความเสี่ยงสูงสุด',
        },
      };
    }

    case 'build_once': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'หลักการ Build Once Deploy Everywhere แพ็ก Image เดียวกันแล้วส่งต่อไปยัง Staging และ Production',
        nodes: [
          {
            id: 'ci',
            x: 135,
            y: 255,
            kind: 'cpu',
            color: 'violet',
            label: '1. Build & Test',
            sublabel: 'sha256:9f82a1',
            badge: 'Build ครั้งเดียว!',
            badgeTone: 'violet',
            highlight: true,
            visible: true,
          },
          {
            id: 'stg',
            x: 375,
            y: 255,
            kind: 'server',
            color: 'amber',
            label: '2. Staging',
            sublabel: 'Image SHA เดิม',
            badge: 'สลับแค่ Env/Config',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'prod',
            x: 615,
            y: 255,
            kind: 'server',
            color: 'emerald',
            label: '3. Production',
            sublabel: 'Image SHA เดิมเป๊ะ!',
            badge: 'มั่นใจตรงที่เทส',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-s',
            from: { x: 195, y: 255 },
            to: { x: 315, y: 255 },
            visible: true,
            color: 'violet',
            label: 'Promote Digest',
            labelTone: 'violet',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 0.9 },
          },
          {
            id: 's-p',
            from: { x: 435, y: 255 },
            to: { x: 555, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'sha256:9f82a1',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ARTIFACT', value: 'Build 1 ครั้ง', tone: 'hit', icon: 'db' },
          { label: 'STAGING → PROD', value: 'SHA เดิมเป๊ะ', tone: 'hit', icon: 'shield' },
          { label: 'CONFIG / ENV', value: 'ฉีดตอนรัน', tone: 'flow', icon: 'zap' },
          { label: 'ความมั่นใจ', value: 'สูงมาก', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'build-once-card',
          icon: 'shield',
          title: 'Build Once, Deploy Everywhere',
          rows: [
            { label: 'ห้ามทำ', value: 'docker build ซ้ำบน Prod', accent: 'rose' },
            { label: 'ควรทำ', value: 'Promote Image Digest เดิม', accent: 'teal' },
          ],
          footnote: 'การันตีว่าโค้ดที่ผ่านเทสบน Staging คือชุดเดียวกับที่ขึ้นจริง',
        },
      };
    }

    case 'rolling': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Rolling Update ทยอยสลับจาก v1 เป็น v2 ทีละเครื่องโดยไม่มี Downtime',
        nodes: baseNodes({
          uBadge: '0s Downtime!',
          uTone: 'teal',
          lbColor: 'teal',
          lbSub: 'กระจายเข้า v1 และ v2',
          lbBadge: '50% v1 · 50% v2',
          lbTone: 'amber',
          lbHighlight: true,
          appColor: 'amber',
          appLabel: 'v1 + v2 ปนกัน',
          appSub: 'สลับทีละ Pod',
          appBadge: 'ประหยัด 1.2x เครื่อง',
          appTone: 'amber',
          appSlots: ['V1', 'V2'],
        }),
        links: [
          {
            id: 'u-l',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
          {
            id: 'l-a',
            from: { x: 428, y: 255 },
            to: { x: 560, y: 255 },
            visible: true,
            color: 'amber',
            label: 'ทยอยสลับทีละตัว',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'DOWNTIME', value: '0 วินาที', tone: 'hit', icon: 'clock' },
          { label: 'ต้นทุนเครื่อง', value: '~1.2x', tone: 'hit', icon: 'cpu' },
          { label: 'BLAST RADIUS', value: 'ปานกลาง (30–50%)', tone: 'warn', icon: 'alert' },
          { label: 'ROLLBACK', value: '1–3 นาที', tone: 'warn', icon: 'zap' },
        ],
        noteCard: {
          id: 'rolling-card',
          icon: 'pulse',
          title: 'จุดเด่น-จุดระวังของ Rolling',
          rows: [
            { label: 'ข้อดี', value: 'ประหยัดเครื่องสุด ไม่มีล่ม', accent: 'teal' },
            { label: 'ข้อระวัง', value: 'v1 กับ v2 วิ่งปนกันชั่วคราว', accent: 'amber' },
          ],
          footnote: 'เป็นค่าเริ่มต้นยอดนิยมของ Kubernetes Deployment',
        },
      };
    }

    case 'readiness': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Readiness Probe เช็ก /healthz ก่อน Load Balancer เปิดรับทราฟฟิกเข้า v2',
        nodes: baseNodes({
          lbKind: 'shield',
          lbColor: 'teal',
          lbLabel: 'Load Balancer',
          lbSub: 'เช็ก /healthz ก่อนส่งงาน',
          lbBadge: 'Readiness Probe',
          lbTone: 'teal',
          lbHighlight: true,
          appColor: 'emerald',
          appLabel: 'Pod v2 (กำลังเปิด)',
          appSub: '200 OK → ค่อยส่งทราฟฟิก',
          appBadge: 'พร้อมรับงาน!',
          appTone: 'teal',
          extraNodes: [
            {
              id: 'probe',
              x: 370,
              y: 68,
              kind: 'cpu',
              color: 'violet',
              label: 'GET /healthz',
              sublabel: 'ยังไม่พร้อม → ยังไม่ส่ง',
              badge: 'กัน 502 ตอนบูต',
              badgeTone: 'violet',
              visible: true,
            },
          ],
        }),
        links: [
          {
            id: 'u-l',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
          {
            id: 'l-p',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'violet',
            label: 'ตรวจความพร้อม',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 0.8 },
          },
          {
            id: 'l-a',
            from: { x: 428, y: 255 },
            to: { x: 560, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'ผ่านแล้วค่อยจ่ายงาน',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'READINESS', value: '/healthz', tone: 'hit', icon: 'shield' },
          { label: 'ขณะบูต', value: 'ยังไม่จ่ายทราฟฟิก', tone: 'hit', icon: 'clock' },
          { label: 'เมื่อพร้อม', value: '200 OK → เปิดรับ', tone: 'hit', icon: 'zap' },
          { label: '502 ERROR', value: '0%', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'probe-card',
          icon: 'shield',
          title: 'คู่กับ Graceful Shutdown',
          rows: [
            { label: 'ตอนเกิด (v2)', value: 'Readiness Probe', accent: 'teal' },
            { label: 'ตอนปิด (v1)', value: 'SIGTERM + Drain', accent: 'violet' },
          ],
          footnote: 'ครบคู่นี้ Deploy กี่รอบลูกค้าก็แทบไม่รู้สึกเลย',
        },
      };
    }

    case 'db_trap': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ช่วง Zero-Downtime Deploy มี v1 กับ v2 ใช้ Database เดียวกัน ถ้าแก้ชื่อคอลัมน์ทันที v1 จะพัง',
        nodes: baseNodes({
          lbColor: 'amber',
          lbLabel: 'v1 + v2 รันคู่กัน',
          lbSub: 'ระหว่าง Rolling Update',
          lbBadge: 'ชนกันที่ DB!',
          lbTone: 'amber',
          appKind: 'database',
          appColor: 'rose',
          appLabel: 'Database (RENAME)',
          appSub: 'name → full_name ทันที',
          appBadge: 'v1 หาคอลัมน์ไม่เจอ!',
          appTone: 'fault',
          appFault: true,
          extraNodes: [
            {
              id: 'v1',
              x: 370,
              y: 68,
              kind: 'server',
              color: 'rose',
              label: 'Pod v1 (ยังรันอยู่)',
              sublabel: 'SELECT name ...',
              badge: '500 Error!',
              badgeTone: 'fault',
              fault: true,
              visible: true,
            },
          ],
        }),
        links: [
          {
            id: 'u-l',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
          },
          {
            id: 'l-v1',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'v1 พังทันที!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.3 },
          },
          {
            id: 'l-d',
            from: { x: 428, y: 255 },
            to: { x: 560, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'คอลัมน์หาย!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.3 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'DB MIGRATION', value: 'DROP / RENAME', tone: 'fault', icon: 'alert' },
          { label: 'POD V1', value: '500 Crash!', tone: 'fault', icon: 'cpu' },
          { label: 'POD V2', value: 'ทำงานปกติ', tone: 'hit', icon: 'zap' },
          { label: 'ทางแก้', value: 'Expand-Contract', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'db-trap-card',
          icon: 'bolt',
          title: 'กับดักสัมภาษณ์สุดคลาสสิก',
          rows: [
            { label: 'ต้นเหตุ', value: 'v1 และ v2 แชร์ DB เดียวกัน', accent: 'amber' },
            { label: 'ห้ามทำทันที', value: 'RENAME หรือ DROP คอลัมน์', accent: 'rose' },
          ],
          footnote: 'AI ชอบเจน Migration แบบแก้ชื่อทันทีซึ่งทำเว็บล่มกลาง Rolling',
        },
      };
    }

    case 'expand_contract': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Expand and Contract Migration เพิ่มคอลัมน์ใหม่ก่อน ให้ v1 และ v2 ทำงานได้ทั้งคู่ แล้วค่อยลบของเก่าทีหลัง',
        nodes: [
          {
            id: 'e1',
            x: 145,
            y: 255,
            kind: 'database',
            color: 'teal',
            label: '1. Expand',
            sublabel: 'เพิ่ม full_name (nullable)',
            badge: 'v1 ยังไม่พัง!',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'e2',
            x: 375,
            y: 255,
            kind: 'server',
            color: 'emerald',
            label: '2. Deploy v2',
            sublabel: 'เขียนทั้ง name & full_name',
            badge: 'Backfill ข้อมูลเก่า',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'e3',
            x: 605,
            y: 255,
            kind: 'shield',
            color: 'violet',
            label: '3. Contract',
            sublabel: 'ค่อยลบ name ในรอบถัดไป',
            badge: 'Backward-Compatible',
            badgeTone: 'violet',
            visible: true,
          },
        ],
        links: [
          {
            id: '1-2',
            from: { x: 205, y: 255 },
            to: { x: 315, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: '2-3',
            from: { x: 435, y: 255 },
            to: { x: 545, y: 255 },
            visible: true,
            color: 'violet',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ขั้นที่ 1', value: 'Expand (เพิ่ม)', tone: 'hit', icon: 'db' },
          { label: 'ขั้นที่ 2', value: 'Deploy & Backfill', tone: 'hit', icon: 'zap' },
          { label: 'ขั้นที่ 3', value: 'Contract (ลบ)', tone: 'flow', icon: 'shield' },
          { label: 'V1 + V2', value: 'ไม่ชนกัน!', tone: 'hit', icon: 'clock' },
        ],
        codeSnippet: {
          language: 'sql',
          caption: 'Expand-and-Contract: ทำให้ Schema รองรับทั้ง v1 และ v2 พร้อมกันเสมอ',
          code: `-- รอบที่ 1 (Expand): เพิ่มคอลัมน์ใหม่แบบ nullable ให้ v1 ทำงานต่อได้
ALTER TABLE users ADD COLUMN full_name TEXT;
-- รอบที่ 2: Deploy v2 (Dual-write) + Backfill แถวเก่าทั้งหมด
-- รอบที่ 3 (Contract): เมื่อไม่มี v1 เหลือแล้วค่อยลบคอลัมน์เดิม
ALTER TABLE users DROP COLUMN name;`,
        },
      };
    }

    case 'blue_green': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Blue-Green Deploy เตรียม Green เต็มกำลังคู่กับ Blue สลับทีเดียวและ Rollback ได้ในไม่กี่วินาที',
        nodes: [
          {
            id: 'lb',
            x: 150,
            y: 255,
            kind: 'shield',
            color: 'teal',
            label: 'Router Switch',
            sublabel: 'สับสวิตช์ทีเดียว',
            badge: 'Rollback < 5 วิ!',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'green',
            x: 380,
            y: 255,
            kind: 'server',
            color: 'emerald',
            label: 'Green (v2 · 100%)',
            sublabel: 'รับทราฟฟิกจริง',
            badge: 'Active',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'blue',
            x: 610,
            y: 255,
            kind: 'server',
            color: 'blue',
            label: 'Blue (v1 · 100%)',
            sublabel: 'อุ่นเครื่องรอสลับกลับ',
            badge: 'Standby (2.0x)',
            badgeTone: 'amber',
            visible: true,
          },
        ],
        links: [
          {
            id: 'l-g',
            from: { x: 210, y: 255 },
            to: { x: 320, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'ทราฟฟิก 100%',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'g-b',
            from: { x: 440, y: 255 },
            to: { x: 550, y: 255 },
            visible: true,
            color: 'amber',
            dashed: true,
            label: 'ดีดกลับทันทีถ้าพัง',
            labelTone: 'amber',
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'DOWNTIME', value: '0 วินาที', tone: 'hit', icon: 'clock' },
          { label: 'ROLLBACK', value: '< 5 วินาที!', tone: 'hit', icon: 'zap' },
          { label: 'ต้นทุนเครื่อง', value: '2.0x (ชั่วคราว)', tone: 'warn', icon: 'cpu' },
          { label: 'BLAST RADIUS', value: '100% (สับทีเดียว)', tone: 'warn', icon: 'alert' },
        ],
        noteCard: {
          id: 'bg-card',
          icon: 'bolt',
          title: 'Blue-Green Trade-off',
          rows: [
            { label: 'จุดแข็ง', value: 'Rollback เร็วที่สุดในโลก', accent: 'teal' },
            { label: 'ต้นทุน', value: 'จ่ายเครื่องเพิ่ม 2 เท่า', accent: 'amber' },
          ],
          footnote: 'ต้องเปิดเครื่องชุดใหม่เต็มกำลังคู่ขนานชุดเก่าช่วงปล่อยของ',
        },
      };
    }

    case 'canary': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Canary Release ส่งทราฟฟิกจริงแค่ 5% ไปทดสอบบน v2 เพื่อคุม Blast Radius ให้เล็กที่สุด',
        nodes: baseNodes({
          uBadge: 'คุมความเสี่ยงต่ำสุด',
          uTone: 'teal',
          lbKind: 'shield',
          lbColor: 'violet',
          lbLabel: 'Traffic Split',
          lbSub: '95% v1 · 5% v2',
          lbBadge: 'Canary 5%',
          lbTone: 'violet',
          lbHighlight: true,
          appColor: 'emerald',
          appLabel: 'v1 (95%) + v2 (5%)',
          appSub: 'ลองสนามกับผู้ใช้จริง',
          appBadge: 'Blast Radius 5%!',
          appTone: 'teal',
          appSlots: ['95% V1', '5% V2'],
        }),
        links: [
          {
            id: 'u-l',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
          {
            id: 'l-a',
            from: { x: 428, y: 255 },
            to: { x: 560, y: 255 },
            visible: true,
            color: 'violet',
            label: '5% → 20% → 50% → 100%',
            labelTone: 'violet',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'DOWNTIME', value: '0 วินาที', tone: 'hit', icon: 'clock' },
          { label: 'BLAST RADIUS', value: '5–10%!', tone: 'hit', icon: 'shield' },
          { label: 'ต้นทุนเครื่อง', value: '~1.1x', tone: 'hit', icon: 'cpu' },
          { label: 'ROLLBACK', value: 'อัตโนมัติ (ไว)', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'canary-card',
          icon: 'shield',
          title: 'ทำไม Canary นิยมสุด',
          rows: [
            { label: 'ถ้า v2 พัง', value: 'กระทบแค่ 5% ของผู้ใช้', accent: 'teal' },
            { label: 'ถ้า metrics เขียว', value: 'ค่อยๆ ขยายเป็น 100%', accent: 'violet' },
          ],
          footnote: 'ต้องมีระบบ Metrics & Alert ที่ดีคอยจับอาการแทนมนุษย์',
        },
      };
    }

    case 'auto_rollback': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ผูก Auto-Rollback เข้ากับ Error Rate 5xx และ p99 Latency เพื่อหยุดและดีดกลับทันทีเมื่อ v2 มีบั๊ก',
        nodes: baseNodes({
          lbKind: 'shield',
          lbColor: 'teal',
          lbLabel: 'Auto-Rollback Gate',
          lbSub: '5xx > 1% → ดีดกลับ v1',
          lbBadge: 'ตัดทราฟฟิกอัตโนมัติ',
          lbTone: 'teal',
          lbHighlight: true,
          appColor: 'emerald',
          appLabel: 'v1 (100% ปลอดภัย)',
          appSub: 'v2 ถูกหยุดทันที',
          appBadge: '95% ไม่รู้ตัวเลย',
          appTone: 'teal',
          extraNodes: [
            {
              id: 'metrics',
              x: 370,
              y: 68,
              kind: 'cpu',
              color: 'rose',
              label: '5xx & p99 Alert',
              sublabel: 'Error พุ่ง 4.2%!',
              badge: 'สั่ง Rollback!',
              badgeTone: 'fault',
              fault: true,
              visible: true,
            },
          ],
        }),
        links: [
          {
            id: 'u-l',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
          {
            id: 'l-m',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ตรวจเจอ Error พุ่ง',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
          },
          {
            id: 'l-a',
            from: { x: 428, y: 255 },
            to: { x: 560, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'ย้อนกลับ v1 ทันที',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'TRIGGER', value: '5xx > 1% / p99', tone: 'fault', icon: 'alert' },
          { label: 'ACTION', value: 'Auto-Rollback', tone: 'hit', icon: 'shield' },
          { label: 'กระทบผู้ใช้', value: '≤ 5%', tone: 'hit', icon: 'users' },
          { label: 'เวลาฟื้นตัว', value: 'ไม่กี่วินาที', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'auto-rb-card',
          icon: 'pulse',
          title: 'เทียบครบ 3 ท่าหลัก',
          rows: [
            { label: 'Rolling', value: '1.2x · ประหยัดสุด', accent: 'amber' },
            { label: 'Blue-Green', value: '2.0x · Rollback ไวสุด', accent: 'violet' },
            { label: 'Canary', value: '1.1x · เสี่ยงต่ำสุด (5%)', accent: 'teal' },
          ],
          footnote: 'เลือกให้เหมาะกับงบและความเสี่ยงของฟีเจอร์ที่ปล่อย',
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุป CI/CD และ Zero-Downtime Deployment Strategies ครบทั้ง 3 รูปแบบ',
        nodes: [
          {
            id: 'roll',
            x: 145,
            y: 255,
            kind: 'server',
            color: 'amber',
            label: 'Rolling',
            sublabel: '1.2x · ทยอยสลับ',
            badge: 'ประหยัดเครื่อง',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'bg',
            x: 375,
            y: 255,
            kind: 'shield',
            color: 'violet',
            label: 'Blue-Green',
            sublabel: '2.0x · สลับทีเดียว',
            badge: 'Rollback < 5 วิ',
            badgeTone: 'violet',
            visible: true,
          },
          {
            id: 'can',
            x: 605,
            y: 255,
            kind: 'cpu',
            color: 'emerald',
            label: 'Canary',
            sublabel: '1.1x · ปล่อย 5–10%',
            badge: 'เสี่ยงต่ำสุด!',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'r-b',
            from: { x: 205, y: 255 },
            to: { x: 315, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'b-c',
            from: { x: 435, y: 255 },
            to: { x: 545, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'CI PRINCIPLE', value: 'Build Once', tone: 'hit', icon: 'db' },
          { label: 'DB MIGRATION', value: 'Expand-Contract', tone: 'hit', icon: 'shield' },
          { label: 'PROBE', value: 'Readiness /healthz', tone: 'flow', icon: 'zap' },
          { label: 'RELEASE', value: 'Auto-Rollback', tone: 'hit', icon: 'clock' },
        ],
      };
    }
  }
}
