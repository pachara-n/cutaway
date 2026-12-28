import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

// Keep generous top padding for floating HUD cards and bottom padding for quiet legend
const VB: [number, number, number, number] = [0, -38, 780, 480];

function prodNodes(opts?: {
  userColor?: DioramaNodeSpec['color'];
  userSublabel?: string;
  userBadge?: string;
  userBadgeTone?: DioramaNodeSpec['badgeTone'];
  userDimmed?: boolean;
  prodColor?: DioramaNodeSpec['color'];
  prodLabel?: string;
  prodSublabel?: string;
  prodBadge?: string;
  prodBadgeTone?: DioramaNodeSpec['badgeTone'];
  prodFault?: boolean;
  prodHighlight?: boolean;
  dbColor?: DioramaNodeSpec['color'];
  dbSublabel?: string;
  dbBadge?: string;
  dbBadgeTone?: DioramaNodeSpec['badgeTone'];
  dbDimmed?: boolean;
}): DioramaNodeSpec[] {
  return [
    {
      id: 'users',
      x: 130,
      y: 255,
      kind: 'laptop',
      color: opts?.userColor ?? 'blue',
      label: 'ผู้ใช้จริง',
      sublabel: opts?.userSublabel ?? 'Traffic 100%',
      badge: opts?.userBadge,
      badgeTone: opts?.userBadgeTone,
      dimmed: opts?.userDimmed,
      visible: true,
    },
    {
      id: 'prod',
      x: 370,
      y: 255,
      kind: 'server',
      color: opts?.prodColor ?? 'blue',
      label: opts?.prodLabel ?? 'Production',
      sublabel: opts?.prodSublabel ?? 'v3.8.0',
      badge: opts?.prodBadge,
      badgeTone: opts?.prodBadgeTone,
      fault: opts?.prodFault,
      highlight: opts?.prodHighlight,
      visible: true,
    },
    {
      id: 'db',
      x: 625,
      y: 255,
      kind: 'database',
      color: opts?.dbColor ?? 'blue',
      label: 'Production DB',
      sublabel: opts?.dbSublabel,
      badge: opts?.dbBadge,
      badgeTone: opts?.dbBadgeTone,
      dimmed: opts?.dbDimmed,
      visible: true,
    },
  ];
}

export function renderIncidentStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'live_outage': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ปล่อย Release v3.8.0 แล้ว Error พุ่ง 38% กระทบผู้ใช้จริงทันที',
        nodes: prodNodes({
          userColor: 'rose',
          userSublabel: 'จ่ายเงินไม่ได้',
          userBadge: 'กระทบหนัก!',
          userBadgeTone: 'fault',
          prodColor: 'rose',
          prodSublabel: 'v3.8.0 (เพิ่งปล่อย)',
          prodBadge: 'Error 38%!',
          prodBadgeTone: 'fault',
          prodFault: true,
          dbColor: 'blue',
          dbDimmed: true,
        }),
        links: [
          {
            id: 'u-p',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'Error 38%',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fb7185', speed: 1.6 },
          },
          {
            id: 'p-d',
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
          { label: 'ERROR RATE', value: '38%', tone: 'fault', icon: 'alert' },
          { label: 'RELEASE', value: 'v3.8.0', tone: 'fault', icon: 'zap' },
          { label: 'ผู้ใช้กระทบ', value: '3,800+', tone: 'fault', icon: 'users' },
          { label: 'สถานะ', value: 'กำลังล่ม', tone: 'fault', icon: 'clock' },
        ],
        noteCard: {
          id: 'outage-alert',
          icon: 'flag',
          title: 'ไฟกำลังไหม้',
          rows: [
            { label: 'ทุก 1 นาทีที่รอ', value: 'ลูกค้าพังเพิ่ม ~190 คน', accent: 'rose' },
            { label: 'เป้าหมายแรก', value: 'หยุดเลือดไหลให้ไวสุด', accent: 'amber' },
          ],
          footnote: 'ตั้งคนคุมสถานการณ์ (IC) 1 คน เพื่อสื่อสารช่องทางเดียว',
        },
      };
    }

    case 'hotfix_trap': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'การรีบเขียน Hotfix สดใต้ความกดดันเสี่ยงเกิดบั๊กใหม่และใช้เวลานานกว่า',
        nodes: prodNodes({
          userColor: 'rose',
          userSublabel: 'ยังพังรอต่อไป...',
          prodColor: 'amber',
          prodLabel: 'Hotfix สด (เสี่ยง)',
          prodSublabel: 'รอ Build 18 นาที',
          prodBadge: 'เสี่ยงพังซ้ำ!',
          prodBadgeTone: 'fault',
          prodFault: true,
          dbColor: 'blue',
          dbDimmed: true,
        }),
        links: [
          {
            id: 'u-p',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'รอนาน 18+ น.',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fbbf24', speed: 0.9 },
          },
          {
            id: 'p-d',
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
          { label: 'เวลารอ', value: '18–30 น.', tone: 'fault', icon: 'clock' },
          { label: 'ความเสี่ยง', value: 'สูงมาก', tone: 'fault', icon: 'alert' },
          { label: 'การเทสต์', value: 'ไม่ครบ', tone: 'warn', icon: 'shield' },
          { label: 'MTTR', value: 'บานปลาย', tone: 'fault', icon: 'zap' },
        ],
        noteCard: {
          id: 'hotfix-risk',
          icon: 'flag',
          title: 'ทำไม Hotfix สดถึงเสี่ยง',
          rows: [
            { label: 'เขียนใต้ความกดดัน', value: 'พลาดง่ายมาก', accent: 'rose' },
            { label: 'รอ CI/CD Build ใหม่', value: 'ดาวน์ไทม์ยืด', accent: 'amber' },
          ],
          footnote: 'ถ้าแก้แบบ AI-gen สดโดยไม่เทสต์ ยิ่งเสี่ยงล่มซ้ำสอง',
        },
      };
    }

    case 'mitigate_first': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'กฎเหล็ก Mitigate First RCA Later: แยกช่วงดับไฟออกจากช่วงสืบหาสาเหตุ',
        nodes: [
          {
            id: 'step1',
            x: 130,
            y: 255,
            kind: 'shield',
            color: 'emerald',
            label: '1. ดับไฟก่อน',
            sublabel: 'Kill Switch / Rollback',
            badge: 'ลด MTTR',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'step2',
            x: 370,
            y: 255,
            kind: 'server',
            color: 'teal',
            label: '2. ระบบนิ่งแล้ว',
            sublabel: 'Error 0.2%',
            badge: 'ลูกค้าปลอดภัย',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'step3',
            x: 625,
            y: 255,
            kind: 'doc',
            color: 'violet',
            label: '3. ค่อยทำ RCA',
            sublabel: 'สืบต้นตอแบบใจเย็น',
            badge: 'ไม่เร่งรีบ',
            badgeTone: 'violet',
            visible: true,
          },
        ],
        links: [
          {
            id: 's1-s2',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'emerald',
            arrow: true,
            label: 'ไวสุด',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.1 },
          },
          {
            id: 's2-s3',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'violet',
            arrow: true,
            label: 'หลังนิ่ง',
            labelTone: 'violet',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ลำดับ 1', value: 'ดับไฟก่อน', tone: 'hit', icon: 'shield' },
          { label: 'ลำดับ 2', value: 'ระบบนิ่ง', tone: 'hit', icon: 'zap' },
          { label: 'ลำดับ 3', value: 'สืบ RCA', tone: 'flow', icon: 'db' },
          { label: 'MTTR', value: 'สั้นลงมาก', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'mitigate-ladder',
          icon: 'bolt',
          title: 'บันไดดับไฟ (ไว → เสี่ยง)',
          rows: [
            { label: '1. Kill Switch / Flag', value: 'ไม่กี่วินาที', accent: 'teal' },
            { label: '2. Rollback', value: 'ไม่กี่นาที', accent: 'teal' },
            { label: '3. Hotfix สด', value: 'ทางเลือกสุดท้าย', accent: 'rose' },
          ],
          footnote: 'MTTR = เวลาเฉลี่ยที่ใช้กู้ระบบกลับคืนมาให้ใช้งานได้',
        },
      };
    }

    case 'kill_switch': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ปิด Kill Switch / Feature Flag เพื่อสลับกลับเส้นทางเดิมในไม่กี่วินาที',
        nodes: [
          ...prodNodes({
            userColor: 'teal',
            userSublabel: 'ซื้อของได้ปกติ',
            userBadge: 'ฟื้นแล้ว!',
            userBadgeTone: 'teal',
            prodColor: 'emerald',
            prodSublabel: 'เส้นทางเดิมที่นิ่ง',
            prodBadge: 'Error 0.4%',
            prodBadgeTone: 'teal',
            dbColor: 'emerald',
            dbDimmed: true,
          }),
          {
            id: 'flag',
            x: 370,
            y: 68,
            kind: 'key',
            color: 'amber',
            label: 'Kill Switch / Flag',
            sublabel: 'new_promo = OFF',
            badge: 'ปิดใน 10 วิ!',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'u-p',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
          {
            id: 'f-p',
            from: { x: 370, y: 148 },
            to: { x: 370, y: 202 },
            visible: true,
            color: 'amber',
            arrow: true,
            label: 'ไม่ต้อง Build',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.2 },
          },
          {
            id: 'p-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            dashed: true,
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.8 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'MTTR', value: '< 1 นาที', tone: 'hit', icon: 'clock' },
          { label: 'ERROR RATE', value: '0.4%', tone: 'hit', icon: 'shield' },
          { label: 'DEPLOY ใหม่', value: 'ไม่ต้อง', tone: 'hit', icon: 'zap' },
          { label: 'ฟีเจอร์ใหม่', value: 'พักชั่วคราว', tone: 'warn', icon: 'alert' },
        ],
        noteCard: {
          id: 'flag-power',
          icon: 'bolt',
          title: 'ข้อดีของ Kill Switch',
          rows: [
            { label: 'ปิดได้ทันที', value: 'ไม่ต้องรอ CI/CD', accent: 'teal' },
            { label: 'ระบบหลักทำงานต่อ', value: 'ลูกค้าไม่เสียโอกาส', accent: 'teal' },
          ],
          footnote: 'ฟีเจอร์เสี่ยงสูงอย่างโค้ดจ่ายเงินควรหุ้มด้วย Feature Flag เสมอ',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'หุ้มฟีเจอร์ใหม่ด้วย Flag เพื่อให้สั่งปิดฉุกเฉินได้ในไม่กี่วินาที',
          code: `if (flags.isEnabled('new_promo_engine')) {
  return applyPromoV2(cart); // สั่งปิด Flag ปุ๊บ กลับไปใช้เส้นเดิมทันที
}
return applyPromoV1(cart);`,
        },
      };
    }

    case 'rollback': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Rollback กลับไปยังเวอร์ชัน v3.7.9 ที่เสถียรอยู่แล้ว',
        nodes: prodNodes({
          userColor: 'teal',
          userSublabel: 'ใช้งานปกติ',
          prodColor: 'emerald',
          prodLabel: 'Production',
          prodSublabel: 'v3.7.9 (เสถียรเดิม)',
          prodBadge: 'Rollback OK',
          prodBadgeTone: 'teal',
          prodHighlight: true,
          dbColor: 'amber',
          dbSublabel: 'เช็ก Schema ด้วย!',
          dbBadge: 'สำคัญ',
          dbBadgeTone: 'amber',
        }),
        links: [
          {
            id: 'u-p',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
          {
            id: 'p-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'amber',
            label: 'คุยกันได้ไหม?',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'เวอร์ชัน', value: 'v3.7.9', tone: 'hit', icon: 'shield' },
          { label: 'MTTR', value: '3–5 นาที', tone: 'hit', icon: 'clock' },
          { label: 'ERROR RATE', value: '0.2%', tone: 'hit', icon: 'zap' },
          { label: 'ข้อควรระวัง', value: 'DB Schema', tone: 'warn', icon: 'db' },
        ],
        noteCard: {
          id: 'rollback-why',
          icon: 'shield',
          title: 'ทำไม Rollback ถึงชัวร์',
          rows: [
            { label: 'Artifact เดิม', value: 'ผ่านการเทสต์แล้ว', accent: 'teal' },
            { label: 'ต้องเช็ก 1 อย่าง', value: 'DB Schema ตรงกันไหม', accent: 'amber' },
          ],
          footnote: 'ถ้าเวอร์ชันเก่าคุยกับตาราง DB ปัจจุบันไม่ได้ Rollback ก็จะพังอยู่ดี',
        },
      };
    }

    case 'db_compat': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ออกแบบ DB Migration แบบ Expand & Contract เพื่อให้ Rollback ได้เสมอ',
        nodes: prodNodes({
          userColor: 'teal',
          userDimmed: true,
          prodColor: 'emerald',
          prodLabel: 'โค้ด v3.7.9 (เก่า)',
          prodSublabel: 'ยังอ่านคอลัมน์เดิมได้',
          prodBadge: 'ถอยได้!',
          prodBadgeTone: 'teal',
          dbColor: 'emerald',
          dbSublabel: 'เพิ่มคอลัมน์ใหม่แบบ Null',
          dbBadge: 'Expand First',
          dbBadgeTone: 'teal',
        }),
        links: [
          {
            id: 'u-p',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'p-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'Backward OK',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'PATTERN', value: 'Expand', tone: 'hit', icon: 'db' },
          { label: 'ลบคอลัมน์', value: 'อย่ารีบลบ', tone: 'warn', icon: 'alert' },
          { label: 'ROLLBACK', value: 'ปลอดภัย', tone: 'hit', icon: 'shield' },
          { label: 'โค้ดเก่า', value: 'ทำงานต่อได้', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'expand-contract',
          icon: 'shield',
          title: 'Expand & Contract',
          rows: [
            { label: 'รอบ 1 (Expand)', value: 'เพิ่มคอลัมน์ใหม่ Nullable', accent: 'teal' },
            { label: 'รอบ 2 (Contract)', value: 'ค่อยลบเก่าหลังนิ่งแล้ว', accent: 'amber' },
          ],
          footnote: 'ห้ามลบหรือเปลี่ยนชื่อคอลัมน์พร้อมโค้ดใน Release เดียว',
        },
        codeSnippet: {
          language: 'sql',
          caption: 'เพิ่มคอลัมน์ใหม่แบบไม่บังคับ (Nullable) เพื่อให้เวอร์ชันเก่ายังทำงานได้',
          code: `-- ปลอดภัย: เวอร์ชันเก่าไม่รู้จักคอลัมน์นี้ก็ยัง INSERT ได้ปกติ
ALTER TABLE orders ADD COLUMN discount_code TEXT NULL;

-- อันตราย: อย่าเพิ่ง DROP คอลัมน์เก่าใน Release เดียวกัน!`,
        },
      };
    }

    case 'snapshot': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เก็บ Log Snapshot สั้นๆ 30 วินาทีก่อนสั่งรีสตาร์ทหรือ Rollback',
        nodes: [
          ...prodNodes({
            userColor: 'blue',
            userDimmed: true,
            prodColor: 'amber',
            prodSublabel: 'v3.8.0 (ก่อนถอย)',
            prodBadge: 'เก็บ 30 วินาที',
            prodBadgeTone: 'amber',
            dbColor: 'blue',
            dbDimmed: true,
          }),
          {
            id: 'snap',
            x: 370,
            y: 68,
            kind: 'doc',
            color: 'violet',
            label: 'Snapshot ก่อนกู้',
            sublabel: 'Log + Metrics + Timeline',
            badge: 'หลักฐาน RCA',
            badgeTone: 'violet',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'u-p',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'p-s',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'violet',
            arrow: true,
            label: 'บันทึกก่อนถอย',
            labelTone: 'violet',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 1.0 },
          },
          {
            id: 'p-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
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
          { label: 'เวลาเก็บ', value: '30 วินาที', tone: 'hit', icon: 'clock' },
          { label: 'ERROR LOG', value: 'บันทึกแล้ว', tone: 'hit', icon: 'db' },
          { label: 'TIMELINE', value: 'บันทึกแล้ว', tone: 'hit', icon: 'zap' },
          { label: 'RCA ภายหลัง', value: 'ทำได้จริง', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'snapshot-list',
          icon: 'clock',
          title: 'เก็บแค่พอทำ RCA',
          rows: [
            { label: '1. Error Log ตัวอย่าง', value: '1–2 trace', accent: 'violet' },
            { label: '2. Metrics / CPU / RAM', value: 'Screenshot', accent: 'violet' },
          ],
          footnote: 'อย่าช้านานจนลูกค้าพังรอ — เก็บสั้นๆ แล้วกด Rollback ทันที',
        },
      };
    }

    case 'verify_comms': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ยืนยันจากกราฟว่าระบบฟื้นจริงแล้วสื่อสารสถานะให้ทีมและลูกค้า',
        nodes: prodNodes({
          userColor: 'teal',
          userSublabel: 'แจ้งสถานะแล้ว',
          userBadge: 'OK',
          userBadgeTone: 'teal',
          prodColor: 'emerald',
          prodSublabel: 'กราฟนิ่ง 15 นาที',
          prodBadge: 'Verified!',
          prodBadgeTone: 'teal',
          dbColor: 'emerald',
          dbSublabel: 'CPU 18%',
          dbBadge: 'ปกติ',
          dbBadgeTone: 'teal',
        }),
        links: [
          {
            id: 'u-p',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
          {
            id: 'p-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ERROR RATE', value: '0.1% นิ่ง', tone: 'hit', icon: 'shield' },
          { label: 'LATENCY p99', value: 'ปกติ', tone: 'hit', icon: 'clock' },
          { label: 'สื่อสาร', value: 'อัปเดตแล้ว', tone: 'hit', icon: 'users' },
          { label: 'ปิดเหตุ', value: 'Resolved', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'verify-before-close',
          icon: 'shield',
          title: 'อย่าปิดเหตุแค่เพราะกดปุ่ม',
          rows: [
            { label: 'เฝ้าดูกราฟจริง', value: 'นิ่งอย่างน้อย 15 น.', accent: 'teal' },
            { label: 'อัปเดต Status Page', value: 'แจ้งทั้งทีม/ลูกค้า', accent: 'teal' },
          ],
          footnote: 'มั่นใจแล้วค่อยสลับเข้าสู่ขั้นตอนถอดบทเรียน',
        },
      };
    }

    case 'postmortem': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'จัด Blameless Postmortem เพื่อเปลี่ยนบทเรียนเป็น Guardrail ป้องกันไม่ให้ซ้ำ',
        nodes: [
          {
            id: 'snap',
            x: 130,
            y: 255,
            kind: 'doc',
            color: 'violet',
            label: 'หลักฐาน & เวลา',
            sublabel: 'จากตอนเกิดเหตุ',
            visible: true,
          },
          {
            id: 'pm',
            x: 370,
            y: 255,
            kind: 'shield',
            color: 'teal',
            label: 'Blameless PM',
            sublabel: 'แก้ระบบ ไม่โทษคน',
            badge: 'Action Items',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'guard',
            x: 625,
            y: 255,
            kind: 'server',
            color: 'emerald',
            label: 'Guardrail ใหม่',
            sublabel: 'Canary / Test / Alert',
            badge: 'ไม่ซ้ำรอย',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 's-pm',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'violet',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 0.9 },
          },
          {
            id: 'pm-g',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            arrow: true,
            label: 'เพิ่มเกราะป้องกัน',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'วัฒนธรรม', value: 'ไม่โทษคน', tone: 'hit', icon: 'users' },
          { label: 'โฟกัส', value: 'ช่องโหว่ระบบ', tone: 'flow', icon: 'shield' },
          { label: 'ผลลัพธ์', value: 'Guardrail', tone: 'hit', icon: 'zap' },
          { label: 'โอกาสซ้ำ', value: 'ลดลงมาก', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'pm-goals',
          icon: 'shield',
          title: 'ถาม "ทำไมระบบยอมให้พัง"',
          rows: [
            { label: 'เพิ่ม Canary Rollout', value: 'ปล่อยทีละ 5%', accent: 'teal' },
            { label: 'เพิ่ม Alert + Test', value: 'จับก่อนลูกค้า', accent: 'teal' },
          ],
          footnote: 'ถ้าโทษคน ทีมจะกลัวและซ่อนความผิดพลาดในรอบหน้า',
        },
      };
    }

    default: {
      // recap
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุปลำดับการรับมือ Incident ตั้งแต่ดับไฟจนถึง Blameless Postmortem',
        nodes: [
          {
            id: 'mitigate',
            x: 130,
            y: 255,
            kind: 'key',
            color: 'amber',
            label: '1. ดับไฟไว',
            sublabel: 'Flag → Rollback',
            badge: 'ลด MTTR',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'safe',
            x: 370,
            y: 255,
            kind: 'shield',
            color: 'emerald',
            label: '2. เช็กก่อนถอย',
            sublabel: 'DB + Snapshot',
            badge: 'ปลอดภัย',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'learn',
            x: 625,
            y: 255,
            kind: 'doc',
            color: 'violet',
            label: '3. Postmortem',
            sublabel: 'Blameless + Guardrail',
            badge: 'กันซ้ำ',
            badgeTone: 'violet',
            visible: true,
          },
        ],
        links: [
          {
            id: 'm-s',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 's-l',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'violet',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'กฎเหล็ก', value: 'ดับไฟก่อน', tone: 'hit', icon: 'shield' },
          { label: 'ท่าไวสุด', value: 'Kill Switch', tone: 'hit', icon: 'zap' },
          { label: 'ก่อนถอย', value: 'DB + Log', tone: 'hit', icon: 'db' },
          { label: 'ปิดท้าย', value: 'Blameless', tone: 'hit', icon: 'users' },
        ],
      };
    }
  }
}
