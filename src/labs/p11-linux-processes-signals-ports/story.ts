import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec, DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function baseNodes(opts: {
  leftKind?: DioramaNodeSpec['kind'];
  leftColor?: DioramaNodeSpec['color'];
  leftLabel?: string;
  leftSub?: string;
  leftBadge?: string;
  leftTone?: DioramaNodeSpec['badgeTone'];
  leftFault?: boolean;
  midKind?: DioramaNodeSpec['kind'];
  midColor?: DioramaNodeSpec['color'];
  midLabel?: string;
  midSub?: string;
  midBadge?: string;
  midTone?: DioramaNodeSpec['badgeTone'];
  midFault?: boolean;
  midHighlight?: boolean;
  midSlots?: string[];
  rightKind?: DioramaNodeSpec['kind'];
  rightColor?: DioramaNodeSpec['color'];
  rightLabel?: string;
  rightSub?: string;
  rightBadge?: string;
  rightTone?: DioramaNodeSpec['badgeTone'];
  rightFault?: boolean;
  rightDimmed?: boolean;
}): DioramaNodeSpec[] {
  return [
    {
      id: 'left',
      x: 130,
      y: 255,
      kind: opts.leftKind ?? 'laptop',
      color: opts.leftColor ?? 'blue',
      label: opts.leftLabel ?? 'ลูกค้า / LB',
      sublabel: opts.leftSub,
      badge: opts.leftBadge,
      badgeTone: opts.leftTone,
      fault: opts.leftFault,
      visible: true,
    },
    {
      id: 'mid',
      x: 370,
      y: 255,
      kind: opts.midKind ?? 'server',
      color: opts.midColor ?? 'amber',
      label: opts.midLabel ?? 'App Process',
      sublabel: opts.midSub,
      badge: opts.midBadge,
      badgeTone: opts.midTone,
      fault: opts.midFault,
      highlight: opts.midHighlight,
      metaSlots: opts.midSlots,
      visible: true,
    },
    {
      id: 'right',
      x: 625,
      y: 255,
      kind: opts.rightKind ?? 'database',
      color: opts.rightColor ?? 'blue',
      label: opts.rightLabel ?? 'Database',
      sublabel: opts.rightSub,
      badge: opts.rightBadge,
      badgeTone: opts.rightTone,
      fault: opts.rightFault,
      dimmed: opts.rightDimmed,
      visible: true,
    },
  ];
}

export function renderLinuxStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'deploy_502': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ปิดโปรเซสกะทันหันระหว่าง Deploy ทำให้คำขอที่ค้างอยู่หลุดเป็น 502 Bad Gateway',
        nodes: baseNodes({
          leftSub: 'มีคำขอค้าง 30 เส้น',
          leftBadge: 'ลูกค้าเจอ 502!',
          leftTone: 'fault',
          leftFault: true,
          midColor: 'rose',
          midSub: 'ดับกลางอากาศ',
          midBadge: 'Killed!',
          midTone: 'fault',
          midFault: true,
          rightColor: 'amber',
          rightSub: 'Transaction ค้าง',
          rightBadge: 'ตัดสายเฉียบพลัน',
          rightTone: 'amber',
        }),
        links: [
          {
            id: 'l-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: '502 Bad Gateway',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
          {
            id: 'm-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'amber',
            dashed: true,
            label: 'Connection ขาด',
            labelTone: 'amber',
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'สถานะลูกค้า', value: '502 Error', tone: 'fault', icon: 'alert' },
          { label: 'งานค้าง', value: 'หลุดกลางคัน', tone: 'fault', icon: 'zap' },
          { label: 'DB CONN', value: 'ค้าง/หลุด', tone: 'warn', icon: 'db' },
          { label: 'ทางแก้', value: 'Graceful Stop', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'deploy-502',
          icon: 'flag',
          title: 'ปัญหาตอน Deploy',
          rows: [
            { label: 'ปิดเครื่องทันที', value: 'ตัดสายงานค้าง', accent: 'rose' },
            { label: 'ลูกค้าเห็น', value: '502 Bad Gateway', accent: 'rose' },
          ],
          footnote: 'ต้องรู้ความต่างของ SIGTERM กับ SIGKILL เพื่อปิดให้สวย',
        },
      };
    }

    case 'sigkill_crash': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'SIGKILL หมายเลข 9 เป็นคำสั่งจาก Kernel ที่แอปดักจับไม่ได้เลย',
        nodes: baseNodes({
          leftKind: 'cpu',
          leftColor: 'rose',
          leftLabel: 'Linux Kernel',
          leftSub: 'ยิง kill -9 (SIGKILL)',
          leftBadge: 'ชักปลั๊กทันที',
          leftTone: 'fault',
          leftFault: true,
          midColor: 'rose',
          midSub: 'Catch ไม่ได้เลย!',
          midBadge: 'ตายทันที',
          midTone: 'fault',
          midFault: true,
          rightColor: 'slate',
          rightSub: 'ไม่ได้ปิด DB Pool',
          rightDimmed: true,
        }),
        links: [
          {
            id: 'l-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'SIGKILL (9)',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.8 },
          },
          {
            id: 'm-r',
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
          { label: 'SIGNAL', value: 'SIGKILL (9)', tone: 'fault', icon: 'alert' },
          { label: 'ดักจับในโค้ด', value: 'ไม่ได้!', tone: 'fault', icon: 'shield' },
          { label: 'เวลาเคลียร์งาน', value: '0 วินาที', tone: 'fault', icon: 'clock' },
          { label: 'EXIT CODE', value: '137', tone: 'fault', icon: 'cpu' },
        ],
        noteCard: {
          id: 'sigkill-card',
          icon: 'bolt',
          title: 'ทำไม try-catch ช่วยไม่ได้',
          rows: [
            { label: "process.on('SIGKILL')", value: 'ไม่มีวันทำงาน', accent: 'rose' },
            { label: 'ผู้สั่งตัดไฟ', value: 'Linux Kernel ตรงๆ', accent: 'amber' },
          ],
          footnote: 'SIGKILL ใช้เป็นไม้ตายสุดท้ายเมื่อแอปไม่ยอมปิดตัวเอง',
        },
      };
    }

    case 'exit_137': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Exit Code 137 มาจาก 128 + 9 (SIGKILL) มักชี้ว่าโดน Linux OOM Killer เพราะ RAM เต็ม',
        nodes: baseNodes({
          leftKind: 'cpu',
          leftColor: 'rose',
          leftLabel: 'OOM Killer',
          leftSub: 'RAM ทะลุเพดาน cgroup',
          leftBadge: 'ป้องกันเครื่องโฮสต์',
          leftTone: 'fault',
          midColor: 'rose',
          midLabel: 'Container (512 MB)',
          midSub: 'ใช้ RAM 530 MB!',
          midBadge: 'Exit Code 137',
          midTone: 'fault',
          midFault: true,
          rightKind: 'shield',
          rightColor: 'amber',
          rightLabel: 'สูตร 128 + Signal',
          rightSub: '128 + 9 = 137',
          rightBadge: 'OOMKilled!',
          rightTone: 'amber',
        }),
        links: [
          {
            id: 'l-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ยิง SIGKILL (9)',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
          {
            id: 'm-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'amber',
            dashed: true,
            label: 'ถอดรหัส 137',
            labelTone: 'amber',
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'EXIT CODE', value: '137', tone: 'fault', icon: 'alert' },
          { label: 'สูตรถอดรหัส', value: '128 + 9', tone: 'warn', icon: 'cpu' },
          { label: 'สาเหตุยอดฮิต', value: 'OOMKilled', tone: 'fault', icon: 'zap' },
          { label: 'อีกสาเหตุ', value: 'เกิน Grace Period', tone: 'warn', icon: 'clock' },
        ],
        noteCard: {
          id: 'oom-card',
          icon: 'pulse',
          title: 'เจอ Exit 137 ต้องเช็กอะไร',
          rows: [
            { label: '1. RAM Limit', value: 'โดน OOMKilled ไหม', accent: 'rose' },
            { label: '2. Grace Period', value: 'ปิดตัวช้าเกิน 30s ไหม', accent: 'amber' },
          ],
          footnote: 'อย่าเสียเวลาไล่หา Exception ใน try-catch ก่อนเช็ก RAM!',
        },
      };
    }

    case 'sigterm_graceful': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'SIGTERM หมายเลข 15 ส่งสัญญาณเตือนล่วงหน้าให้แอปดักจับและเคลียร์งานก่อนปิดตัว',
        nodes: baseNodes({
          leftKind: 'cpu',
          leftColor: 'blue',
          leftLabel: 'Docker / K8s',
          leftSub: 'ส่ง SIGTERM (15)',
          leftBadge: 'ให้เวลา 30 วินาที',
          leftTone: 'teal',
          midColor: 'teal',
          midSub: 'ดักจับสัญญาณได้!',
          midBadge: 'Graceful Shutdown',
          midTone: 'teal',
          midHighlight: true,
          rightColor: 'emerald',
          rightSub: 'ปิด Pool เรียบร้อย',
          rightBadge: 'Exit Code 0',
          rightTone: 'teal',
        }),
        links: [
          {
            id: 'l-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'blue',
            label: 'SIGTERM (15)',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 0.9 },
          },
          {
            id: 'm-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'เคลียร์งาน → Exit 0',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'SIGNAL', value: 'SIGTERM (15)', tone: 'hit', icon: 'shield' },
          { label: 'ดักจับในโค้ด', value: 'ได้!', tone: 'hit', icon: 'zap' },
          { label: 'GRACE PERIOD', value: '15–30 วินาที', tone: 'flow', icon: 'clock' },
          { label: 'EXIT CODE', value: '0 (ปกติ)', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'sigterm-card',
          icon: 'shield',
          title: 'SIGTERM vs SIGKILL',
          rows: [
            { label: 'SIGTERM (15)', value: 'ขอปิดดีๆ (ดักได้)', accent: 'teal' },
            { label: 'SIGKILL (9)', value: 'ชักปลั๊ก (ดักไม่ได้)', accent: 'rose' },
          ],
          footnote: 'ถ้าครบ 30 วิแล้วยังไม่ปิด ระบบจะส่ง SIGKILL ตามมา',
        },
      };
    }

    case 'graceful_order': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ลำดับ Graceful Shutdown 4 ขั้นเพื่อกัน 502 ระหว่าง Deploy',
        nodes: [
          {
            id: 's1',
            x: 135,
            y: 255,
            kind: 'shield',
            color: 'blue',
            label: '1. รับ SIGTERM',
            sublabel: 'ปิดรับคำขอใหม่',
            badge: 'server.close()',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 's2',
            x: 370,
            y: 255,
            kind: 'queue',
            color: 'amber',
            label: '2. Drain งานค้าง',
            sublabel: 'รอคำขอเก่าตอบครบ',
            badge: 'ไม่หลุด 502!',
            badgeTone: 'amber',
            highlight: true,
            visible: true,
          },
          {
            id: 's3',
            x: 615,
            y: 255,
            kind: 'database',
            color: 'emerald',
            label: '3. ปิด Pool → Exit 0',
            sublabel: 'DB / Queue / Log',
            badge: 'สะอาดหมดจด',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-b',
            from: { x: 195, y: 255 },
            to: { x: 310, y: 255 },
            visible: true,
            color: 'blue',
            packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 0.9 },
          },
          {
            id: 'b-c',
            from: { x: 430, y: 255 },
            to: { x: 555, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ขั้นที่ 1', value: 'หยุดรับใหม่', tone: 'flow', icon: 'shield' },
          { label: 'ขั้นที่ 2', value: 'Drain งานค้าง', tone: 'warn', icon: 'clock' },
          { label: 'ขั้นที่ 3', value: 'ปิด DB Pool', tone: 'hit', icon: 'db' },
          { label: 'ขั้นที่ 4', value: 'Exit Code 0', tone: 'hit', icon: 'zap' },
        ],
        codeSnippet: {
          language: 'ts',
          caption: 'โครงสร้าง Graceful Shutdown มาตรฐานใน Node.js เพื่อกัน 502 ตอน Deploy',
          code: `process.on('SIGTERM', () => {
  isReady = false;             // 1) ให้ LB หยุดส่งทราฟฟิกใหม่
  server.close(async () => {   // 2) รอคำขอที่ทำค้างอยู่จบ
    await db.end();            // 3) ปิด DB Pool & Flush Log
    process.exit(0);           // 4) ออกอย่างสวยงาม
  });
});`,
        },
      };
    }

    case 'pid1_trap': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ใช้ Shell Form ใน Dockerfile ทำให้ /bin/sh เป็น PID 1 และกลืน SIGTERM ทิ้ง',
        nodes: baseNodes({
          leftKind: 'cpu',
          leftColor: 'blue',
          leftLabel: 'Docker Stop',
          leftSub: 'ส่ง SIGTERM',
          midColor: 'rose',
          midLabel: '/bin/sh (PID 1)',
          midSub: 'CMD node app.js',
          midBadge: 'กลืน SIGTERM!',
          midTone: 'fault',
          midFault: true,
          rightKind: 'server',
          rightColor: 'amber',
          rightLabel: 'node app.js',
          rightSub: 'ไม่ได้รับสัญญาณ!',
          rightBadge: 'รอโดน SIGKILL',
          rightTone: 'amber',
        }),
        links: [
          {
            id: 'l-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'blue',
            label: 'SIGTERM → PID 1',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 0.9 },
          },
          {
            id: 'm-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            dashed: true,
            fault: true,
            label: 'ไม่ส่งต่อ!',
            labelTone: 'fault',
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'SHELL FORM', value: 'CMD node app.js', tone: 'fault', icon: 'alert' },
          { label: 'PID 1', value: '/bin/sh (ตัวกลาง)', tone: 'fault', icon: 'cpu' },
          { label: 'EXEC FORM', value: '["node","app.js"]', tone: 'hit', icon: 'shield' },
          { label: 'ผลตอนจบ', value: 'ค้างจนโดน 137', tone: 'fault', icon: 'clock' },
        ],
        codeSnippet: {
          language: 'bash',
          caption: 'ใน Dockerfile ใช้ Exec Form เพื่อให้แอปเป็น PID 1 และรับ SIGTERM ได้ตรงๆ',
          code: `# ❌ Shell form: /bin/sh เป็น PID 1 แล้วกลืน SIGTERM
CMD node server.js

# ✅ Exec form: node เป็น PID 1 รับ SIGTERM ตรงๆ
CMD ["node", "server.js"]`,
        },
      };
    }

    case 'bind_loopback': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'แอปที่ Bind 127.0.0.1 ใน Container รับได้แค่วงใน ทำให้ทราฟฟิกภายนอกเจอ Connection Refused',
        nodes: baseNodes({
          leftLabel: 'Load Balancer / Host',
          leftSub: 'ยิงเข้าพอร์ต 3000',
          leftBadge: 'Connection Refused',
          leftTone: 'fault',
          leftFault: true,
          midColor: 'amber',
          midLabel: 'Container App',
          midSub: '127.0.0.1:3000',
          midBadge: 'วงในเท่านั้น!',
          midTone: 'amber',
          midFault: true,
          rightColor: 'slate',
          rightSub: 'ไม่มี Error ใน Log',
          rightDimmed: true,
        }),
        links: [
          {
            id: 'l-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            dashed: true,
            fault: true,
            label: 'เข้าไม่ได้!',
            labelTone: 'fault',
            packet: { mode: 'none' },
          },
          {
            id: 'm-r',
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
          { label: 'BIND IP', value: '127.0.0.1', tone: 'fault', icon: 'alert' },
          { label: 'ขอบเขต', value: 'Loopback เท่านั้น', tone: 'warn', icon: 'shield' },
          { label: 'จากภายนอก', value: 'Refused!', tone: 'fault', icon: 'zap' },
          { label: 'ใน LOG แอป', value: 'ดูเหมือนปกติ', tone: 'warn', icon: 'db' },
        ],
        noteCard: {
          id: 'loopback-note',
          icon: 'flag',
          title: 'อาการคลาสสิกใน Docker',
          rows: [
            { label: '127.0.0.1', value: 'คุยได้แค่ในตัวเอง', accent: 'rose' },
            { label: '0.0.0.0', value: 'รับจากทุก Interface', accent: 'teal' },
          ],
          footnote: 'Log บอก Listening แต่เข้าเว็บไม่ได้ ให้เช็ก IP ที่ Bind ก่อน Firewall',
        },
      };
    }

    case 'bind_all': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เปลี่ยนมา Bind 0.0.0.0 เพื่อให้ทราฟฟิกจาก Host และ Load Balancer เชื่อมต่อเข้ามาได้',
        nodes: baseNodes({
          leftLabel: 'Load Balancer / Host',
          leftSub: 'ยิงเข้าพอร์ต 3000',
          leftBadge: '200 OK!',
          leftTone: 'teal',
          midColor: 'teal',
          midLabel: 'Container App',
          midSub: '0.0.0.0:3000',
          midBadge: 'ทุก Interface',
          midTone: 'teal',
          midHighlight: true,
          rightColor: 'emerald',
          rightSub: 'รับงานปกติ',
          rightBadge: 'ออนไลน์',
          rightTone: 'teal',
        }),
        links: [
          {
            id: 'l-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            label: 'ทะลุเข้ามาได้',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
          {
            id: 'm-r',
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
          { label: 'BIND IP', value: '0.0.0.0', tone: 'hit', icon: 'shield' },
          { label: 'ขอบเขต', value: 'ทุก Interface', tone: 'hit', icon: 'zap' },
          { label: 'จากภายนอก', value: '200 OK!', tone: 'hit', icon: 'db' },
          { label: 'HEALTH CHECK', value: 'ผ่านฉลุย', tone: 'hit', icon: 'clock' },
        ],
        codeSnippet: {
          language: 'ts',
          caption: 'ใน Docker / Kubernetes ต้อง Listen บน 0.0.0.0 เพื่อให้ Host และ LB เข้าถึงได้',
          code: `// ❌ ใน Container ข้างนอกเข้าไม่ได้: app.listen(3000, '127.0.0.1')
// ✅ เปิดรับทุก Network Interface ภายใน Container
app.listen(3000, '0.0.0.0');`,
        },
      };
    }

    case 'port_perms': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ตรวจพอร์ตชนด้วย ss -tulpn รันแอปด้วย non-root บนพอร์ต 1024 ขึ้นไป และใช้ chmod 600 แทน 777',
        nodes: baseNodes({
          leftKind: 'cpu',
          leftColor: 'violet',
          leftLabel: 'ss -tulpn / lsof',
          leftSub: 'หา PID ที่ยึดพอร์ต',
          leftBadge: 'แก้ EADDRINUSE',
          leftTone: 'violet',
          midKind: 'shield',
          midColor: 'teal',
          midLabel: 'Non-Root (Port 3000)',
          midSub: 'พอร์ต >= 1024',
          midBadge: 'Least Privilege',
          midTone: 'teal',
          midHighlight: true,
          rightKind: 'key',
          rightColor: 'emerald',
          rightLabel: '.env (chmod 600)',
          rightSub: 'เจ้าของอ่าน/เขียนได้คนเดียว',
          rightBadge: 'ห้าม 777!',
          rightTone: 'teal',
        }),
        links: [
          {
            id: 'l-m',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'violet',
            dashed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'm-r',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'EADDRINUSE', value: 'ss -tulpn', tone: 'flow', icon: 'cpu' },
          { label: 'APP PORT', value: '>= 1024 (non-root)', tone: 'hit', icon: 'shield' },
          { label: 'CHMOD 600', value: 'ไฟล์ลับ .env', tone: 'hit', icon: 'db' },
          { label: 'CHMOD 777', value: 'ห้ามใช้!', tone: 'fault', icon: 'alert' },
        ],
        codeSnippet: {
          language: 'bash',
          caption: 'คำสั่งหาโปรเซสที่ยึดพอร์ตและการตั้งสิทธิ์ไฟล์ลับอย่างปลอดภัย',
          code: `# หาว่า PID ไหนจองพอร์ต 3000 ค้างอยู่
ss -tulpn | grep :3000
# หรือ lsof -i :3000

# ตั้งสิทธิ์ไฟล์ความลับให้เฉพาะเจ้าของอ่าน/เขียนได้ (ไม่ใช้ 777!)
chmod 600 .env`,
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุปพื้นฐาน Linux Processes, Signals, Exit 137 และ Ports',
        nodes: [
          {
            id: 'sig',
            x: 145,
            y: 255,
            kind: 'shield',
            color: 'teal',
            label: 'SIGTERM (15)',
            sublabel: 'Graceful → Exit 0',
            badge: 'กัน 502',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'oom',
            x: 375,
            y: 255,
            kind: 'cpu',
            color: 'rose',
            label: 'SIGKILL (9)',
            sublabel: 'Exit 137 = 128+9',
            badge: 'เช็ก OOMKilled',
            badgeTone: 'fault',
            visible: true,
          },
          {
            id: 'port',
            x: 605,
            y: 255,
            kind: 'server',
            color: 'violet',
            label: 'Bind 0.0.0.0',
            sublabel: 'Non-root · chmod 600',
            badge: 'ss -tulpn',
            badgeTone: 'violet',
            visible: true,
          },
        ],
        links: [
          {
            id: 's-o',
            from: { x: 205, y: 255 },
            to: { x: 315, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'o-p',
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
          { label: 'SIGTERM', value: 'Graceful (15)', tone: 'hit', icon: 'shield' },
          { label: 'SIGKILL', value: 'Exit 137 (9)', tone: 'fault', icon: 'alert' },
          { label: 'CONTAINER', value: 'Bind 0.0.0.0', tone: 'hit', icon: 'zap' },
          { label: 'SECURITY', value: 'Non-root + 600', tone: 'hit', icon: 'db' },
        ],
      };
    }
  }
}
