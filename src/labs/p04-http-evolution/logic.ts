import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';

export type HttpEvolutionMode =
  | 'http1_hol'
  | 'http2_mux'
  | 'http2_tcp_hol'
  | 'http3_quic';

export interface HttpEvolutionParams {
  mode: HttpEvolutionMode;
  sliderValue: number;
  toggleOn: boolean;
  stepIdx: number;
}

export function simulateHttpEvolution({ mode, toggleOn }: HttpEvolutionParams): StudioSimOutput {
  const hasLoss = toggleOn || mode === 'http2_tcp_hol';
  const isFault = mode === 'http1_hol' || mode === 'http2_tcp_hol' || (mode === 'http2_mux' && hasLoss);

  const pipeSlots =
    mode === 'http1_hol'
      ? ['[1]รอจบ', '[2]รอคิว', '[3]รอต่อ']
      : mode === 'http2_mux' && !hasLoss
        ? ['S1+S2+S3', '1 ท่อ', 'HPACK']
        : mode === 'http2_tcp_hol' || (mode === 'http2_mux' && hasLoss)
          ? ['S1 หลุด!', 'S2 ค้าง!', 'S3 ค้าง!']
          : hasLoss
            ? ['S1 ซ่อม', 'S2 ไหล!', 'S3 ไหล!']
            : ['QUIC/UDP', 'S1+S2+S3', '0/1-RTT'];

  const semanticsSlots =
    mode === 'http1_hol'
      ? ['6 ท่อ', 'Text Hdr', 'HoL ชัด']
      : mode === 'http3_quic'
        ? ['Conn ID', 'WiFi→5G', 'ไม่หลุด!']
        : ['GET:Safe', 'PUT:Idem', 'POST:No'];

  const totalMs =
    mode === 'http1_hol'
      ? hasLoss
        ? 980
        : 640
      : mode === 'http2_mux'
        ? hasLoss
          ? 720
          : 260
        : mode === 'http2_tcp_hol'
          ? 720
          : hasLoss
            ? 240
            : 180;

  const scene: StudioSimOutput['scene'] = {
    viewBox: [38, 30, 730, 390],
    ariaLabel: 'แผนภาพ 2.5 มิติเปรียบเทียบ HTTP/1.1, HTTP/2 Multiplexing, TCP Head-of-Line Blocking และ HTTP/3 QUIC',
    nodes: [
      {
        id: 'browser',
        x: 145,
        y: 220,
        kind: 'laptop',
        color: isFault ? 'rose' : 'teal',
        label: 'เบราว์เซอร์ (Client)',
        sublabel:
          mode === 'http1_hol'
            ? 'ต้องเปิด 6 ท่อ TCP/โดเมน'
            : mode === 'http3_quic'
              ? 'สลับ Wi-Fi ↔ 5G สายไม่ขาด'
              : 'ส่งหลายไฟล์ใน 1 ท่อ TCP',
        badge: hasLoss ? 'เน็ตหลุด 2% Loss' : 'โหลด 6 ไฟล์พร้อมกัน',
        badgeTone: hasLoss ? 'fault' : 'teal',
        visible: true,
        fault: mode === 'http2_tcp_hol',
      },
      {
        id: 'transport-pipe',
        x: 405,
        y: 120,
        kind: 'queue',
        color: isFault ? 'rose' : mode === 'http3_quic' ? 'emerald' : 'blue',
        label:
          mode === 'http1_hol'
            ? 'HTTP/1.1 · คิวต่อแถว (HoL)'
            : mode === 'http3_quic'
              ? 'HTTP/3 · QUIC บน UDP'
              : hasLoss
                ? 'HTTP/2 · ติด TCP HoL!'
                : 'HTTP/2 · Multiplexing',
        sublabel:
          mode === 'http1_hol'
            ? 'ไฟล์หน้าช้า ไฟล์หลังติดแหง็กหมด'
            : mode === 'http3_quic'
              ? 'แต่ละ Stream แยกอิสระ ไม่ลากกันค้าง'
              : hasLoss
                ? 'แพ็กเก็ตหาย 1 ชิ้น ทุก Stream หยุดรอ!'
                : 'สลับเฟรม Binary + บีบอัด Header',
        badge: isFault ? 'ติดคอขวด HoL!' : mode === 'http3_quic' ? 'อิสระทุก Stream' : '1 ท่อ TCP',
        badgeTone: isFault ? 'fault' : 'teal',
        visible: true,
        fault: isFault,
        highlight: !isFault,
        metaSlots: pipeSlots,
      },
      {
        id: 'edge-server',
        x: 660,
        y: 220,
        kind: 'server',
        color: mode === 'http3_quic' ? 'emerald' : 'blue',
        label: 'Web / Edge Server',
        sublabel:
          mode === 'http3_quic'
            ? 'TLS 1.3 ฝังใน QUIC (1-RTT)'
            : 'TCP + TLS Handshake แยกกัน',
        badge: `${totalMs} ms`,
        badgeTone: isFault ? 'fault' : 'teal',
        visible: true,
      },
      {
        id: 'semantics-card',
        x: 405,
        y: 325,
        kind: 'doc',
        color: mode === 'http3_quic' ? 'violet' : 'amber',
        label: mode === 'http3_quic' ? 'QUIC Connection Migration' : 'HTTP Semantics (Safe / Idempotent)',
        sublabel:
          mode === 'http3_quic'
            ? 'จำด้วย Connection ID ไม่ใช่ IP → เดินออกนอกบ้านสายไม่หลุด'
            : 'GET ปลอดภัย · PUT/DELETE ซ้ำได้ · POST ห้ามรีไทร์มั่ว',
        badge: mode === 'http3_quic' ? 'UDP + TLS 1.3' : 'กฎพื้นฐาน HTTP',
        badgeTone: mode === 'http3_quic' ? 'violet' : 'amber',
        visible: true,
        scale: 0.9,
        metaSlots: semanticsSlots,
      },
    ],
    links: [
      {
        id: 'client-to-pipe',
        from: { x: 205, y: 196 },
        to: { x: 345, y: 140 },
        visible: true,
        color: isFault ? 'rose' : mode === 'http3_quic' ? 'emerald' : 'teal',
        label:
          mode === 'http1_hol'
            ? 'ส่งทีละ 1 ต่อท่อ'
            : mode === 'http3_quic'
              ? 'QUIC Streams (UDP)'
              : 'Binary Frames (TCP)',
        labelTone: isFault ? 'fault' : 'teal',
        fault: isFault,
        packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: isFault ? 0.5 : 1.5 },
      },
      {
        id: 'pipe-to-server',
        from: { x: 465, y: 140 },
        to: { x: 600, y: 196 },
        visible: true,
        color: isFault ? 'rose' : 'blue',
        dashed: hasLoss && mode !== 'http3_quic',
        label:
          hasLoss && mode !== 'http3_quic'
            ? 'รอซ่อม TCP (ทุกท่อค้าง!)'
            : mode === 'http3_quic' && hasLoss
              ? 'ซ่อมแค่ S1 · S2/S3 วิ่งต่อ'
              : 'ตอบกลับพร้อมกัน',
        labelTone: isFault ? 'fault' : 'teal',
        fault: isFault,
        packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#34d399', speed: isFault ? 0.45 : 1.4 },
      },
    ],
  };

  if (mode === 'http1_hol') {
    return {
      scene,
      hud: [
        { label: 'ท่อเชื่อมต่อ', value: '6 ท่อ TCP', tone: 'warn' },
        { label: 'HoL Blocking', value: 'ค้างชั้น HTTP', tone: 'fault' },
        { label: 'เวลาโหลดรวม', value: `${totalMs} ms`, tone: 'fault' },
        { label: 'เปิดสายใหม่', value: '2-3 RTT', tone: 'warn' },
      ],
      captionTh: `HTTP/1.1: ท่อหนึ่งส่งได้ทีละ Request (Head-of-Line Blocking) ถ้าไฟล์แรกช้า ไฟล์หลังติดคิวหมด เบราว์เซอร์เลยต้องฝืนเปิดถึง 6 ท่อ TCP พร้อมกันและส่ง Header ตัวอักษรซ้ำๆ ทุกรอบ`,
      codeSnippet: {
        language: 'http',
        caption: 'HTTP/1.1 ส่งเป็นข้อความเปล่าซ้ำ Header ทุก Request',
        code: `GET /app.js HTTP/1.1
Host: shop.example
User-Agent: Mozilla/5.0 ... (ส่งซ้ำทุกรอบ!)
Cookie: sid=abc... (ส่งซ้ำทุกรอบ!)

# ท่อนี้ต้องรอ /app.js ตอบจบก่อน ถึงจะส่งคำขอ /style.css ต่อได้`,
      },
    };
  }

  if (mode === 'http2_mux' && !hasLoss) {
    return {
      scene,
      hud: [
        { label: 'ท่อเชื่อมต่อ', value: '1 ท่อ TCP', tone: 'hit' },
        { label: 'HoL Blocking', value: 'แก้ชั้น HTTP', tone: 'hit' },
        { label: 'เวลาโหลดรวม', value: `${totalMs} ms`, tone: 'hit' },
        { label: 'บีบ Header', value: 'HPACK', tone: 'flow' },
      ],
      captionTh: 'HTTP/2 Multiplexing: หั่นหลาย Request เป็นเฟรม Binary ย่อยๆ ส่งสลับกันใน 1 ท่อ TCP เดียวพร้อมบีบอัด Header (HPACK) ทำให้บนเน็ตที่เสถียร โหลดหลายไฟล์เร็วขึ้นกว่า HTTP/1.1 มาก!',
      codeSnippet: {
        language: 'http',
        caption: 'HTTP/2 ส่งหลาย Stream พร้อมกันใน 1 TCP Connection',
        code: `# Single TCP Connection (Multiplexed Binary Frames)
Stream 1: GET /index.html  [HEADERS compressed via HPACK]
Stream 3: GET /style.css   [DATA frame interleaved]
Stream 5: GET /app.js      [DATA frame interleaved]`,
      },
    };
  }

  if (mode === 'http2_tcp_hol' || (mode === 'http2_mux' && hasLoss)) {
    return {
      scene,
      hud: [
        { label: 'ท่อเชื่อมต่อ', value: '1 ท่อ TCP', tone: 'warn' },
        { label: 'HoL Blocking', value: 'ค้างชั้น TCP!', tone: 'fault' },
        { label: 'เวลาโหลดรวม', value: `${totalMs} ms`, tone: 'fault' },
        { label: 'สาเหตุ', value: 'Packet Loss', tone: 'fault' },
      ],
      captionTh: 'จุดอ่อนของ HTTP/2! เมื่อเน็ตมือถือมี Packet Loss แค่ 1 แพ็กเก็ตของ Stream 1 ตัว TCP บังคับเรียงลำดับไบต์ทุกชิ้น ทำให้ Stream 2 และ 3 ที่มาถึงแล้วต้องหยุดรอค้างไปด้วย (TCP-level HoL Blocking)!',
      codeSnippet: {
        language: 'http',
        caption: 'TCP HoL: แพ็กเก็ตเดียวหาย ทำทุก Stream ในท่อค้างหมด',
        code: `# TCP sees one single byte stream!
[Packet #10 - Stream 1] -> LOST on 4G!
[Packet #11 - Stream 3] -> Arrived, but OS TCP buffer HOLDS it!
[Packet #12 - Stream 5] -> Arrived, but OS TCP buffer HOLDS it!
# ต้องรอ Retransmit Packet #10 เสร็จ ทุก Stream ถึงจะขยับต่อได้`,
      },
    };
  }

  return {
    scene,
    hud: [
      { label: 'ท่อเชื่อมต่อ', value: 'QUIC (UDP)', tone: 'hit' },
      { label: 'HoL Blocking', value: 'ไม่มี!', tone: 'hit' },
      { label: 'เวลาโหลดรวม', value: `${totalMs} ms`, tone: 'hit' },
      { label: 'เปิดสายใหม่', value: '0-1 RTT', tone: 'hit' },
    ],
    captionTh: hasLoss
      ? 'HTTP/3 (QUIC บน UDP) ชนะขาดบนเน็ตมือถือ! แม้แพ็กเก็ตของ Stream 1 หาย ระบบซ่อมเฉพาะ Stream 1 แต่ Stream 2 และ 3 ส่งถึงแอปต่อได้ทันที แถมสลับ Wi-Fi เป็น 5G สายไม่หลุดเพราะจำด้วย Connection ID!'
      : 'HTTP/3 สร้างโปรโตคอล QUIC บน UDP ผนวก TLS 1.3 เข้าไปในตัว เปิดสายไวขึ้นเหลือ 1-RTT (หรือ 0-RTT เมื่อเคยคุยแล้ว) และแยกทุก Stream อิสระตัดปัญหา TCP HoL ทิ้งถาวร!',
    codeSnippet: {
      language: 'http',
      caption: 'HTTP/3 (QUIC over UDP) + กฎ Safe & Idempotent Methods',
      code: `# QUIC over UDP: Independent Streams + Connection ID
Stream 1 (lost pkt) -> Retransmits Stream 1 only
Stream 3 & 5        -> Delivered immediately! (No TCP HoL)

# HTTP Semantics (ใช้เหมือนกันทุกเวอร์ชัน 1.1 / 2 / 3):
# Safe & Idempotent: GET, HEAD (อ่านอย่างเดียว Retry ได้)
# Idempotent only:   PUT, DELETE (ทำซ้ำผลลัพธ์ปลายทางเท่าเดิม)
# Neither:           POST (ห้าม Retry อัตโนมัติถ้าไม่มี Idempotency-Key!)`,
    },
  };
}
