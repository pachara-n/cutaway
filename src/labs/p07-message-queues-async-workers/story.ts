import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaSceneSpec } from '@/components/diorama/types';

// Keep generous top padding for floating HUD cards and bottom padding for quiet legend
const VB: [number, number, number, number] = [0, -38, 780, 480];

export function renderQueueStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'sync_overload': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'API ทำทุกอย่างแบบ Sync พอโหลดพุ่ง 800/s ก็ชนคอขวดจนเกิด 504 Timeout ยกแผง',
        nodes: [
          {
            id: 'users',
            x: 130,
            y: 255,
            kind: 'laptop',
            color: 'blue',
            label: 'ผู้ใช้',
            sublabel: 'โหลด 800 req/s',
            badge: '504 Timeout!',
            badgeTone: 'fault',
            visible: true,
          },
          {
            id: 'api',
            x: 370,
            y: 255,
            kind: 'server',
            color: 'rose',
            label: 'API Server',
            sublabel: 'ยืนรออีเมล + PDF',
            badge: 'ค้างเต็ม!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'smtp',
            x: 625,
            y: 255,
            kind: 'doc',
            color: 'rose',
            label: 'SMTP / PDF',
            sublabel: 'รับไหวแค่ 250/s',
            badge: 'ล่ม 550 req/s',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'u-api',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            label: '800 req/s',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.7 },
          },
          {
            id: 'api-smtp',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'rose',
            label: 'ช้า 2.5 วิ',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 0.7 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'LOAD เข้ามา', value: '800/s', tone: 'warn', icon: 'users' },
          { label: 'รับไหวจริง', value: '250/s', tone: 'fault', icon: 'cpu' },
          { label: 'TIMEOUT', value: '550/s!', tone: 'fault', icon: 'alert' },
          { label: 'LATENCY', value: '2,500 ms', tone: 'fault', icon: 'clock' },
        ],
        noteCard: {
          id: 'sync-bottleneck',
          icon: 'flag',
          title: 'ปัญหาของการรอทุกอย่าง',
          rows: [
            { label: 'บันทึกออเดอร์ (DB)', value: '~15 ms (เร็วมาก)', accent: 'teal' },
            { label: 'สร้าง PDF + ส่งอีเมล', value: '~2,500 ms (ช้ามาก)', accent: 'rose' },
          ],
          footnote: 'งานช้าแค่ตัวเดียวลาก API ทั้งเว็บให้ค้างตามกันหมด',
        },
      };
    }

    case 'slow_dependency': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'แยกงานที่ผู้ใช้ต้องรอทันที ออกจากงานที่ทำเบื้องหลังได้',
        nodes: [
          {
            id: 'users',
            x: 130,
            y: 255,
            kind: 'laptop',
            color: 'blue',
            label: 'ผู้ใช้',
            sublabel: 'กดสั่งซื้อ',
            visible: true,
          },
          {
            id: 'api',
            x: 370,
            y: 255,
            kind: 'server',
            color: 'teal',
            label: 'API Server',
            sublabel: 'บันทึกออเดอร์ 15 ms',
            badge: 'งานด่วน (Sync)',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'slow',
            x: 625,
            y: 255,
            kind: 'doc',
            color: 'amber',
            label: 'อีเมล / PDF',
            sublabel: '2–5 วินาที',
            badge: 'ทำทีหลังได้!',
            badgeTone: 'amber',
            visible: true,
          },
        ],
        links: [
          {
            id: 'u-api',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            label: 'ตอบได้เลย',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'api-slow',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'amber',
            dashed: true,
            label: 'แยกออกนอก Path',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 0.7 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'งานด่วน', value: 'บันทึก DB', tone: 'hit', icon: 'db' },
          { label: 'งานช้า', value: 'PDF / เมล', tone: 'warn', icon: 'clock' },
          { label: 'ลูกค้าต้องรอ?', value: 'ไม่ต้อง!', tone: 'hit', icon: 'users' },
          { label: 'แนวคิด', value: 'Decouple', tone: 'flow', icon: 'zap' },
        ],
        noteCard: {
          id: 'sync-vs-async',
          icon: 'pulse',
          title: 'แยกอะไรไว้ตรงไหน',
          rows: [
            { label: 'Sync (ใน API)', value: 'ตัดสต็อก · บันทึกออเดอร์', accent: 'teal' },
            { label: 'Async (Worker)', value: 'อีเมล · PDF · Webhook', accent: 'amber' },
          ],
          footnote: 'ถ้าปลายทางช้าหรือล่ม ออเดอร์หลักต้องไม่ล่มตาม',
        },
      };
    }

    case 'queue_buffer': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'วาง Message Queue คั่นกลางเพื่อให้ API ตอบ 202 ใน 20 ms และ Worker ค่อยๆ ระบายงาน',
        nodes: [
          {
            id: 'users',
            x: 130,
            y: 255,
            kind: 'laptop',
            color: 'blue',
            label: 'ผู้ใช้',
            sublabel: 'รับ 202 Accepted',
            badge: '20 ms!',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'api',
            x: 370,
            y: 255,
            kind: 'server',
            color: 'teal',
            label: 'API Server',
            sublabel: 'โยนงานเข้าคิว',
            badge: '0 งานหลุด',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'queue',
            x: 370,
            y: 68,
            kind: 'queue',
            color: 'amber',
            label: 'Message Queue',
            sublabel: 'SQS / RabbitMQ',
            badge: 'ซับแรงกระแทก',
            badgeTone: 'amber',
            highlight: true,
            visible: true,
          },
          {
            id: 'worker',
            x: 625,
            y: 255,
            kind: 'cpu',
            color: 'emerald',
            label: 'Async Worker',
            sublabel: 'ค่อยๆ ดึง 250/s',
            badge: 'Load Leveling',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'u-api',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'teal',
            label: '202 ใน 20 ms',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf', speed: 1.2 },
          },
          {
            id: 'api-q',
            from: { x: 370, y: 202 },
            to: { x: 370, y: 148 },
            visible: true,
            color: 'amber',
            label: 'Enqueue',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.2 },
          },
          {
            id: 'q-w',
            from: { x: 430, y: 92 },
            to: { x: 585, y: 215 },
            visible: true,
            color: 'emerald',
            label: 'ดึงตามกำลัง',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.8 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'API RESPONSE', value: '20 ms', tone: 'hit', icon: 'clock' },
          { label: 'HTTP STATUS', value: '202', tone: 'flow', icon: 'zap' },
          { label: 'งานหลุด', value: '0 งาน', tone: 'hit', icon: 'shield' },
          { label: 'รูปแบบ', value: 'Load Level', tone: 'hit', icon: 'cpu' },
        ],
        noteCard: {
          id: 'queue-buffer-win',
          icon: 'bolt',
          title: 'คิวช่วยอะไรได้บ้าง',
          rows: [
            { label: 'API (ช่วงพีค)', value: 'รับ 800/s → ตอบ 20 ms', accent: 'teal' },
            { label: 'Worker (คงที่)', value: 'ระบายงาน 250/s เรื่อยๆ', accent: 'amber' },
          ],
          footnote: 'โหลดพุ่งชั่วคราวจะถูกเก็บไว้ในคิว ไม่ล่มหายไปเฉยๆ',
        },
      };
    }

    case 'ack_visibility': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Worker ต้องส่ง ACK หลังทำงานเสร็จเท่านั้น โดยมี Visibility Timeout กันงานหายเมื่อเครื่องดับ',
        nodes: [
          {
            id: 'queue',
            x: 165,
            y: 255,
            kind: 'queue',
            color: 'amber',
            label: 'Message Queue',
            sublabel: 'ซ่อนงาน 30 วิ',
            badge: 'Visibility TO',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'worker',
            x: 420,
            y: 255,
            kind: 'cpu',
            color: 'teal',
            label: 'Worker',
            sublabel: 'ทำเสร็จค่อย ACK',
            badge: 'autoAck: false',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'db',
            x: 635,
            y: 255,
            kind: 'database',
            color: 'emerald',
            label: 'Database',
            sublabel: 'COMMIT สำเร็จ',
            badge: 'ก่อนส่ง ACK',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'q-w',
            from: { x: 225, y: 255 },
            to: { x: 362, y: 255 },
            visible: true,
            color: 'teal',
            label: '1. รับ · 3. ACK',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'w-db',
            from: { x: 478, y: 255 },
            to: { x: 575, y: 255 },
            visible: true,
            color: 'emerald',
            label: '2. COMMIT DB',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'AUTO ACK', value: 'ปิด (false)', tone: 'hit', icon: 'shield' },
          { label: 'VISIBILITY', value: '30 วินาที', tone: 'flow', icon: 'clock' },
          { label: 'ถ้า Worker ตาย', value: 'คืนงานเข้าคิว', tone: 'hit', icon: 'zap' },
          { label: 'งานหาย', value: 'ไม่มี!', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'ack-order',
          icon: 'shield',
          title: 'ลำดับที่ปลอดภัย',
          rows: [
            { label: 'ACK ก่อนทำเสร็จ', value: 'Worker ดับ = งานหาย!', accent: 'rose' },
            { label: 'ทำเสร็จแล้วค่อย ACK', value: 'Worker ดับ = ส่งใหม่', accent: 'teal' },
          ],
          footnote: 'Visibility Timeout คือนาฬิกาจับเวลาคืนงานถ้าไร้เสียง ACK',
        },
      };
    }

    case 'at_least_once': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เมื่อ ACK หายกลางทาง คิวจะจ่ายงานเดิมซ้ำแบบ At-Least-Once Delivery',
        nodes: [
          {
            id: 'queue',
            x: 150,
            y: 255,
            kind: 'queue',
            color: 'rose',
            label: 'Message Queue',
            sublabel: 'ไม่เห็น ACK → ส่งซ้ำ',
            badge: 'At-Least-Once',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'w1',
            x: 410,
            y: 255,
            kind: 'cpu',
            color: 'amber',
            label: 'Worker #2',
            sublabel: 'รับ event_42 อีกรอบ!',
            badge: 'ทำซ้ำ ×2!',
            badgeTone: 'fault',
            visible: true,
          },
          {
            id: 'db',
            x: 635,
            y: 255,
            kind: 'database',
            color: 'rose',
            label: 'Database',
            sublabel: 'แจกคูปอง 2 ใบ!',
            badge: 'งานเบิ้ล!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'q-w',
            from: { x: 210, y: 255 },
            to: { x: 352, y: 255 },
            visible: true,
            color: 'rose',
            label: 'จ่าย event_42 ซ้ำ!',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
          {
            id: 'w-db',
            from: { x: 468, y: 255 },
            to: { x: 575, y: 255 },
            visible: true,
            color: 'rose',
            label: 'รันซ้ำอีกรอบ',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.3 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'การันตีคิว', value: '≥ 1 ครั้ง', tone: 'warn', icon: 'alert' },
          { label: 'ส่งซ้ำได้?', value: 'ได้เสมอ!', tone: 'fault', icon: 'zap' },
          { label: 'สาเหตุ', value: 'ACK หาย', tone: 'warn', icon: 'clock' },
          { label: 'EXACTLY-ONCE', value: 'อย่าเดาเอง', tone: 'fault', icon: 'shield' },
        ],
        noteCard: {
          id: 'at-least-once-why',
          icon: 'flag',
          title: 'ทำไมงานถึงส่งซ้ำได้',
          rows: [
            { label: 'Worker #1 ทำเสร็จ', value: 'แต่ ACK หลุดกลางทาง', accent: 'amber' },
            { label: 'ครบ Visibility Timeout', value: 'คิวส่งให้ Worker #2!', accent: 'rose' },
          ],
          footnote: 'ระบบคิวส่วนใหญ่เป็น At-Least-Once ต้องเผื่อรับงานซ้ำเสมอ',
        },
      };
    }

    case 'idempotent_consumer': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Consumer เช็ก UNIQUE(event_id) ใน Transaction เดียวกัน ทำให้รันซ้ำกี่รอบก็ได้ผลครั้งเดียว',
        nodes: [
          {
            id: 'queue',
            x: 145,
            y: 255,
            kind: 'queue',
            color: 'amber',
            label: 'Message Queue',
            sublabel: 'ส่ง event_42 ×2',
            visible: true,
          },
          {
            id: 'worker',
            x: 375,
            y: 255,
            kind: 'cpu',
            color: 'teal',
            label: 'Idempotent Worker',
            sublabel: 'เช็ก event_id ก่อน',
            badge: 'ข้ามงานซ้ำ',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'shield',
            x: 375,
            y: 68,
            kind: 'shield',
            color: 'emerald',
            label: 'processed_events',
            sublabel: 'UNIQUE(event_id)',
            badge: 'ทำครั้งเดียว!',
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
            sublabel: 'ผลลัพธ์ 1 ครั้งเป๊ะ',
            badge: 'ปลอดภัย',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'q-w',
            from: { x: 205, y: 255 },
            to: { x: 315, y: 255 },
            visible: true,
            color: 'amber',
            label: 'event_42 ซ้ำ',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.0 },
          },
          {
            id: 'w-s',
            from: { x: 375, y: 202 },
            to: { x: 375, y: 148 },
            visible: true,
            color: 'emerald',
            label: 'ON CONFLICT SKIP',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'w-db',
            from: { x: 435, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'Same Transaction',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'IDEMPOTENT', value: 'เปิดแล้ว', tone: 'hit', icon: 'shield' },
          { label: 'UNIQUE KEY', value: 'event_id', tone: 'hit', icon: 'db' },
          { label: 'ผลลัพธ์', value: '1 ครั้งเป๊ะ', tone: 'hit', icon: 'zap' },
          { label: 'EVENT ซ้ำ', value: 'ข้าม + ACK', tone: 'flow', icon: 'clock' },
        ],
        noteCard: {
          id: 'idempotent-sql',
          icon: 'shield',
          title: 'กันงานซ้ำใน Transaction เดียว',
          rows: [
            { label: 'event_42 มาครั้งแรก', value: 'INSERT ผ่าน → ทำงาน', accent: 'teal' },
            { label: 'event_42 มาซ้ำ', value: 'ชน UNIQUE → ข้าม & ACK', accent: 'teal' },
          ],
          footnote: 'รันบันทึก event_id และอัปเดตงานจริงใน DB Transaction เดียวกัน',
        },
        codeSnippet: {
          language: 'sql',
          caption: 'เช็ก event_id แบบ Atomic ใน Transaction เดียวกับการอัปเดตข้อมูล',
          code: `BEGIN;
INSERT INTO processed_events (event_id)
VALUES ($event_id)
ON CONFLICT (event_id) DO NOTHING
RETURNING event_id; -- ถ้าว่าง แปลว่าเคยทำแล้ว → COMMIT แล้ว ACK ข้ามได้เลย

UPDATE coupons SET issued = issued + 1 WHERE user_id = $user_id;
COMMIT;`,
        },
      };
    }

    case 'poison_pill': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ข้อความเสีย (Poison Pill) ทำให้ Worker แครชวนลูปจนงานดีทั้งหมดติดค้างในคิว',
        nodes: [
          {
            id: 'queue',
            x: 150,
            y: 255,
            kind: 'queue',
            color: 'rose',
            label: 'Main Queue',
            sublabel: 'BAD#7 + งานดี 10k',
            badge: 'คิวตัน!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'worker',
            x: 410,
            y: 255,
            kind: 'cpu',
            color: 'rose',
            label: 'Worker',
            sublabel: 'หยิบ BAD#7 → Crash!',
            badge: 'วนลูป 50 รอบ',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'good',
            x: 625,
            y: 255,
            kind: 'doc',
            color: 'slate',
            label: 'งานดี 10,000 ชิ้น',
            sublabel: 'ไม่ได้ทำเลย',
            badge: 'รอเก้อ',
            badgeTone: 'amber',
            dimmed: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'q-w',
            from: { x: 210, y: 255 },
            to: { x: 352, y: 255 },
            visible: true,
            color: 'rose',
            label: 'Retry ไม่รู้จบ!',
            labelTone: 'fault',
            fault: true,
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185', speed: 1.7 },
          },
          {
            id: 'w-good',
            from: { x: 468, y: 255 },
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
          { label: 'ข้อความเสีย', value: 'BAD#7', tone: 'fault', icon: 'alert' },
          { label: 'RETRY LIMIT', value: 'ไม่จำกัด!', tone: 'fault', icon: 'zap' },
          { label: 'WORKER CPU', value: '100% วนลูป', tone: 'fault', icon: 'cpu' },
          { label: 'งานดีค้าง', value: '10,000', tone: 'warn', icon: 'clock' },
        ],
        noteCard: {
          id: 'poison-pill-alert',
          icon: 'flag',
          title: 'อาการ Poison Pill',
          rows: [
            { label: 'เช่น JSON พัง / schema ผิด', value: 'รันกี่รอบก็พังเหมือนเดิม', accent: 'rose' },
            { label: 'ถ้าไม่มี Max Retries', value: 'ขวางงานดีทั้งคิว', accent: 'rose' },
          ],
          footnote: 'กินทั้ง CPU และทำให้งานดีที่รอข้างหลังช้าตามหมด',
        },
      };
    }

    case 'dlq_guard': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ตั้ง Max Retries 3 รอบแล้วแยกงานเสียเข้า Dead Letter Queue (DLQ) พร้อม Alert และ Replay',
        nodes: [
          {
            id: 'queue',
            x: 145,
            y: 255,
            kind: 'queue',
            color: 'teal',
            label: 'Main Queue',
            sublabel: 'งานดีไหลคล่อง!',
            badge: 'Max Retry: 3',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'worker',
            x: 375,
            y: 255,
            kind: 'cpu',
            color: 'teal',
            label: 'Worker',
            sublabel: 'ทำงานดีต่อทันที',
            badge: 'Healthy',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'dlq',
            x: 375,
            y: 68,
            kind: 'bucket',
            color: 'amber',
            label: 'Dead Letter Queue',
            sublabel: 'BAD#7 · รอคนตรวจ',
            badge: 'Alert + Replay',
            badgeTone: 'amber',
            highlight: true,
            visible: true,
          },
          {
            id: 'db',
            x: 625,
            y: 255,
            kind: 'database',
            color: 'emerald',
            label: 'งานดี 10,000 ชิ้น',
            sublabel: 'เสร็จครบ!',
            badge: 'ไม่โดนขวาง',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'q-w',
            from: { x: 205, y: 255 },
            to: { x: 315, y: 255 },
            visible: true,
            color: 'teal',
            label: 'งานดีไหลปกติ',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.1 },
          },
          {
            id: 'w-dlq',
            from: { x: 375, y: 202 },
            to: { x: 375, y: 148 },
            visible: true,
            color: 'amber',
            dashed: true,
            label: 'พังครบ 3 → ย้ายออก',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 0.9 },
          },
          {
            id: 'w-db',
            from: { x: 435, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'MAX RETRIES', value: '3 รอบ', tone: 'hit', icon: 'shield' },
          { label: 'BAD#7', value: 'แยกเข้า DLQ', tone: 'warn', icon: 'alert' },
          { label: 'งานดี', value: 'ไหลปกติ', tone: 'hit', icon: 'zap' },
          { label: 'กู้คืน', value: 'แก้แล้ว Replay', tone: 'flow', icon: 'db' },
        ],
        noteCard: {
          id: 'dlq-not-trash',
          icon: 'shield',
          title: 'DLQ ไม่ใช่ถังขยะ',
          rows: [
            { label: '1. แจ้งเตือน (Alert)', value: 'เมื่อ DLQ มีของ > 0', accent: 'amber' },
            { label: '2. ตรวจและแก้บั๊ก', value: 'ดู payload ที่พัง', accent: 'teal' },
            { label: '3. Replay กลับคิว', value: 'ไม่ให้งานลูกค้าหาย', accent: 'teal' },
          ],
          footnote: 'แยกตัวเสียออก คิวหลักก็กลับมาวิ่งฉิวทันที',
        },
      };
    }

    case 'backpressure': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เฝ้าดู Queue Age และ Queue Depth เพื่อขยาย Worker หรือจำกัดโหลด (Backpressure)',
        nodes: [
          {
            id: 'queue',
            x: 155,
            y: 255,
            kind: 'queue',
            color: 'amber',
            label: 'Message Queue',
            sublabel: 'ค้าง 12,000 งาน',
            badge: 'Age: 18 นาที!',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'w1',
            x: 410,
            y: 255,
            kind: 'cpu',
            color: 'teal',
            label: 'Worker Pool',
            sublabel: 'Autoscale 2 → 8',
            badge: 'เร่งระบาย',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'db',
            x: 630,
            y: 255,
            kind: 'database',
            color: 'emerald',
            label: 'Queue Monitor',
            sublabel: 'ดู Age > Depth',
            badge: 'Alert ตั้งไว้',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'q-w',
            from: { x: 215, y: 255 },
            to: { x: 352, y: 255 },
            visible: true,
            color: 'teal',
            label: 'ขยาย Worker',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.3 },
          },
          {
            id: 'w-db',
            from: { x: 468, y: 255 },
            to: { x: 570, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.1 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'QUEUE DEPTH', value: '12,000', tone: 'warn', icon: 'db' },
          { label: 'QUEUE AGE', value: '18 นาที', tone: 'fault', icon: 'clock' },
          { label: 'WORKERS', value: '2 → 8 ตัว', tone: 'hit', icon: 'cpu' },
          { label: 'สัญญาณ', value: 'Backpressure', tone: 'flow', icon: 'zap' },
        ],
        noteCard: {
          id: 'queue-age-metric',
          icon: 'clock',
          title: 'ดู Queue Age ดีกว่าแค่จำนวน',
          rows: [
            { label: 'ค้าง 5,000 แต่เสร็จไว', value: 'Age 10 วิ (ปกติ)', accent: 'teal' },
            { label: 'ค้าง 100 แต่อืดมาก', value: 'Age 18 นาที (วิกฤต!)', accent: 'rose' },
          ],
          footnote: 'ขยาย Worker เพิ่ม หรือลดโหลดต้นทางก่อนคิวเต็ม',
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุปสถาปัตยกรรม Message Queue และ Async Workers ที่ปลอดภัย',
        nodes: [
          {
            id: 'api',
            x: 145,
            y: 255,
            kind: 'server',
            color: 'teal',
            label: 'API (202)',
            sublabel: '20 ms',
            visible: true,
          },
          {
            id: 'queue',
            x: 375,
            y: 255,
            kind: 'queue',
            color: 'amber',
            label: 'Message Queue',
            sublabel: 'At-Least-Once',
            badge: 'DLQ + Age Alert',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'worker',
            x: 625,
            y: 255,
            kind: 'cpu',
            color: 'emerald',
            label: 'Worker',
            sublabel: 'Idempotent + ACK',
            badge: 'ปลอดภัย',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-q',
            from: { x: 205, y: 255 },
            to: { x: 315, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#fbbf24', speed: 1.0 },
          },
          {
            id: 'q-w',
            from: { x: 435, y: 255 },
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
          { label: 'API ตอบ', value: '202 (20ms)', tone: 'hit', icon: 'clock' },
          { label: 'DELIVERY', value: 'At-Least-Once', tone: 'flow', icon: 'zap' },
          { label: 'CONSUMER', value: 'Idempotent', tone: 'hit', icon: 'shield' },
          { label: 'POISON PILL', value: 'แยก DLQ', tone: 'hit', icon: 'alert' },
        ],
      };
    }
  }
}
