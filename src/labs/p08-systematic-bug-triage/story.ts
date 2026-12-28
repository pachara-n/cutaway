import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

// Keep generous top padding for floating HUD cards and bottom padding for quiet legend
const VB: [number, number, number, number] = [0, -38, 780, 480];

function baseFlowNodes(opts?: {
  userColor?: DioramaNodeSpec['color'];
  userSublabel?: string;
  userBadge?: string;
  userBadgeTone?: DioramaNodeSpec['badgeTone'];
  userDimmed?: boolean;
  apiColor?: DioramaNodeSpec['color'];
  apiLabel?: string;
  apiSublabel?: string;
  apiBadge?: string;
  apiBadgeTone?: DioramaNodeSpec['badgeTone'];
  apiFault?: boolean;
  apiHighlight?: boolean;
  apiDimmed?: boolean;
  dbColor?: DioramaNodeSpec['color'];
  dbSublabel?: string;
  dbBadge?: string;
  dbBadgeTone?: DioramaNodeSpec['badgeTone'];
  dbFault?: boolean;
  dbDimmed?: boolean;
}): DioramaNodeSpec[] {
  return [
    {
      id: 'client',
      x: 130,
      y: 255,
      kind: 'laptop',
      color: opts?.userColor ?? 'blue',
      label: 'หน้าเว็บ / ผู้ใช้',
      sublabel: opts?.userSublabel ?? 'Browser / CDN',
      badge: opts?.userBadge,
      badgeTone: opts?.userBadgeTone,
      dimmed: opts?.userDimmed,
      visible: true,
    },
    {
      id: 'api',
      x: 370,
      y: 255,
      kind: 'server',
      color: opts?.apiColor ?? 'blue',
      label: opts?.apiLabel ?? 'Backend API',
      sublabel: opts?.apiSublabel,
      badge: opts?.apiBadge,
      badgeTone: opts?.apiBadgeTone,
      fault: opts?.apiFault,
      highlight: opts?.apiHighlight,
      dimmed: opts?.apiDimmed,
      visible: true,
    },
    {
      id: 'db',
      x: 625,
      y: 255,
      kind: 'database',
      color: opts?.dbColor ?? 'blue',
      label: 'Database',
      sublabel: opts?.dbSublabel,
      badge: opts?.dbBadge,
      badgeTone: opts?.dbBadgeTone,
      fault: opts?.dbFault,
      dimmed: opts?.dbDimmed,
      visible: true,
    },
  ];
}

export function renderTriageStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'panicking': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ลูกค้าแจ้งว่าเว็บพัง แต่ยังไม่รู้ว่าพังที่ชั้นไหน',
        nodes: baseFlowNodes({
          userColor: 'amber',
          userBadge: 'เว็บพัง!',
          userBadgeTone: 'fault',
          apiColor: 'rose',
          apiSublabel: '502 Error',
          apiBadge: 'สงสัยทุกจุด',
          apiBadgeTone: 'fault',
          apiFault: true,
          dbColor: 'amber',
          dbSublabel: 'ยังไม่รู้สถานะ',
        }),
        links: [
          {
            id: 'c-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: '502?',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fb7185', speed: 1.4 },
          },
          {
            id: 'a-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'amber',
            dashed: true,
            label: 'ปกติไหม?',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#fbbf24', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'สถานะ', value: 'เดาสุ่ม', tone: 'fault', icon: 'alert' },
          { label: 'ชั้นที่เหลือ', value: '3 ชั้น', tone: 'warn', icon: 'cpu' },
          { label: 'เวลาที่เสีย', value: '40+ นาที', tone: 'fault', icon: 'clock' },
          { label: 'หลักฐาน', value: 'ยังไม่มี', tone: 'warn', icon: 'db' },
        ],
        noteCard: {
          id: 'panic-trap',
          icon: 'flag',
          title: 'ข้อผิดพลาดที่พบบ่อย',
          rows: [
            { label: 'รีบเปิดโค้ดเดามั่ว', value: 'ช้า + หลงทาง', accent: 'rose' },
            { label: 'รีบกด Restart เลย', value: 'หลักฐานหาย', accent: 'rose' },
          ],
          footnote: 'หยุดตั้งสติ 30 วินาที แล้วไล่ทีละขั้นจะไวกว่ามาก',
        },
      };
    }

    case 'blast_radius': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ประเมินขอบเขตผลกระทบ Blast Radius ก่อนลงมือแก้',
        nodes: [
          ...baseFlowNodes({
            userColor: 'amber',
            userSublabel: 'กระทบ 38%',
            userBadge: 'หน้าจ่ายเงิน',
            userBadgeTone: 'amber',
            apiColor: 'rose',
            apiSublabel: 'POST /checkout',
            apiBadge: '502 พุ่ง',
            apiBadgeTone: 'fault',
            apiFault: true,
            dbColor: 'blue',
            dbSublabel: 'รอดูผลกระทบ',
            dbDimmed: true,
          }),
          {
            id: 'radar',
            x: 370,
            y: 68,
            kind: 'shield',
            color: 'amber',
            label: 'Blast Radius',
            sublabel: 'วัดขอบเขตพัง',
            badge: 'กระทบ 38%',
            badgeTone: 'amber',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fb7185', speed: 1.2 },
          },
          {
            id: 'a-radar',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'amber',
            label: 'พังกี่ %',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#fb7185', speed: 0.9 },
          },
          {
            id: 'a-d',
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
          { label: 'เส้นทางพัง', value: '/checkout', tone: 'warn', icon: 'zap' },
          { label: 'ผู้ใช้กระทบ', value: '1,240 คน', tone: 'fault', icon: 'users' },
          { label: 'หน้าอื่น', value: 'ปกติ', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'blast-check',
          icon: 'pulse',
          title: '3 คำถามวัดขอบเขต',
          rows: [
            { label: 'พังกี่คน?', value: '1 คน vs ทั้งหมด', accent: 'amber' },
            { label: 'พังหน้าไหน?', value: 'เฉพาะ /checkout', accent: 'rose' },
            { label: 'พังอุปกรณ์ไหน?', value: 'iOS / Web / ทุกที่', accent: 'amber' },
          ],
          footnote: 'รู้ขนาดผลกระทบก่อน ถึงจะจัดความด่วนได้ถูก',
        },
      };
    }

    case 'who_affected': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เปรียบเทียบปัญหาเฉพาะรายกับเหตุล่มวงกว้างเพื่อจัดลำดับความด่วน',
        nodes: baseFlowNodes({
          userColor: 'teal',
          userSublabel: 'หน้าสินค้า: ปกติ',
          userBadge: '200 OK',
          userBadgeTone: 'teal',
          apiColor: 'rose',
          apiLabel: 'Checkout API',
          apiSublabel: 'P0 ด่วนที่สุด',
          apiBadge: 'พัง 38%',
          apiBadgeTone: 'fault',
          apiFault: true,
          dbColor: 'emerald',
          dbSublabel: 'หน้าอื่นอ่านได้',
          dbDimmed: true,
        }),
        links: [
          {
            id: 'c-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            label: 'เฉพาะจ่ายเงิน',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fb7185', speed: 1.1 },
          },
          {
            id: 'a-d',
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
          { label: 'PRIORITY', value: 'P0 ด่วน', tone: 'fault', icon: 'alert' },
          { label: 'จ่ายเงิน', value: 'พัง 38%', tone: 'fault', icon: 'zap' },
          { label: 'โปรไฟล์', value: 'ปกติ 99%', tone: 'hit', icon: 'users' },
          { label: 'ขั้นถัดไป', value: 'เช็กเปลี่ยน', tone: 'flow', icon: 'clock' },
        ],
        noteCard: {
          id: 'priority-matrix',
          icon: 'flag',
          title: 'แยกความด่วนให้ขาด',
          rows: [
            { label: 'จ่ายเงินพัง 38%', value: 'P0 · แก้ทันที', accent: 'rose' },
            { label: 'ตั้งค่าโปรไฟล์พัง 1%', value: 'P2 · ค่อยไล่', accent: 'amber' },
          ],
          footnote: 'ถ้าลูกค้าจ่ายเงินไม่ได้ รายได้หยุดทันทีทุกนาที',
        },
      };
    }

    case 'what_changed': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ตรวจดูสิ่งที่เพิ่งเปลี่ยนแปลงล่าสุดก่อนเกิดปัญหา',
        nodes: [
          ...baseFlowNodes({
            userColor: 'blue',
            userDimmed: true,
            apiColor: 'amber',
            apiSublabel: 'เพิ่งเปลี่ยนค่า!',
            apiBadge: 'v2.14.3',
            apiBadgeTone: 'amber',
            apiHighlight: true,
            dbColor: 'blue',
            dbDimmed: true,
          }),
          {
            id: 'deploy',
            x: 370,
            y: 68,
            kind: 'doc',
            color: 'violet',
            label: 'Recent Change',
            sublabel: 'Deploy / Config / Flag',
            badge: '15 นาทีก่อน',
            badgeTone: 'violet',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'deploy-api',
            from: { x: 370, y: 148 },
            to: { x: 370, y: 202 },
            visible: true,
            color: 'violet',
            arrow: true,
            label: 'เปลี่ยนอะไรไป?',
            labelTone: 'violet',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 1.0 },
          },
          {
            id: 'a-d',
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
          { label: 'โอกาสเจอ', value: '70%+', tone: 'hit', icon: 'zap' },
          { label: 'RELEASE', value: 'v2.14.3', tone: 'warn', icon: 'clock' },
          { label: 'นอก GIT', value: 'Env / Flag', tone: 'flow', icon: 'shield' },
          { label: 'SSL CERT', value: 'เช็กวันหมด', tone: 'flow', icon: 'alert' },
        ],
        noteCard: {
          id: 'what-changed-list',
          icon: 'clock',
          title: 'เช็ก 4 อย่างที่เพิ่งเปลี่ยน',
          rows: [
            { label: '1. Deploy โค้ดใหม่', value: 'v2.14.3', accent: 'violet' },
            { label: '2. Env / Config', value: 'คีย์ผิดไหม', accent: 'amber' },
            { label: '3. Feature Flag / Cert', value: 'เพิ่งเปิด/หมด?', accent: 'amber' },
          ],
          footnote: 'ระบบที่ไม่เคยเปลี่ยน มักไม่พังเองเฉยๆ',
        },
      };
    }

    case 'correlate_time': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เทียบเส้นเวลาที่ Error พุ่งกับเวลาที่ปล่อย Release v2.14.3',
        nodes: [
          ...baseFlowNodes({
            userColor: 'blue',
            userDimmed: true,
            apiColor: 'rose',
            apiSublabel: 'พัง 14:04 น.',
            apiBadge: 'ตรงเป๊ะ!',
            apiBadgeTone: 'fault',
            apiFault: true,
            dbColor: 'blue',
            dbDimmed: true,
          }),
          {
            id: 'timeline',
            x: 370,
            y: 68,
            kind: 'doc',
            color: 'rose',
            label: 'Release v2.14.3',
            sublabel: 'ขึ้นจริง 14:02 น.',
            badge: 'ห่างแค่ 2 นาที',
            badgeTone: 'fault',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            packet: { mode: 'none' },
          },
          {
            id: 't-a',
            from: { x: 370, y: 148 },
            to: { x: 370, y: 202 },
            visible: true,
            color: 'rose',
            fault: true,
            label: '14:02 → 14:04',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
          },
          {
            id: 'a-d',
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
          { label: 'DEPLOY', value: '14:02 น.', tone: 'warn', icon: 'clock' },
          { label: 'ERROR พุ่ง', value: '14:04 น.', tone: 'fault', icon: 'alert' },
          { label: 'ช่องว่าง', value: '2 นาที', tone: 'fault', icon: 'zap' },
          { label: 'ผู้ต้องสงสัย', value: 'v2.14.3', tone: 'warn', icon: 'shield' },
        ],
        noteCard: {
          id: 'time-correlation',
          icon: 'clock',
          title: 'เทียบเส้นเวลา',
          rows: [
            { label: '14:00 น. Error', value: '0.2% (ปกติ)', accent: 'teal' },
            { label: '14:02 น. Deploy', value: 'v2.14.3', accent: 'amber' },
            { label: '14:04 น. Error', value: '38% (พุ่ง!)', accent: 'rose' },
          ],
          footnote: 'เวลาตรงกันขนาดนี้ ให้ตรวจ diff ของ Release นี้ก่อน',
        },
        codeSnippet: {
          language: 'bash',
          caption: 'ดูว่า Release ล่าสุดแก้อะไรไปบ้าง เทียบกับเวอร์ชันก่อนหน้า',
          code: `git log --oneline v2.14.2..v2.14.3
git diff v2.14.2 v2.14.3 -- src/checkout/`,
        },
      };
    }

    case 'guess_slow': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'การไล่ตรวจทีละไฟล์จากหน้าบ้านไปหลังบ้านกินเวลานาน',
        nodes: baseFlowNodes({
          userColor: 'amber',
          userSublabel: 'เช็กไฟล์ที่ 1..12',
          userBadge: 'ช้า',
          userBadgeTone: 'amber',
          apiColor: 'amber',
          apiSublabel: 'เช็กไฟล์ที่ 13..24',
          apiBadge: 'ยังหาไม่เจอ',
          apiBadgeTone: 'amber',
          dbColor: 'amber',
          dbSublabel: 'เช็กต่อ...',
        }),
        links: [
          {
            id: 'c-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            dashed: true,
            label: 'ไล่ทีละจุด',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 0.7 },
          },
          {
            id: 'a-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'amber',
            dashed: true,
            label: 'เสียเวลา',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 0.7 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'วิธีไล่', value: 'ทีละไฟล์', tone: 'warn', icon: 'clock' },
          { label: 'ตรวจไป', value: '24 ไฟล์', tone: 'fault', icon: 'cpu' },
          { label: 'เวลาเฉลี่ย', value: '45 นาที', tone: 'fault', icon: 'alert' },
          { label: 'โอกาสตัดทิ้ง', value: 'ช้ามาก', tone: 'warn', icon: 'zap' },
        ],
        noteCard: {
          id: 'linear-pain',
          icon: 'flag',
          title: 'ปัญหาการไล่ทีละจุด',
          rows: [
            { label: 'หน้าบ้าน → CDN → API → DB', value: 'ยาวเกินไป', accent: 'amber' },
            { label: 'ถ้าบั๊กอยู่ท้ายสาย', value: 'เสียเวลาสุด', accent: 'rose' },
          ],
          footnote: 'เปลี่ยนมา "ผ่าครึ่ง" จะตัดผู้ต้องสงสัยได้ไวกว่าเยอะ',
        },
      };
    }

    case 'binary_search': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ยิงทดสอบตรงกลางเข้า API โดยข้ามหน้าบ้านเพื่อตัดชั้นปัญหาทิ้งทีละครึ่ง',
        nodes: [
          ...baseFlowNodes({
            userColor: 'teal',
            userSublabel: 'ข้ามได้เลย',
            userBadge: 'ตัดทิ้ง!',
            userBadgeTone: 'teal',
            userDimmed: true,
            apiColor: 'rose',
            apiSublabel: 'ยิงตรงได้ 502!',
            apiBadge: 'จุดพังอยู่โซนนี้',
            apiBadgeTone: 'fault',
            apiFault: true,
            dbColor: 'blue',
            dbSublabel: 'รอเช็กต่อ',
          }),
          {
            id: 'probe',
            x: 370,
            y: 68,
            kind: 'key',
            color: 'teal',
            label: 'Probe ตรงกลาง',
            sublabel: 'curl API ตรง',
            badge: 'ตัดทิ้ง 50%',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'probe-a',
            from: { x: 370, y: 148 },
            to: { x: 370, y: 202 },
            visible: true,
            color: 'teal',
            arrow: true,
            label: 'ได้ 502 ทันที',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#fb7185', speed: 1.1 },
          },
          {
            id: 'a-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'amber',
            dashed: true,
            packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#fbbf24', speed: 0.8 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'วิธีไล่', value: 'ผ่าครึ่ง', tone: 'hit', icon: 'zap' },
          { label: 'หน้าบ้าน/CDN', value: 'ตัดทิ้ง', tone: 'hit', icon: 'shield' },
          { label: 'เวลาชี้จุด', value: '3 นาที', tone: 'hit', icon: 'clock' },
          { label: 'เหลือตรวจ', value: 'API / DB', tone: 'warn', icon: 'cpu' },
        ],
        noteCard: {
          id: 'binary-cut',
          icon: 'bolt',
          title: 'หลัก Binary Search',
          rows: [
            { label: 'ยิง API ตรงแล้วพัง', value: 'ตัดหน้าบ้านทิ้ง', accent: 'teal' },
            { label: 'ยิง API ตรงแล้วผ่าน', value: 'ดูหน้าบ้าน/CDN', accent: 'amber' },
          ],
          footnote: 'ทดสอบแค่ครั้งเดียว ตัดผู้ต้องสงสัยหายไปครึ่งหนึ่ง',
        },
        codeSnippet: {
          language: 'bash',
          caption: 'ยิงตรงเข้า API ข้ามหน้าบ้านและ CDN เพื่อยืนยันชั้นที่พัง',
          code: `curl -i -X POST https://api.internal/checkout \\
  -H "Content-Type: application/json" \\
  -d '{"orderId":"ord_101","amount":790}'`,
        },
      };
    }

    case 'isolate_db': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ตรวจเช็ก Database ตรงแล้วพบว่าตอบไวปกติ จึงเหลือผู้ต้องสงสัยแค่ Backend API',
        nodes: baseFlowNodes({
          userColor: 'teal',
          userSublabel: 'ตัดออกแล้ว',
          userBadge: 'ปกติ',
          userBadgeTone: 'teal',
          userDimmed: true,
          apiColor: 'rose',
          apiSublabel: 'ต้นตออยู่ที่นี่!',
          apiBadge: 'เหลือ 1 ชั้น',
          apiBadgeTone: 'fault',
          apiFault: true,
          dbColor: 'emerald',
          dbSublabel: 'Query 4 ms',
          dbBadge: 'ตัดออกแล้ว',
          dbBadgeTone: 'teal',
          dbDimmed: true,
        }),
        links: [
          {
            id: 'c-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'a-d',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            dashed: true,
            label: 'DB ปกติ 4ms',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'FRONTEND', value: 'ปกติ', tone: 'hit', icon: 'shield' },
          { label: 'DATABASE', value: '4 ms OK', tone: 'hit', icon: 'db' },
          { label: 'ต้นตอ', value: 'API ชั้นเดียว', tone: 'fault', icon: 'alert' },
          { label: 'เวลาทั้งหมด', value: '5 นาที', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'single-layer',
          icon: 'shield',
          title: 'บีบเหลือชั้นเดียว',
          rows: [
            { label: 'หน้าบ้าน / CDN', value: 'ตัดออก', accent: 'teal' },
            { label: 'Database', value: 'ตัดออก', accent: 'teal' },
            { label: 'Backend API', value: 'โฟกัสจุดนี้!', accent: 'rose' },
          ],
          footnote: 'ไม่ต้องเสียเวลาไปปรับ Index หรือรื้อ UI ผิดจุด',
        },
      };
    }

    case 'save_evidence': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'บันทึกหลักฐานครบ 3 ชิ้นก่อนสั่งรีสตาร์ทหรือแก้ระบบ',
        nodes: [
          ...baseFlowNodes({
            userColor: 'blue',
            userDimmed: true,
            apiColor: 'amber',
            apiSublabel: 'พร้อมแก้/Rollback',
            apiBadge: 'หลักฐานครบ',
            apiBadgeTone: 'teal',
            dbColor: 'emerald',
            dbSublabel: 'ปกติ',
            dbDimmed: true,
          }),
          {
            id: 'evidence',
            x: 370,
            y: 68,
            kind: 'doc',
            color: 'emerald',
            label: 'Evidence Box',
            sublabel: 'ID + Log + Payload',
            badge: '3/3 ครบ',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'api-ev',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'emerald',
            label: 'เซฟก่อนรีสตาร์ท',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 },
          },
          {
            id: 'a-d',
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
          { label: 'REQUEST ID', value: 'เก็บแล้ว', tone: 'hit', icon: 'shield' },
          { label: 'ERROR LOG', value: 'เก็บแล้ว', tone: 'hit', icon: 'db' },
          { label: 'REPRO INPUT', value: 'เก็บแล้ว', tone: 'hit', icon: 'zap' },
          { label: 'พร้อมกู้', value: 'ปลอดภัย', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'evidence-kit',
          icon: 'shield',
          title: 'หลักฐานขั้นต่ำ 3 ชิ้น',
          rows: [
            { label: '1. Request ID', value: 'req_8b4c', accent: 'teal' },
            { label: '2. Log / Stack Trace', value: '502 trace', accent: 'teal' },
            { label: '3. Payload ทำซ้ำ', value: 'JSON ตัวอย่าง', accent: 'teal' },
          ],
          footnote: 'รีสตาร์ทหลังเก็บหลักฐาน กันบั๊กหายไปแล้วกลับมาซ้ำ',
        },
        codeSnippet: {
          language: 'json',
          caption: 'ตัวอย่างหลักฐานขั้นต่ำที่บันทึกไว้ใน Ticket ก่อนรีสตาร์ทหรือ Rollback',
          code: `{
  "request_id": "req_8b4c1f",
  "route": "POST /checkout",
  "status": 502,
  "release": "v2.14.3",
  "repro_payload": { "orderId": "ord_101", "coupon": "SAVE20" }
}`,
        },
      };
    }

    default: {
      // recap
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุปกรอบการไล่บั๊ก Production อย่างเป็นระบบ',
        nodes: [
          ...baseFlowNodes({
            userColor: 'teal',
            userSublabel: '1. วัดขอบเขต',
            userBadge: 'OK',
            userBadgeTone: 'teal',
            apiColor: 'teal',
            apiSublabel: '3. ผ่าครึ่งชั้น',
            apiBadge: 'เจอไว',
            apiBadgeTone: 'teal',
            apiHighlight: true,
            dbColor: 'emerald',
            dbSublabel: 'ตัดออกชัด',
            dbBadge: 'OK',
            dbBadgeTone: 'teal',
          }),
          {
            id: 'playbook',
            x: 370,
            y: 68,
            kind: 'shield',
            color: 'emerald',
            label: 'Triage Playbook',
            sublabel: '2. ดูเปลี่ยน · 4. เก็บหลักฐาน',
            badge: 'ครบ 4 ขั้น',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-a',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
          {
            id: 'a-p',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'a-d',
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
          { label: 'ขอบเขต', value: 'วัดก่อน', tone: 'hit', icon: 'users' },
          { label: 'ของใหม่', value: 'เช็กไว', tone: 'hit', icon: 'clock' },
          { label: 'ตัดชั้น', value: 'ผ่าครึ่ง', tone: 'hit', icon: 'zap' },
          { label: 'หลักฐาน', value: 'ครบ 3 ชิ้น', tone: 'hit', icon: 'shield' },
        ],
      };
    }
  }
}
