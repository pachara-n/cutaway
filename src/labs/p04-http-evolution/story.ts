import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function httpNodes(opts?: {
  bColor?: DioramaNodeSpec['color'];
  bSub?: string;
  bBadge?: string;
  bBadgeTone?: DioramaNodeSpec['badgeTone'];
  pKind?: DioramaNodeSpec['kind'];
  pColor?: DioramaNodeSpec['color'];
  pLabel?: string;
  pSub?: string;
  pBadge?: string;
  pBadgeTone?: DioramaNodeSpec['badgeTone'];
  pFault?: boolean;
  pHighlight?: boolean;
  pSlots?: string[];
  sColor?: DioramaNodeSpec['color'];
  sSub?: string;
  sBadge?: string;
  sBadgeTone?: DioramaNodeSpec['badgeTone'];
}): DioramaNodeSpec[] {
  return [
    {
      id: 'browser',
      x: 130,
      y: 255,
      kind: 'laptop',
      color: opts?.bColor ?? 'blue',
      label: 'Browser',
      sublabel: opts?.bSub ?? 'ขอ 3 ไฟล์',
      badge: opts?.bBadge,
      badgeTone: opts?.bBadgeTone,
      visible: true,
    },
    {
      id: 'pipe',
      x: 375,
      y: 255,
      kind: opts?.pKind ?? 'queue',
      color: opts?.pColor ?? 'blue',
      label: opts?.pLabel ?? 'ท่อ HTTP',
      sublabel: opts?.pSub,
      badge: opts?.pBadge,
      badgeTone: opts?.pBadgeTone,
      fault: opts?.pFault,
      highlight: opts?.pHighlight,
      metaSlots: opts?.pSlots,
      visible: true,
    },
    {
      id: 'server',
      x: 625,
      y: 255,
      kind: 'server',
      color: opts?.sColor ?? 'blue',
      label: 'Server',
      sublabel: opts?.sSub ?? 'HTML/CSS/JS',
      badge: opts?.sBadge,
      badgeTone: opts?.sBadgeTone,
      visible: true,
    },
  ];
}

export function renderHttpEvolutionStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'http1_queue':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'HTTP/1.1 ส่งได้ทีละคำขอต่อท่อ ทำให้คำขอ [2] และ [3] ต้องต่อแถวรอ',
          nodes: httpNodes({
            bColor: 'amber',
            pColor: 'rose',
            pLabel: 'HTTP/1.1 (ท่อเดียว)',
            pSub: 'App-level HoL',
            pBadge: 'คิวตัน!',
            pBadgeTone: 'fault',
            pFault: true,
            pSlots: ['[1]ช้า', 'รอ[2]', 'รอ[3]'],
            sColor: 'amber',
          }),
          links: [
            {
              id: 'b-p',
              from: { x: 185, y: 255 },
              to: { x: 312, y: 255 },
              visible: true,
              color: 'rose',
              label: 'ทีละคำขอ!',
              labelTone: 'fault',
              fault: true,
              packet: { mode: 'forward', outboundColor: '#fb7185', speed: 0.9 },
            },
            {
              id: 'p-s',
              from: { x: 438, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'amber',
              dashed: true,
              packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fb7185', speed: 0.7 },
            },
          ],
        },
        hud: [
          { label: 'เวอร์ชัน', value: 'HTTP/1.1', tone: 'warn', icon: 'zap' },
          { label: 'เวลาโหลด', value: '620 ms', tone: 'fault', icon: 'clock' },
          { label: 'HoL Block', value: 'ชั้นแอป', tone: 'fault', icon: 'alert' },
        ],
        noteCard: {
          id: 'h1-hol',
          icon: 'flag',
          title: 'HTTP/1.1 Application HoL',
          rows: [
            { label: 'คำขอ [1]', value: 'ตอบช้าอยู่', accent: 'rose' },
            { label: 'คำขอ [2], [3]', value: 'ต้องยืนรอจนจบ', accent: 'amber' },
          ],
          footnote: '1 ท่อ TCP ส่งคำขอใหม่ไม่ได้จนกว่าคำขอเก่าจะจบ',
        },
      };

    case 'http1_6conn':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'เบราว์เซอร์แก้ขัดยุค HTTP/1.1 ด้วยการเปิด 6 ท่อ TCP และส่ง Text Header ซ้ำทุกรอบ',
          nodes: [
            ...httpNodes({
              bColor: 'amber',
              bBadge: 'เปิด 6 ท่อ!',
              bBadgeTone: 'amber',
              pColor: 'amber',
              pLabel: '6× TCP + TLS',
              pSub: 'เปลือง Handshake',
              pBadge: '6 รอบทักทาย',
              pBadgeTone: 'amber',
              pSlots: ['T1', 'T2', 'T3..T6'],
              sColor: 'amber',
            }),
            {
              id: 'hdr',
              x: 375,
              y: 68,
              kind: 'doc',
              color: 'rose',
              label: 'Text Headers ซ้ำ',
              sublabel: 'Cookie / User-Agent',
              badge: 'เปลืองเน็ต!',
              badgeTone: 'fault',
              visible: true,
            },
          ],
          links: [
            {
              id: 'b-p',
              from: { x: 185, y: 255 },
              to: { x: 312, y: 255 },
              visible: true,
              color: 'amber',
              packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fbbf24', speed: 1.0 },
            },
            {
              id: 'p-h',
              from: { x: 375, y: 202 },
              to: { x: 375, y: 148 },
              visible: true,
              color: 'rose',
              dashed: true,
              label: 'ส่งซ้ำทุกไฟล์',
              labelTone: 'fault',
              packet: { mode: 'none' },
            },
            {
              id: 'p-s',
              from: { x: 438, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'amber',
              packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fbbf24', speed: 1.0 },
            },
          ],
        },
        hud: [
          { label: 'ท่อ TCP', value: '6 ท่อ/โดเมน', tone: 'warn', icon: 'cpu' },
          { label: 'Headers', value: 'ข้อความซ้ำ', tone: 'fault', icon: 'alert' },
          { label: 'Handshake', value: 'เปลือง 6x', tone: 'warn', icon: 'clock' },
        ],
        noteCard: {
          id: 'h1-hack',
          icon: 'pulse',
          title: 'วิธีแก้ขัดยุคเก่า',
          rows: [
            { label: 'เปิด 6 ท่อ TCP', value: 'กิน RAM/Handshake', accent: 'amber' },
            { label: 'ส่ง Header ซ้ำ', value: 'เปลือง bandwidth', accent: 'rose' },
          ],
          footnote: 'จึงเกิดเทคนิค Domain Sharding & Bundle ยักษ์',
        },
      };

    case 'http2_mux':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'HTTP/2 หั่นคำขอเป็น Binary Frames ส่งสลับกันใน 1 ท่อ TCP เดียว (Multiplexing)',
          nodes: httpNodes({
            bColor: 'teal',
            bBadge: 'แค่ 1 ท่อ TCP',
            bBadgeTone: 'teal',
            pColor: 'blue',
            pLabel: 'HTTP/2 Multiplex',
            pSub: 'Binary Frames สลับกัน',
            pBadge: 'จบ App HoL!',
            pBadgeTone: 'teal',
            pHighlight: true,
            pSlots: ['S1', 'S2', 'S3', 'S1'],
            sColor: 'teal',
          }),
          links: [
            {
              id: 'b-p',
              from: { x: 185, y: 255 },
              to: { x: 312, y: 255 },
              visible: true,
              color: 'teal',
              label: 'S1 · S2 · S3 สลับกัน',
              labelTone: 'teal',
              packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 1.3 },
            },
            {
              id: 'p-s',
              from: { x: 438, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'blue',
              packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#38bdf8', speed: 1.3 },
            },
          ],
        },
        hud: [
          { label: 'เวอร์ชัน', value: 'HTTP/2', tone: 'hit', icon: 'zap' },
          { label: 'ท่อ TCP', value: '1 ท่อเดียว', tone: 'hit', icon: 'shield' },
          { label: 'เวลาโหลด', value: '180 ms', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'h2-mux',
          icon: 'bolt',
          title: 'HTTP/2 Multiplexing',
          rows: [
            { label: 'หั่นเป็น Binary Frames', value: 'ติดเลข Stream', accent: 'teal' },
            { label: 'บนเน็ตนิ่ง (0% Loss)', value: 'เร็วขึ้นกว่า 3x!', accent: 'teal' },
          ],
          footnote: 'ไฟล์เล็กไม่ต้องรอไฟล์ใหญ่ตอบเสร็จก่อนแล้ว',
        },
      };

    case 'http2_hpack':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'HPACK บีบอัด HTTP Header ที่ส่งซ้ำกันในทุกคำขอ',
          nodes: [
            ...httpNodes({
              bColor: 'teal',
              pColor: 'teal',
              pLabel: 'HPACK Compressor',
              pSub: 'จำ Header เดิมเป็นดัชนี',
              pBadge: 'ลดขนาด 85%',
              pBadgeTone: 'teal',
              pHighlight: true,
              pSlots: ['idx:1', 'idx:2'],
              sColor: 'teal',
            }),
            {
              id: 'tbl',
              x: 375,
              y: 68,
              kind: 'bucket',
              color: 'emerald',
              label: 'ตาราง Header',
              sublabel: 'Cookie / UA จำไว้แล้ว',
              badge: 'HPACK',
              badgeTone: 'teal',
              visible: true,
            },
          ],
          links: [
            {
              id: 'b-p',
              from: { x: 185, y: 255 },
              to: { x: 312, y: 255 },
              visible: true,
              color: 'teal',
              packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.1 },
            },
            {
              id: 'p-tbl',
              from: { x: 375, y: 202 },
              to: { x: 375, y: 148 },
              visible: true,
              color: 'emerald',
              dashed: true,
              label: 'อ้างอิงเลขดัชนี',
              labelTone: 'teal',
              packet: { mode: 'none' },
            },
            {
              id: 'p-s',
              from: { x: 438, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'teal',
              packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.1 },
            },
          ],
        },
        hud: [
          { label: 'Header', value: 'บีบอัดแล้ว', tone: 'hit', icon: 'db' },
          { label: 'ลดขนาด', value: '~85%', tone: 'hit', icon: 'zap' },
          { label: 'ท่อ TCP', value: '1 ท่อ', tone: 'flow', icon: 'shield' },
        ],
        noteCard: {
          id: 'h2-hpack',
          icon: 'bolt',
          title: 'HPACK ทำงานยังไง?',
          rows: [
            { label: 'รอบแรก', value: 'ส่ง Header เต็ม + จำเลข' },
            { label: 'รอบถัดไป', value: 'ส่งแค่เลขดัชนีสั้นๆ', accent: 'teal' },
          ],
          footnote: 'ประหยัดเน็ตมหาศาลบนเว็บที่มีหลายสิบไฟล์',
        },
      };

    case 'http2_loss':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'จุดตาย HTTP/2: เมื่อแพ็กเก็ตของ Stream 1 หาย TCP กัก Stream 2 และ 3 ทั้งหมดให้ค้าง',
          nodes: httpNodes({
            bColor: 'rose',
            bBadge: '2% Packet Loss!',
            bBadgeTone: 'fault',
            pColor: 'rose',
            pLabel: 'TCP-level HoL!',
            pSub: 'S1 หาย → กัก S2 & S3',
            pBadge: 'ค้างยกแผง!',
            pBadgeTone: 'fault',
            pFault: true,
            pSlots: ['S1!', 'กักS2', 'กักS3'],
            sColor: 'rose',
            sSub: 'อ่านไม่ได้เลย',
          }),
          links: [
            {
              id: 'b-p',
              from: { x: 185, y: 255 },
              to: { x: 312, y: 255 },
              visible: true,
              color: 'rose',
              label: 'S1 หล่นบน 4G!',
              labelTone: 'fault',
              fault: true,
              packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#f59e0b', speed: 1.0 },
            },
            {
              id: 'p-s',
              from: { x: 438, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'slate',
              dashed: true,
              label: 'ทุก Stream รอ S1!',
              labelTone: 'fault',
              packet: { mode: 'none' },
            },
          ],
        },
        hud: [
          { label: 'Packet Loss', value: '2% (4G)', tone: 'fault', icon: 'alert' },
          { label: 'เวลาโหลด', value: '540 ms!', tone: 'fault', icon: 'clock' },
          { label: 'HoL Block', value: 'ระดับ TCP', tone: 'fault', icon: 'zap' },
        ],
        noteCard: {
          id: 'h2-tcp-hol',
          icon: 'flag',
          title: 'จุดตายของ HTTP/2',
          rows: [
            { label: 'TCP เห็นแค่', value: 'ท่อไบต์เส้นเดียว', accent: 'amber' },
            { label: 'S1 หาย 1 ชิ้น', value: 'S2 & S3 ค้างหมด!', accent: 'rose' },
          ],
          footnote: 'บนเน็ตมือถือแกว่งๆ HTTP/2 อาจช้าลงอย่างหนัก',
        },
      };

    case 'http3_quic':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'HTTP/3 ใช้ QUIC บน UDP แยกความน่าเชื่อถือเป็นราย Stream อิสระ',
          nodes: httpNodes({
            bColor: 'emerald',
            bBadge: '2% Loss ยังลื่น!',
            bBadgeTone: 'teal',
            pColor: 'emerald',
            pLabel: 'HTTP/3 (QUIC/UDP)',
            pSub: 'ซ่อมแยกราย Stream',
            pBadge: 'ไร้ TCP HoL!',
            pBadgeTone: 'teal',
            pHighlight: true,
            pSlots: ['S1!', 'S2✓', 'S3✓'],
            sColor: 'emerald',
            sSub: 'ได้ S2, S3 ทันที',
          }),
          links: [
            {
              id: 'b-p',
              from: { x: 185, y: 255 },
              to: { x: 312, y: 255 },
              visible: true,
              color: 'emerald',
              label: 'S1 ซ่อมแยกสาย',
              labelTone: 'teal',
              packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.3 },
            },
            {
              id: 'p-s',
              from: { x: 438, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'emerald',
              label: 'S2, S3 วิ่งฉลุย!',
              labelTone: 'teal',
              packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.3 },
            },
          ],
        },
        hud: [
          { label: 'เวอร์ชัน', value: 'HTTP/3', tone: 'hit', icon: 'zap' },
          { label: 'เวลาโหลด', value: '195 ms', tone: 'hit', icon: 'clock' },
          { label: 'การันตี', value: 'ครบ 100%', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'h3-quic',
          icon: 'shield',
          title: 'QUIC ไม่ได้ทิ้งข้อมูล!',
          rows: [
            { label: 'ฐาน', value: 'UDP (แยกอิสระ)', accent: 'teal' },
            { label: 'S1 หาย', value: 'S2, S3 ไม่โดนกัก', accent: 'teal' },
          ],
          footnote: 'QUIC เขียนระบบส่งซ้ำเองแยกกันทีละ Stream',
        },
      };

    case 'quic_migrate':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'HTTP/3 ฝัง TLS 1.3 ลดรอบทักทาย และใช้ Connection ID กันสายหลุดตอนสลับ Wi-Fi/5G',
          nodes: [
            ...httpNodes({
              bColor: 'violet',
              bSub: 'Wi-Fi → 5G',
              bBadge: 'IP เปลี่ยนได้!',
              bBadgeTone: 'violet',
              pColor: 'emerald',
              pLabel: 'QUIC + TLS 1.3',
              pSub: 'เปิดสาย 1-RTT / 0-RTT',
              pBadge: 'สายไม่หลุด',
              pBadgeTone: 'teal',
              pHighlight: true,
              pSlots: ['CID', 'TLS1.3'],
              sColor: 'emerald',
            }),
            {
              id: 'cid',
              x: 375,
              y: 68,
              kind: 'key',
              color: 'violet',
              label: 'Connection ID',
              sublabel: 'จำสายด้วย ID ไม่ใช่ IP',
              badge: 'Migrate',
              badgeTone: 'violet',
              visible: true,
            },
          ],
          links: [
            {
              id: 'b-p',
              from: { x: 185, y: 255 },
              to: { x: 312, y: 255 },
              visible: true,
              color: 'violet',
              packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 1.1 },
            },
            {
              id: 'p-cid',
              from: { x: 375, y: 202 },
              to: { x: 375, y: 148 },
              visible: true,
              color: 'violet',
              dashed: true,
              packet: { mode: 'none' },
            },
            {
              id: 'p-s',
              from: { x: 438, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'emerald',
              packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.1 },
            },
          ],
        },
        hud: [
          { label: 'Handshake', value: '1-RTT / 0-RTT', tone: 'hit', icon: 'clock' },
          { label: 'Wi-Fi↔5G', value: 'ไม่หลุด', tone: 'hit', icon: 'shield' },
          { label: 'เข้ารหัส', value: 'TLS 1.3', tone: 'flow', icon: 'zap' },
        ],
        noteCard: {
          id: 'h3-migrate',
          icon: 'clock',
          title: 'Connection Migration',
          rows: [
            { label: 'TCP เดิม', value: 'ผูกกับ IP (หลุด!)', accent: 'rose' },
            { label: 'QUIC (HTTP/3)', value: 'ผูกกับ Connection ID', accent: 'teal' },
          ],
          footnote: 'เดินออกจากบ้านสลับ Wi-Fi ไป 5G แทบไม่สะดุด',
        },
      };

    case 'no_sharding':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'เลิกใช้ Domain Sharding ยุค HTTP/1.1 บนเว็บที่ใช้ HTTP/2 หรือ HTTP/3',
          nodes: [
            {
              id: 'old',
              x: 220,
              y: 235,
              kind: 'doc',
              color: 'rose',
              label: 'static1 / static2',
              sublabel: 'Domain Sharding',
              badge: 'ช้าลงบน H2/H3!',
              badgeTone: 'fault',
              fault: true,
              visible: true,
            },
            {
              id: 'new',
              x: 525,
              y: 235,
              kind: 'shield',
              color: 'emerald',
              label: 'โดเมนเดียวจบ',
              sublabel: 'เปิด 1 ท่อ + Multiplex',
              badge: 'แนะนำ!',
              badgeTone: 'teal',
              highlight: true,
              visible: true,
            },
          ],
          links: [],
        },
        hud: [
          { label: 'Sharding', value: 'เลิกทำ', tone: 'fault', icon: 'alert' },
          { label: 'H2 / H3', value: '1 โดเมนคุ้มสุด', tone: 'hit', icon: 'zap' },
          { label: 'Handshake', value: 'ลดได้เยอะ', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'h3-shard',
          icon: 'flag',
          title: 'ข้อผิดพลาดยุค AI',
          rows: [
            { label: 'แยก static1, static2', value: 'เสีย DNS+TLS ซ้ำ', accent: 'rose' },
            { label: 'ใช้โดเมนเดียว', value: 'Multiplex คุ้มกว่า', accent: 'teal' },
          ],
          footnote: 'บทความเก่าๆ ยังสอนเทคนิค HTTP/1.1 อยู่เยอะ',
        },
      };

    case 'http_methods':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'กฎ Safe และ Idempotent Methods ใช้เหมือนกันทุกเวอร์ชันของ HTTP',
          nodes: [
            {
              id: 'get',
              x: 165,
              y: 235,
              kind: 'doc',
              color: 'teal',
              label: 'GET',
              sublabel: 'Safe · Cache ได้',
              badge: 'ห้ามแก้ข้อมูล!',
              badgeTone: 'teal',
              visible: true,
            },
            {
              id: 'put',
              x: 380,
              y: 235,
              kind: 'shield',
              color: 'blue',
              label: 'PUT / DELETE',
              sublabel: 'Idempotent',
              badge: 'ซ้ำได้ผลเท่าเดิม',
              badgeTone: 'teal',
              visible: true,
            },
            {
              id: 'post',
              x: 595,
              y: 235,
              kind: 'server',
              color: 'amber',
              label: 'POST',
              sublabel: 'Non-Idempotent',
              badge: 'ต้องมี Key!',
              badgeTone: 'amber',
              visible: true,
            },
          ],
          links: [],
        },
        hud: [
          { label: 'GET', value: 'Safe', tone: 'hit', icon: 'shield' },
          { label: 'PUT/DEL', value: 'Idempotent', tone: 'flow', icon: 'db' },
          { label: 'POST', value: 'ห้าม Retry มั่ว', tone: 'warn', icon: 'alert' },
        ],
        codeSnippet: {
          language: 'http',
          caption: 'ห้ามใช้ GET ลบหรือแก้ข้อมูล และใส่ Idempotency-Key ให้ POST ที่ตัดเงิน/สร้างออเดอร์',
          code: `# ❌ อันตราย! Bot/Prefetch อาจเผลอไปกดลบออเดอร์
# GET /orders/42/delete

# ✅ ปลอดภัยและตรงมาตรฐาน HTTP ทุกเวอร์ชัน
DELETE /orders/42
POST /payments
Idempotency-Key: 9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d`,
        },
      };

    default:
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'สรุปวิวัฒนาการ HTTP/1.1, HTTP/2 และ HTTP/3',
          nodes: [
            {
              id: 'h1',
              x: 165,
              y: 235,
              kind: 'queue',
              color: 'rose',
              label: 'HTTP/1.1',
              sublabel: 'ต่อแถว 6 ท่อ',
              badge: 'App HoL',
              badgeTone: 'fault',
              visible: true,
            },
            {
              id: 'h2',
              x: 380,
              y: 235,
              kind: 'queue',
              color: 'blue',
              label: 'HTTP/2',
              sublabel: '1 ท่อ Multiplex',
              badge: 'TCP HoL',
              badgeTone: 'amber',
              visible: true,
            },
            {
              id: 'h3',
              x: 595,
              y: 235,
              kind: 'queue',
              color: 'emerald',
              label: 'HTTP/3',
              sublabel: 'QUIC บน UDP',
              badge: 'ไร้ HoL!',
              badgeTone: 'teal',
              highlight: true,
              visible: true,
            },
          ],
          links: [
            { id: '1-2', from: { x: 228, y: 235 }, to: { x: 317, y: 235 }, visible: true, color: 'blue', arrow: true, packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 0.9 } },
            { id: '2-3', from: { x: 443, y: 235 }, to: { x: 532, y: 235 }, visible: true, color: 'emerald', arrow: true, packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.1 } },
          ],
        },
        hud: [
          { label: 'HTTP/1.1', value: 'App HoL', tone: 'fault', icon: 'alert' },
          { label: 'HTTP/2', value: 'TCP HoL', tone: 'warn', icon: 'clock' },
          { label: 'HTTP/3', value: 'QUIC/UDP', tone: 'hit', icon: 'zap' },
        ],
      };
  }
}
