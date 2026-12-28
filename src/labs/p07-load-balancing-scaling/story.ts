import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaSceneSpec } from '@/components/diorama/types';

// Keep generous top padding for floating HUD cards and bottom padding for quiet legend
const VB: [number, number, number, number] = [0, -38, 780, 480];

export function renderLoadBalancingStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'vertical_limit': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Scale Up ขยายเครื่องเดิมให้ใหญ่ขึ้น ง่ายวันแรกแต่แพงเร็วและชนเพดานฮาร์ดแวร์',
        nodes: [
          {
            id: 'users',
            x: 165,
            y: 255,
            kind: 'laptop',
            color: 'blue',
            label: 'ผู้ใช้ทั้งหมด',
            sublabel: 'วิ่งเข้าเครื่องเดียว',
            visible: true,
          },
          {
            id: 'big-server',
            x: 470,
            y: 255,
            kind: 'tower',
            color: 'amber',
            label: 'Server ตัวใหญ่',
            sublabel: '64 CPU · 256 GB RAM',
            badge: 'แพง ×4 · ชนเพดาน',
            badgeTone: 'amber',
            scale: 1.08,
            visible: true,
          },
        ],
        links: [
          {
            id: 'u-s',
            from: { x: 225, y: 255 },
            to: { x: 402, y: 255 },
            visible: true,
            color: 'amber',
            label: '100% ทราฟฟิก',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 1.1 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'วิธีขยาย', value: 'Scale Up', tone: 'flow', icon: 'cpu' },
          { label: 'จำนวนเครื่อง', value: '1 เครื่อง', tone: 'warn', icon: 'db' },
          { label: 'ค่าเครื่อง', value: 'พุ่งเร็ว', tone: 'warn', icon: 'zap' },
          { label: 'ความเสี่ยง', value: 'SPOF!', tone: 'fault', icon: 'alert' },
        ],
        noteCard: {
          id: 'scale-up-pros-cons',
          icon: 'flag',
          title: 'ข้อดี-จำกัดของ Scale Up',
          rows: [
            { label: 'ข้อดี', value: 'ง่าย ไม่ต้องแก้โค้ดเลย', accent: 'teal' },
            { label: 'ข้อจำกัด', value: 'แพงทวีคูณ + ชนเพดาน', accent: 'amber' },
          ],
          footnote: 'เครื่องใหญ่ 2 เท่ามักแพงกว่าเครื่องเล็ก 2 ตัว',
        },
      };
    }

    case 'spof_down': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Single Point of Failure เมื่อเครื่องเดียวล่มหรือรีบูต ผู้ใช้ทั้งหมดเข้าเว็บไม่ได้ทันที',
        nodes: [
          {
            id: 'users',
            x: 165,
            y: 255,
            kind: 'laptop',
            color: 'rose',
            label: 'ผู้ใช้ทั้งหมด',
            sublabel: 'เข้าเว็บไม่ได้!',
            badge: 'ล่ม 100%',
            badgeTone: 'fault',
            visible: true,
          },
          {
            id: 'big-server',
            x: 470,
            y: 255,
            kind: 'tower',
            color: 'rose',
            label: 'Server ตัวเดียว',
            sublabel: 'รีบูต / ฮาร์ดแวร์พัง',
            badge: 'SPOF!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'u-s',
            from: { x: 225, y: 255 },
            to: { x: 402, y: 255 },
            visible: true,
            color: 'rose',
            dashed: true,
            label: 'Connection Refused',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'เครื่องสำรอง', value: '0 เครื่อง', tone: 'fault', icon: 'shield' },
          { label: 'UPTIME', value: '0% (ล่ม)', tone: 'fault', icon: 'alert' },
          { label: 'DEPLOY ใหม่', value: 'มี Downtime', tone: 'warn', icon: 'clock' },
          { label: 'สถานะ', value: 'SPOF', tone: 'fault', icon: 'cpu' },
        ],
        noteCard: {
          id: 'spof-meaning',
          icon: 'bolt',
          title: 'SPOF = จุดดับเดียว',
          rows: [
            { label: 'เครื่องพัง 1 ตัว', value: 'เว็บดับทั้งประเทศ', accent: 'rose' },
            { label: 'แค่กดอัปเกรด/Deploy', value: 'ลูกค้าหลุดทันที', accent: 'amber' },
          ],
          footnote: 'ถ้าอยาก Zero-Downtime ต้องมีมากกว่า 1 เครื่อง',
        },
      };
    }

    case 'add_lb': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'วาง Load Balancer ด้านหน้าเพื่อกระจายคำขอให้ App Server หลายเครื่อง',
        nodes: [
          {
            id: 'users',
            x: 130,
            y: 255,
            kind: 'laptop',
            color: 'blue',
            label: 'ผู้ใช้',
            sublabel: 'เข้าโดเมนเดียว',
            visible: true,
          },
          {
            id: 'lb',
            x: 370,
            y: 255,
            kind: 'shield',
            color: 'blue',
            label: 'Load Balancer',
            sublabel: 'Nginx / ALB',
            badge: 'Round-Robin',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'app-a',
            x: 625,
            y: 68,
            kind: 'server',
            color: 'teal',
            label: 'App Server A',
            sublabel: 'รับ 50%',
            visible: true,
          },
          {
            id: 'app-b',
            x: 625,
            y: 255,
            kind: 'server',
            color: 'teal',
            label: 'App Server B',
            sublabel: 'รับ 50%',
            visible: true,
          },
        ],
        links: [
          {
            id: 'u-lb',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'blue',
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'lb-a',
            from: { x: 425, y: 225 },
            to: { x: 565, y: 95 },
            visible: true,
            color: 'teal',
            label: 'Req #1',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'lb-b',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'teal',
            label: 'Req #2',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'วิธีขยาย', value: 'Scale Out', tone: 'hit', icon: 'zap' },
          { label: 'INSTANCES', value: '2+ เครื่อง', tone: 'hit', icon: 'cpu' },
          { label: 'ตัวแจกงาน', value: 'LB', tone: 'flow', icon: 'shield' },
          { label: 'ข้อแม้', value: 'Stateless!', tone: 'warn', icon: 'alert' },
        ],
        noteCard: {
          id: 'lb-intro',
          icon: 'shield',
          title: 'หน้าที่ Load Balancer',
          rows: [
            { label: 'แจกงานเท่าๆ กัน', value: 'App A 50% · App B 50%', accent: 'teal' },
            { label: 'ข้อควรระวัง', value: 'ถ้าแอปจำของในเครื่อง = พัง!', accent: 'amber' },
          ],
          footnote: 'แค่ก๊อปโค้ดไปรัน 2 เครื่องยังไม่พอ ถ้ามี State ซ่อนอยู่',
        },
      };
    }

    case 'stateful_trap_session': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'กับดัก Session ใน RAM: ล็อกอินที่เครื่อง A แต่คำขอถัดไปโดนส่งเข้าเครื่อง B จนหลุด 401',
        nodes: [
          {
            id: 'users',
            x: 130,
            y: 255,
            kind: 'laptop',
            color: 'rose',
            label: 'ผู้ใช้',
            sublabel: 'เด้งไปหน้า Login!',
            badge: 'หลุด 401!',
            badgeTone: 'fault',
            visible: true,
          },
          {
            id: 'lb',
            x: 370,
            y: 255,
            kind: 'shield',
            color: 'blue',
            label: 'Load Balancer',
            sublabel: 'ส่งสลับ A → B',
            visible: true,
          },
          {
            id: 'app-a',
            x: 625,
            y: 68,
            kind: 'server',
            color: 'emerald',
            label: 'App Server A',
            sublabel: 'RAM: มี session',
            badge: 'ล็อกอินผ่าน',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'app-b',
            x: 625,
            y: 255,
            kind: 'server',
            color: 'rose',
            label: 'App Server B',
            sublabel: 'RAM: ว่างเปล่า!',
            badge: '401 ไม่รู้จัก!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'u-lb',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fb7185', speed: 1.0 },
          },
          {
            id: 'lb-a',
            from: { x: 425, y: 225 },
            to: { x: 565, y: 95 },
            visible: true,
            color: 'emerald',
            dashed: true,
            label: '1. Login ที่ A',
            labelTone: 'teal',
            packet: { mode: 'none' },
          },
          {
            id: 'lb-b',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            label: '2. วิ่งเข้า B → 401!',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185', speed: 1.2 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'กับดักที่ 1', value: 'Session RAM', tone: 'fault', icon: 'alert' },
          { label: 'REQ #1 (A)', value: '200 OK', tone: 'hit', icon: 'users' },
          { label: 'REQ #2 (B)', value: '401!', tone: 'fault', icon: 'shield' },
          { label: 'สาเหตุ', value: 'RAM แยกกัน', tone: 'warn', icon: 'cpu' },
        ],
        noteCard: {
          id: 'trap-session',
          icon: 'flag',
          title: 'ทำไมลูกค้าเด้งหลุดล็อกอิน',
          rows: [
            { label: 'App A', value: 'เก็บ session ไว้ใน RAM ตัวเอง', accent: 'teal' },
            { label: 'App B', value: 'มองไม่เห็น RAM ของ A!', accent: 'rose' },
          ],
          footnote: 'ห้ามเก็บ Session หรือ Rate-limit Counter ในตัวแปรหน่วยความจำ',
        },
      };
    }

    case 'stateful_trap_disk_cron': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'กับดักไฟล์บน Local Disk หาย (404) และ Cron Job ในตัวแอปรันซ้ำทุกเครื่อง',
        nodes: [
          {
            id: 'app-a',
            x: 195,
            y: 255,
            kind: 'server',
            color: 'amber',
            label: 'App Server A',
            sublabel: './uploads/a.png · Cron',
            badge: 'ส่งเมลรอบที่ 1!',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'app-b',
            x: 470,
            y: 255,
            kind: 'server',
            color: 'rose',
            label: 'App Server B',
            sublabel: 'ไม่มี a.png · Cron',
            badge: '404 · ส่งเมลรอบ 2!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-b',
            from: { x: 255, y: 255 },
            to: { x: 410, y: 255 },
            visible: true,
            color: 'rose',
            dashed: true,
            label: 'ดิสก์แยก · Cron ซ้ำ',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'กับดักที่ 2', value: 'Local Disk', tone: 'fault', icon: 'db' },
          { label: 'รูปภาพ', value: '404 หาย!', tone: 'fault', icon: 'alert' },
          { label: 'กับดักที่ 3', value: 'Cron ในแอป', tone: 'fault', icon: 'clock' },
          { label: '4 เครื่อง =', value: 'ส่งซ้ำ 4 รอบ', tone: 'warn', icon: 'zap' },
        ],
        noteCard: {
          id: 'trap-disk-cron',
          icon: 'pulse',
          title: 'อีก 2 จุดตายยอดฮิต',
          rows: [
            { label: 'ไฟล์อัปโหลด ./uploads', value: 'อีกเครื่องหาไม่เจอ (404)', accent: 'rose' },
            { label: 'node-cron ใน server.ts', value: 'ขยาย N เครื่อง = รันซ้ำ N รอบ', accent: 'amber' },
          ],
          footnote: 'AI ชอบเจนโค้ด 2 ท่านี้ เพราะทดสอบในเครื่องเดียวแล้วผ่าน',
        },
      };
    }

    case 'sticky_warning': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Sticky Session เป็นแค่ทางลัดชั่วคราว โหลดเอียงและเมื่อเครื่องพังหรือ Deploy State ก็หาย',
        nodes: [
          {
            id: 'users',
            x: 130,
            y: 255,
            kind: 'laptop',
            color: 'amber',
            label: 'ผู้ใช้ 80%',
            sublabel: 'ติดเกาะเครื่อง A',
            visible: true,
          },
          {
            id: 'lb',
            x: 370,
            y: 255,
            kind: 'shield',
            color: 'amber',
            label: 'LB (Sticky)',
            sublabel: 'ผูก Cookie → เครื่องเดิม',
            badge: 'ทางลัดชั่วคราว',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'app-a',
            x: 625,
            y: 68,
            kind: 'server',
            color: 'rose',
            label: 'App Server A',
            sublabel: 'โหลด 85% (เอียง!)',
            badge: 'รีบูต = หาย!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'app-b',
            x: 625,
            y: 255,
            kind: 'server',
            color: 'slate',
            label: 'App Server B',
            sublabel: 'โหลด 15% (ว่าง)',
            dimmed: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'u-lb',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fb7185', speed: 1.1 },
          },
          {
            id: 'lb-a',
            from: { x: 425, y: 225 },
            to: { x: 565, y: 95 },
            visible: true,
            color: 'rose',
            label: 'โหลดหนัก 85%',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
          {
            id: 'lb-b',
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
          { label: 'STICKY', value: 'แก้ไม่จบ', tone: 'warn', icon: 'alert' },
          { label: 'LOAD BALANCE', value: 'เอียง 85/15', tone: 'fault', icon: 'cpu' },
          { label: 'เมื่อ A รีบูต', value: 'Session หาย!', tone: 'fault', icon: 'db' },
          { label: 'ทางแก้จริง', value: 'Stateless', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'why-not-sticky',
          icon: 'clock',
          title: 'ทำไม Sticky Session ไม่พอ',
          rows: [
            { label: '1. โหลดไม่สมดุล', value: 'คนเกาะเครื่องเดิมจนอืด', accent: 'amber' },
            { label: '2. Deploy / เครื่องพัง', value: 'State ใน RAM ก็หายอยู่ดี', accent: 'rose' },
          ],
          footnote: 'ใช้เฉพาะกรณีพิเศษเช่น WebSocket บางแบบ ไม่ใช้แทน Stateless',
        },
      };
    }

    case 'stateless_scale_out': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ย้าย Session ไป Redis, ไฟล์ไป S3 และ Cron ไป Scheduler กลาง เพื่อให้ App Server Stateless แท้จริง',
        nodes: [
          {
            id: 'lb',
            x: 135,
            y: 255,
            kind: 'shield',
            color: 'blue',
            label: 'Load Balancer',
            sublabel: 'แจกงานอิสระ',
            visible: true,
          },
          {
            id: 'apps',
            x: 370,
            y: 255,
            kind: 'server',
            color: 'teal',
            label: 'App Pool (×4)',
            sublabel: 'Stateless 100%',
            badge: 'ขยายเพิ่มลดได้',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'redis',
            x: 370,
            y: 68,
            kind: 'bucket',
            color: 'emerald',
            label: 'Redis / S3 / Cron',
            sublabel: 'Shared State กลาง',
            badge: 'แยกออกแล้ว',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'db',
            x: 625,
            y: 255,
            kind: 'database',
            color: 'emerald',
            label: 'Database',
            sublabel: 'แหล่งความจริง',
            visible: true,
          },
        ],
        links: [
          {
            id: 'lb-app',
            from: { x: 193, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'app-shared',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'emerald',
            label: 'Session · Files · Lock',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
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
      };
      return {
        scene,
        hud: [
          { label: 'APP TIER', value: 'Stateless', tone: 'hit', icon: 'shield' },
          { label: 'SESSION', value: 'Redis', tone: 'hit', icon: 'zap' },
          { label: 'FILES', value: 'S3 / R2', tone: 'hit', icon: 'db' },
          { label: 'SCALE OUT', value: '1 → 8 เครื่อง', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'stateless-checklist',
          icon: 'shield',
          title: 'ย้าย 3 อย่างออกนอก App',
          rows: [
            { label: 'Session / Rate Limit', value: '→ Redis กลาง', accent: 'teal' },
            { label: 'ไฟล์อัปโหลด', value: '→ Object Storage (S3/R2)', accent: 'teal' },
            { label: 'Cron Job', value: '→ Scheduler / Lock กลาง', accent: 'teal' },
          ],
          footnote: 'ผู้ใช้เข้าเครื่องไหนก็เห็นข้อมูลตรงกันเป๊ะ Autoscale ได้ทันที',
        },
      };
    }

    case 'health_check': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Readiness Health Check (/readyz) ช่วยคัดเครื่องที่พังออกจาก Load Balancer อัตโนมัติ',
        nodes: [
          {
            id: 'users',
            x: 130,
            y: 255,
            kind: 'laptop',
            color: 'blue',
            label: 'ผู้ใช้',
            sublabel: 'ใช้งานปกติ!',
            badge: '0 Downtime',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'lb',
            x: 370,
            y: 255,
            kind: 'shield',
            color: 'teal',
            label: 'Load Balancer',
            sublabel: 'เช็ก /readyz ทุก 5 วิ',
            badge: 'Auto-Failover',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'app-a',
            x: 625,
            y: 68,
            kind: 'server',
            color: 'emerald',
            label: 'App Server A',
            sublabel: '/readyz → 200 OK',
            badge: 'รับ 100% แทน',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'app-b',
            x: 625,
            y: 255,
            kind: 'server',
            color: 'rose',
            label: 'App Server B',
            sublabel: '/readyz → 503',
            badge: 'คัดออกแล้ว!',
            badgeTone: 'fault',
            fault: true,
            dimmed: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'u-lb',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'lb-a',
            from: { x: 425, y: 225 },
            to: { x: 565, y: 95 },
            visible: true,
            color: 'emerald',
            label: 'โอนทราฟฟิกไป A',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.1 },
          },
          {
            id: 'lb-b',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            dashed: true,
            dimmed: true,
            label: 'หยุดส่งงานใหม่',
            labelTone: 'fault',
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'PROBE', value: '/readyz', tone: 'flow', icon: 'shield' },
          { label: 'APP B', value: '503 (ตัดออก)', tone: 'warn', icon: 'alert' },
          { label: 'APP A', value: '200 (รับแทน)', tone: 'hit', icon: 'cpu' },
          { label: 'FAILOVER', value: 'อัตโนมัติ', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'healthz-vs-readyz',
          icon: 'bolt',
          title: '2 เส้น Health Check',
          rows: [
            { label: '/healthz (Liveness)', value: 'Process ยังไม่ตายใช่ไหม', accent: 'amber' },
            { label: '/readyz (Readiness)', value: 'พร้อมรับงานจริงหรือยัง', accent: 'teal' },
          ],
          footnote: 'LB ดู /readyz — ถ้าต่อ DB/Redis ไม่ได้ให้ตอบ 503 ทันที',
        },
      };
    }

    case 'graceful_shutdown': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Graceful Shutdown เมื่อรับสัญญาณ SIGTERM จะเลิกส่งงานใหม่แล้วเคลียร์งานค้างให้จบก่อนปิด',
        nodes: [
          {
            id: 'lb',
            x: 155,
            y: 255,
            kind: 'shield',
            color: 'teal',
            label: 'Load Balancer',
            sublabel: 'เลิกส่งงานใหม่',
            visible: true,
          },
          {
            id: 'old',
            x: 410,
            y: 255,
            kind: 'server',
            color: 'amber',
            label: 'App เก่า (SIGTERM)',
            sublabel: 'เคลียร์งานค้าง 3 req',
            badge: 'Draining...',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'new',
            x: 630,
            y: 255,
            kind: 'server',
            color: 'emerald',
            label: 'App ใหม่ (v2)',
            sublabel: 'รับงานใหม่แทน',
            badge: 'ไร้ 502!',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'lb-old',
            from: { x: 215, y: 255 },
            to: { x: 352, y: 255 },
            visible: true,
            color: 'amber',
            dashed: true,
            label: 'รอจบก่อนปิด',
            labelTone: 'amber',
            packet: { mode: 'none' },
          },
          {
            id: 'old-new',
            from: { x: 468, y: 255 },
            to: { x: 570, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'v2 รับงานต่อ',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'สัญญาณ', value: 'SIGTERM', tone: 'flow', icon: 'zap' },
          { label: '/readyz', value: 'ตอบ 503', tone: 'warn', icon: 'alert' },
          { label: 'งานค้างเดิม', value: 'เคลียร์จนจบ', tone: 'hit', icon: 'clock' },
          { label: 'ERROR 502', value: '0 ครั้ง!', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'sigterm-steps',
          icon: 'shield',
          title: 'ลำดับ Graceful Shutdown',
          rows: [
            { label: '1. รับ SIGTERM', value: '/readyz → 503', accent: 'amber' },
            { label: '2. หยุดรับงานใหม่', value: 'เคลียร์งานค้างให้จบ', accent: 'teal' },
            { label: '3. ปิด DB Pool', value: 'แล้วค่อย exit(0)', accent: 'teal' },
          ],
          footnote: 'ทำให้ Deploy วันละหลายรอบโดยไม่ตัดสายลูกค้าเลย',
        },
        codeSnippet: {
          language: 'ts',
          caption: 'ดัก SIGTERM เพื่อทำ Graceful Shutdown กัน Error 502 ตอน Deploy',
          code: `let isDraining = false;
app.get('/readyz', (_req, res) =>
  isDraining ? res.status(503).send('draining') : res.send('ok')
);

process.on('SIGTERM', () => {
  isDraining = true; // บอก Load Balancer ให้เลิกส่งงานใหม่
  server.close(() => db.end().then(() => process.exit(0)));
});`,
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุปสถาปัตยกรรม Load Balancing และ Stateless Scale Out',
        nodes: [
          {
            id: 'lb',
            x: 135,
            y: 255,
            kind: 'shield',
            color: 'teal',
            label: 'Load Balancer',
            sublabel: '/readyz + Failover',
            visible: true,
          },
          {
            id: 'apps',
            x: 370,
            y: 255,
            kind: 'server',
            color: 'teal',
            label: 'Stateless Apps',
            sublabel: 'Scale Out + SIGTERM',
            badge: '0 Downtime',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'shared',
            x: 625,
            y: 255,
            kind: 'bucket',
            color: 'emerald',
            label: 'Redis / S3 / Cron',
            sublabel: 'Shared State',
            badge: 'ปลอดภัย',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'lb-a',
            from: { x: 193, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'a-s',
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
          { label: 'SCALE', value: 'Stateless Out', tone: 'hit', icon: 'cpu' },
          { label: 'SHARED STATE', value: 'Redis / S3', tone: 'hit', icon: 'db' },
          { label: 'HEALTH CHECK', value: '/readyz', tone: 'flow', icon: 'shield' },
          { label: 'DEPLOY', value: '0 Downtime', tone: 'hit', icon: 'zap' },
        ],
      };
    }
  }
}
