import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaNodeSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

function baseNodes(opts?: {
  clientColor?: DioramaNodeSpec['color'];
  clientSub?: string;
  clientBadge?: string;
  clientBadgeTone?: DioramaNodeSpec['badgeTone'];
  midKind?: DioramaNodeSpec['kind'];
  midColor?: DioramaNodeSpec['color'];
  midLabel?: string;
  midSub?: string;
  midBadge?: string;
  midBadgeTone?: DioramaNodeSpec['badgeTone'];
  midFault?: boolean;
  midHighlight?: boolean;
  midSlots?: string[];
  serverColor?: DioramaNodeSpec['color'];
  serverSub?: string;
  serverBadge?: string;
  serverBadgeTone?: DioramaNodeSpec['badgeTone'];
  serverFault?: boolean;
}): DioramaNodeSpec[] {
  return [
    {
      id: 'client',
      x: 130,
      y: 255,
      kind: 'laptop',
      color: opts?.clientColor ?? 'blue',
      label: 'Client',
      sublabel: opts?.clientSub ?? 'เครื่องส่ง',
      badge: opts?.clientBadge,
      badgeTone: opts?.clientBadgeTone,
      visible: true,
    },
    {
      id: 'pipe',
      x: 375,
      y: 255,
      kind: opts?.midKind ?? 'queue',
      color: opts?.midColor ?? 'blue',
      label: opts?.midLabel ?? 'ท่อส่งข้อมูล',
      sublabel: opts?.midSub,
      badge: opts?.midBadge,
      badgeTone: opts?.midBadgeTone,
      fault: opts?.midFault,
      highlight: opts?.midHighlight,
      metaSlots: opts?.midSlots,
      visible: true,
    },
    {
      id: 'server',
      x: 625,
      y: 255,
      kind: 'server',
      color: opts?.serverColor ?? 'blue',
      label: 'Server',
      sublabel: opts?.serverSub ?? 'เครื่องรับ',
      badge: opts?.serverBadge,
      badgeTone: opts?.serverBadgeTone,
      fault: opts?.serverFault,
      visible: true,
    },
  ];
}

export function renderTcpUdpStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'need_reliable':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'อินเทอร์เน็ตส่งข้อมูลเป็นแพ็กเก็ตย่อยซึ่งอาจหล่นหายหรือมาถึงสลับลำดับ',
          nodes: baseNodes({
            clientColor: 'amber',
            midColor: 'amber',
            midLabel: 'อินเทอร์เน็ต',
            midSub: 'แพ็กเก็ตอาจหายได้',
            midBadge: 'ไม่รับประกัน!',
            midBadgeTone: 'amber',
            midSlots: ['#1', '#3', 'หาย?', '#4'],
            serverSub: 'ประกอบคืน',
          }),
          links: [
            {
              id: 'c-p',
              from: { x: 185, y: 255 },
              to: { x: 312, y: 255 },
              visible: true,
              color: 'amber',
              packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.1 },
            },
            {
              id: 'p-s',
              from: { x: 438, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'amber',
              dashed: true,
              packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.1 },
            },
          ],
        },
        hud: [
          { label: 'ปัญหา', value: 'ข้อมูลหล่นได้', tone: 'warn', icon: 'alert' },
          { label: 'ลำดับ', value: 'สลับที่ได้', tone: 'warn', icon: 'zap' },
          { label: 'RTT', value: '30 ms', tone: 'flow', icon: 'clock' },
        ],
        noteCard: {
          id: 'tcp-problem',
          icon: 'flag',
          title: 'ความจริงของเครือข่าย',
          rows: [
            { label: 'ไฟล์ใหญ่', value: 'ถูกหั่นเป็นชิ้นย่อย' },
            { label: 'ระหว่างทาง', value: 'อาจหล่นหรือสลับที่', accent: 'amber' },
          ],
          footnote: 'เราจึงต้องเลือกระหว่าง "ชัวร์ 100%" กับ "สดและไว"',
        },
      };

    case 'tcp_handshake':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'TCP 3-Way Handshake ทักทาย 3 จังหวะ SYN, SYN-ACK, ACK ก่อนส่งข้อมูล',
          nodes: baseNodes({
            clientColor: 'teal',
            clientBadge: '1. SYN · 3. ACK',
            clientBadgeTone: 'teal',
            midColor: 'blue',
            midLabel: '3-Way Handshake',
            midSub: 'SYN → SYN-ACK → ACK',
            midBadge: 'ใช้ 1 RTT',
            midBadgeTone: 'teal',
            midHighlight: true,
            midSlots: ['SYN', 'S-ACK', 'ACK'],
            serverColor: 'teal',
            serverBadge: '2. SYN-ACK',
            serverBadgeTone: 'teal',
          }),
          links: [
            {
              id: 'c-p',
              from: { x: 185, y: 255 },
              to: { x: 312, y: 255 },
              visible: true,
              color: 'teal',
              label: 'SYN / ACK',
              labelTone: 'teal',
              packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#38bdf8', speed: 1.0 },
            },
            {
              id: 'p-s',
              from: { x: 438, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'teal',
              label: 'SYN-ACK',
              labelTone: 'teal',
              packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf', speed: 1.0 },
            },
          ],
        },
        hud: [
          { label: 'ทักทาย', value: '1 RTT', tone: 'flow', icon: 'clock' },
          { label: 'สถานะ', value: 'พร้อมคุย', tone: 'hit', icon: 'shield' },
          { label: 'โหมด', value: 'TCP', tone: 'flow', icon: 'zap' },
        ],
        noteCard: {
          id: 'tcp-3way',
          icon: 'shield',
          title: 'TCP 3-Way Handshake',
          rows: [
            { label: '1. SYN', value: 'ขอเปิดสาย พร้อมไหม', accent: 'teal' },
            { label: '2. SYN-ACK', value: 'พร้อมรับแล้ว ตอบกลับ', accent: 'teal' },
            { label: '3. ACK', value: 'รับทราบ เริ่มส่งได้', accent: 'teal' },
          ],
          footnote: 'ตกลงเลขลำดับเริ่มต้นให้ตรงกันก่อนส่งจริง',
        },
      };

    case 'tcp_seq_ack':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'TCP ติดหมายเลขให้ทุกแพ็กเก็ตและส่ง ACK ยืนยันการรับครบ 100%',
          nodes: baseNodes({
            clientColor: 'teal',
            clientSub: 'ติดเลขทุกชิ้น',
            midColor: 'emerald',
            midLabel: 'ท่อ TCP เรียงลำดับ',
            midSub: 'ส่งซ้ำถ้าไม่ได้ ACK',
            midBadge: 'ครบ 100%',
            midBadgeTone: 'teal',
            midHighlight: true,
            midSlots: ['#1', '#2', '#3', '#4'],
            serverColor: 'emerald',
            serverSub: 'ประกอบตรงลำดับ',
            serverBadge: 'ACK ยืนยัน',
            serverBadgeTone: 'teal',
          }),
          links: [
            {
              id: 'c-p',
              from: { x: 185, y: 255 },
              to: { x: 312, y: 255 },
              visible: true,
              color: 'emerald',
              label: '#1 #2 #3 #4',
              labelTone: 'teal',
              packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.0 },
            },
            {
              id: 'p-s',
              from: { x: 438, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'emerald',
              label: 'ACK ครบ',
              labelTone: 'teal',
              packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.0 },
            },
          ],
        },
        hud: [
          { label: 'การันตี', value: 'ครบ 100%', tone: 'hit', icon: 'shield' },
          { label: 'เวลาส่ง', value: '45 ms', tone: 'hit', icon: 'clock' },
          { label: 'ลำดับ', value: 'ตรงเป๊ะ', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'tcp-ack',
          icon: 'bolt',
          title: 'ทำไม TCP ถึงชัวร์',
          rows: [
            { label: 'Sequence No.', value: 'ติดเลข #1 #2 #3 #4', accent: 'teal' },
            { label: 'ACK ตอบกลับ', value: 'ยืนยันว่าถึงแล้ว', accent: 'teal' },
          ],
          footnote: 'ถ้าไม่ได้ ACK กลับมา ผู้ส่งจะส่งชิ้นนั้นซ้ำให้เอง',
        },
      };

    case 'tcp_loss':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'แพ็กเก็ต #2 หล่นหายกลางทางระหว่างส่งบนเน็ตมือถือ',
          nodes: [
            ...baseNodes({
              clientColor: 'amber',
              midColor: 'rose',
              midLabel: 'แพ็กเก็ต #2 หาย!',
              midSub: 'รอส่งซ้ำ',
              midBadge: 'Packet Loss',
              midBadgeTone: 'fault',
              midFault: true,
              midSlots: ['#1', 'หาย!', '#3', '#4'],
              serverColor: 'amber',
              serverSub: 'ขาด #2',
            }),
            {
              id: 'lost',
              x: 375,
              y: 68,
              kind: 'doc',
              color: 'rose',
              label: 'Packet #2',
              sublabel: 'หล่นหายบน 4G',
              badge: 'Retransmit!',
              badgeTone: 'fault',
              fault: true,
              visible: true,
            },
          ],
          links: [
            {
              id: 'c-p',
              from: { x: 185, y: 255 },
              to: { x: 312, y: 255 },
              visible: true,
              color: 'rose',
              fault: true,
              packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.3 },
            },
            {
              id: 'p-lost',
              from: { x: 375, y: 202 },
              to: { x: 375, y: 148 },
              visible: true,
              color: 'rose',
              dashed: true,
              fault: true,
              label: 'หล่นกลางทาง',
              labelTone: 'fault',
              packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.1 },
            },
            {
              id: 'p-s',
              from: { x: 438, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'amber',
              dashed: true,
              packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fb7185', speed: 0.9 },
            },
          ],
        },
        hud: [
          { label: 'เวลาจริง', value: '135 ms', tone: 'fault', icon: 'clock' },
          { label: 'หาย', value: 'Packet #2', tone: 'fault', icon: 'alert' },
          { label: 'สถานะ', value: 'รอส่งซ้ำ', tone: 'warn', icon: 'zap' },
        ],
        noteCard: {
          id: 'tcp-drop',
          icon: 'flag',
          title: 'เมื่อสัญญาณมือถือสะดุด',
          rows: [
            { label: 'Packet #1', value: 'ถึงแล้ว', accent: 'teal' },
            { label: 'Packet #2', value: 'หล่นหายกลางทาง', accent: 'rose' },
            { label: 'Packet #3, #4', value: 'มาถึงแล้ว', accent: 'amber' },
          ],
          footnote: 'เวลาพุ่งขึ้น 3 เท่าเพราะต้องรอส่ง #2 ซ้ำ',
        },
      };

    case 'hol_blocking':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'Head-of-Line Blocking กักแพ็กเก็ต #3 และ #4 ไว้รอ #2 ส่งซ้ำจนครบ',
          nodes: baseNodes({
            clientColor: 'amber',
            midColor: 'rose',
            midLabel: 'HOL Blocking!',
            midSub: '#3 #4 ถูกกักไว้',
            midBadge: 'ค้างทั้งคิว',
            midBadgeTone: 'fault',
            midFault: true,
            midSlots: ['รอ #2', 'กัก #3', 'กัก #4'],
            serverColor: 'rose',
            serverSub: 'ยังอ่านไม่ได้!',
            serverBadge: 'ค้าง 135 ms',
            serverBadgeTone: 'fault',
            serverFault: true,
          }),
          links: [
            {
              id: 'c-p',
              from: { x: 185, y: 255 },
              to: { x: 312, y: 255 },
              visible: true,
              color: 'rose',
              label: 'ขอส่ง #2 ใหม่',
              labelTone: 'fault',
              fault: true,
              packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#f59e0b', speed: 0.9 },
            },
            {
              id: 'p-s',
              from: { x: 438, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'slate',
              dashed: true,
              dimmed: true,
              label: 'ห้ามข้ามลำดับ!',
              labelTone: 'fault',
              packet: { mode: 'none' },
            },
          ],
        },
        hud: [
          { label: 'ค้างคิว', value: 'HOL Block', tone: 'fault', icon: 'alert' },
          { label: 'เวลาจริง', value: '135 ms', tone: 'fault', icon: 'clock' },
          { label: 'รอคิว', value: '#3, #4', tone: 'fault', icon: 'zap' },
        ],
        noteCard: {
          id: 'tcp-hol',
          icon: 'pulse',
          title: 'Head-of-Line Blocking',
          rows: [
            { label: 'กติกา TCP', value: 'ส่งตามลำดับเป๊ะ' },
            { label: 'ผลกระทบ', value: 'ชิ้นเดียวหาย ค้างยกแผง', accent: 'rose' },
          ],
          footnote: 'เหมือนรถชนคันหน้า เลนเดียวเลยติดทั้งซอย',
        },
      };

    case 'udp_intro':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'UDP ไม่ต้องทักทายก่อนส่ง (0-RTT) หัวซองเล็กและยิงตรงทันที',
          nodes: baseNodes({
            clientColor: 'amber',
            clientBadge: 'ยิงเลย 0-RTT',
            clientBadgeTone: 'amber',
            midColor: 'amber',
            midLabel: 'ท่อ UDP สดไว',
            midSub: 'หัวซองแค่ 8 ไบต์',
            midBadge: 'ไม่ทักทาย',
            midBadgeTone: 'amber',
            midHighlight: true,
            midSlots: ['→', '→', '→', '→'],
            serverColor: 'teal',
            serverSub: 'รับทันที',
          }),
          links: [
            {
              id: 'c-p',
              from: { x: 185, y: 255 },
              to: { x: 312, y: 255 },
              visible: true,
              color: 'amber',
              label: 'ยิงตรง 0-RTT',
              labelTone: 'amber',
              packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.7 },
            },
            {
              id: 'p-s',
              from: { x: 438, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'amber',
              packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.7 },
            },
          ],
        },
        hud: [
          { label: 'ทักทาย', value: '0 RTT', tone: 'hit', icon: 'zap' },
          { label: 'เวลาส่ง', value: '15 ms', tone: 'hit', icon: 'clock' },
          { label: 'หัวซอง', value: '8 ไบต์', tone: 'flow', icon: 'db' },
        ],
        noteCard: {
          id: 'udp-fast',
          icon: 'bolt',
          title: 'TCP vs UDP (หัวซอง)',
          rows: [
            { label: 'TCP', value: '1 RTT · 20+ ไบต์', accent: 'amber' },
            { label: 'UDP', value: '0 RTT · 8 ไบต์', accent: 'teal' },
          ],
          footnote: 'UDP ไม่รอทักทาย ไม่ส่ง ACK และไม่ส่งซ้ำ',
        },
      };

    case 'udp_skip':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'วิดีโอคอลและเกมออนไลน์ใช้ UDP ยอมข้ามเฟรมเก่าที่หายเพื่อไม่ให้ภาพค้าง',
          nodes: baseNodes({
            clientColor: 'teal',
            clientSub: 'กล้อง / เกมสด',
            midColor: 'teal',
            midLabel: 'ปล่อยข้ามเฟรมหาย',
            midSub: 'เล่นเฟรมล่าสุดเลย',
            midBadge: 'สด Real-time',
            midBadgeTone: 'teal',
            midSlots: ['#1', 'ข้าม', '#3', '#4'],
            serverColor: 'teal',
            serverSub: 'เสียงไม่ค้าง',
            serverBadge: '15 ms',
            serverBadgeTone: 'teal',
          }),
          links: [
            {
              id: 'c-p',
              from: { x: 185, y: 255 },
              to: { x: 312, y: 255 },
              visible: true,
              color: 'teal',
              packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.5 },
            },
            {
              id: 'p-s',
              from: { x: 438, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'teal',
              label: 'ข้าม #2 → ส่ง #3',
              labelTone: 'teal',
              packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.5 },
            },
          ],
        },
        hud: [
          { label: 'เวลาจริง', value: '15 ms', tone: 'hit', icon: 'clock' },
          { label: 'ค้างคิว', value: 'ไม่ค้าง', tone: 'hit', icon: 'zap' },
          { label: 'ความครบ', value: 'ข้ามได้', tone: 'warn', icon: 'alert' },
        ],
        noteCard: {
          id: 'udp-skip-note',
          icon: 'pulse',
          title: 'ทำไมยอมให้หายได้?',
          rows: [
            { label: 'เสียงเมื่อ 1 วิที่แล้ว', value: 'รอไปก็ไร้ประโยชน์' },
            { label: 'เฟรมปัจจุบัน', value: 'สำคัญกว่าเสมอ', accent: 'teal' },
          ],
          footnote: 'จึงไม่มีอาการภาพค้างแล้วเร่งสปีดตาม',
        },
      };

    case 'choose_proto':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'เลือกใช้ TCP กับงานที่ห้ามหาย และ UDP กับงานที่ห้ามดีเลย์',
          nodes: [
            {
              id: 'tcp-box',
              x: 210,
              y: 235,
              kind: 'shield',
              color: 'blue',
              label: 'เลือก TCP',
              sublabel: 'ห้ามหายแม้แต่ไบต์เดียว',
              badge: 'เว็บ · API · โอนเงิน',
              badgeTone: 'teal',
              highlight: true,
              visible: true,
            },
            {
              id: 'udp-box',
              x: 525,
              y: 235,
              kind: 'cpu',
              color: 'amber',
              label: 'เลือก UDP',
              sublabel: 'ห้ามดีเลย์ เน้นสด',
              badge: 'วิดีโอคอล · เกม · DNS',
              badgeTone: 'amber',
              highlight: true,
              visible: true,
            },
          ],
          links: [],
        },
        hud: [
          { label: 'ห้ามหาย', value: 'TCP', tone: 'flow', icon: 'shield' },
          { label: 'ห้ามดีเลย์', value: 'UDP', tone: 'warn', icon: 'zap' },
          { label: 'กฎจำง่าย', value: 'ตามงาน', tone: 'hit', icon: 'cpu' },
        ],
        noteCard: {
          id: 'proto-matrix',
          icon: 'flag',
          title: 'เช็กลิสต์เลือกโปรโตคอล',
          rows: [
            { label: 'แชต / อีเมล / เงิน', value: 'TCP', accent: 'teal' },
            { label: 'WebRTC / เกมสด / DNS', value: 'UDP', accent: 'amber' },
          ],
          footnote: 'ไม่มีตัวไหนดีกว่าเสมอ ขึ้นอยู่กับธรรมชาติของงาน',
        },
      };

    case 'quic_http3':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'QUIC (HTTP/3) สร้างความชัวร์ทับบน UDP แยกหลาย Stream อิสระไม่ติดคิวข้ามสาย',
          nodes: [
            ...baseNodes({
              clientColor: 'emerald',
              midColor: 'emerald',
              midLabel: 'QUIC (HTTP/3)',
              midSub: 'แยก Stream บน UDP',
              midBadge: 'ไร้ HOL ข้ามสาย',
              midBadgeTone: 'teal',
              midHighlight: true,
              midSlots: ['A', 'B', 'C'],
              serverColor: 'emerald',
              serverSub: 'ครบ 100% + ไว',
              serverBadge: 'TLS 1.3 ในตัว',
              serverBadgeTone: 'teal',
            }),
            {
              id: 'conn-id',
              x: 375,
              y: 68,
              kind: 'key',
              color: 'violet',
              label: 'Connection ID',
              sublabel: 'Wi-Fi ↔ 5G ไม่หลุด',
              badge: 'HTTP/3',
              badgeTone: 'violet',
              visible: true,
            },
          ],
          links: [
            {
              id: 'c-p',
              from: { x: 185, y: 255 },
              to: { x: 312, y: 255 },
              visible: true,
              color: 'emerald',
              packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.2 },
            },
            {
              id: 'p-id',
              from: { x: 375, y: 202 },
              to: { x: 375, y: 148 },
              visible: true,
              color: 'violet',
              dashed: true,
              label: 'จำสายเดิม',
              labelTone: 'violet',
              packet: { mode: 'none' },
            },
            {
              id: 'p-s',
              from: { x: 438, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'emerald',
              label: 'สาย A หาย B วิ่งต่อ',
              labelTone: 'teal',
              packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.2 },
            },
          ],
        },
        hud: [
          { label: 'การันตี', value: 'ครบ 100%', tone: 'hit', icon: 'shield' },
          { label: 'ค้างข้ามสาย', value: 'ไม่มี', tone: 'hit', icon: 'zap' },
          { label: 'ฐาน', value: 'UDP', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'quic-summary',
          icon: 'shield',
          title: 'QUIC = ข้อดีทั้ง 2 โลก',
          rows: [
            { label: 'Stream A หาย', value: 'ซ่อมเฉพาะ A', accent: 'amber' },
            { label: 'Stream B, C', value: 'วิ่งต่อไม่หยุด', accent: 'teal' },
          ],
          footnote: 'เปลี่ยน Wi-Fi เป็น 5G สายไม่ขาดเพราะมี Connection ID',
        },
      };

    default:
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'สรุป TCP vs UDP และ QUIC (HTTP/3)',
          nodes: baseNodes({
            clientColor: 'teal',
            midColor: 'emerald',
            midLabel: 'TCP · UDP · QUIC',
            midSub: 'เลือกให้ตรงงาน',
            midBadge: 'ครบทุกมิติ',
            midBadgeTone: 'teal',
            midHighlight: true,
            midSlots: ['TCP', 'UDP', 'QUIC'],
            serverColor: 'teal',
          }),
          links: [
            {
              id: 'c-p',
              from: { x: 185, y: 255 },
              to: { x: 312, y: 255 },
              visible: true,
              color: 'teal',
              packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
            },
            {
              id: 'p-s',
              from: { x: 438, y: 255 },
              to: { x: 565, y: 255 },
              visible: true,
              color: 'emerald',
              packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 1.0 },
            },
          ],
        },
        hud: [
          { label: 'TCP', value: 'ชัวร์ 100%', tone: 'flow', icon: 'shield' },
          { label: 'UDP', value: '0-RTT สดไว', tone: 'warn', icon: 'zap' },
          { label: 'QUIC', value: 'HTTP/3', tone: 'hit', icon: 'cpu' },
        ],
      };
  }
}
