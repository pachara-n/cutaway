import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';
import type { DioramaSceneSpec } from '@/components/diorama/types';

export type QueueMode =
  | 'sync_overload'
  | 'queue_buffer'
  | 'at_least_once_dup'
  | 'dlq_poison_pill';

export interface QueueSimParams {
  mode: QueueMode;
  sliderValue: number; // Incoming burst orders/sec (100..2000)
  toggleOn: boolean; // Toggle: Idempotent Consumer / DLQ active
  stepIdx: number;
}

export function simulateQueuePipeline({
  mode,
  sliderValue,
  toggleOn,
}: QueueSimParams): StudioSimOutput {
  const burst = Math.max(100, Math.min(2000, sliderValue || 800));
  const workerCapacity = 250;

  if (mode === 'sync_overload') {
    const dropped = Math.max(0, burst - workerCapacity);
    const overloaded = dropped > 0;
    const scene: DioramaSceneSpec = {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพการทำงานแบบ Synchronous ที่โหลดพุ่งกระแทก API จน Timeout โดยไม่มีคิวกันกระแทก',
      nodes: [
        {
          id: 'client',
          x: 130,
          y: 230,
          kind: 'laptop',
          color: overloaded ? 'rose' : 'blue',
          label: 'ลูกค้ากดสั่งซื้อ',
          sublabel: `${burst} req/s`,
          badge: overloaded ? 'รอนาน -> 504 Timeout!' : 'ตอบทัน',
          badgeTone: overloaded ? 'fault' : 'teal',
          visible: true,
          fault: overloaded,
        },
        {
          id: 'api',
          x: 400,
          y: 230,
          kind: 'server',
          color: overloaded ? 'rose' : 'amber',
          label: 'API (ทำงานหนักในตัว)',
          sublabel: 'สร้าง PDF + ส่งอีเมลรอเลย',
          badge: overloaded ? `ค้างเต็ม (${workerCapacity}/s)` : 'ยังไหว',
          badgeTone: overloaded ? 'fault' : 'amber',
          metaSlots: overloaded ? ['504 ERR', 'BLOCKED'] : ['SYNC'],
          visible: true,
          fault: overloaded,
        },
        {
          id: 'email',
          x: 660,
          y: 230,
          kind: 'tower',
          color: overloaded ? 'rose' : 'slate',
          label: 'SMTP / PDF Service',
          sublabel: 'ใช้เวลา 2.5 วินาที/งาน',
          badge: overloaded ? `หลุด ${dropped}/s!` : 'ช้าแต่ยังผ่าน',
          badgeTone: overloaded ? 'fault' : 'neutral',
          visible: true,
          fault: overloaded,
        },
      ],
      links: [
        {
          id: 'c-api',
          from: { x: 192, y: 230 },
          to: { x: 338, y: 230 },
          visible: true,
          color: overloaded ? 'rose' : 'blue',
          label: overloaded ? 'รอ 30 วิ -> 504!' : 'POST /checkout',
          labelTone: overloaded ? 'fault' : 'neutral',
          fault: overloaded,
          packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185' },
        },
        {
          id: 'api-email',
          from: { x: 462, y: 230 },
          to: { x: 598, y: 230 },
          visible: true,
          color: overloaded ? 'rose' : 'amber',
          label: 'รอส่งเมลเสร็จก่อนตอบ',
          labelTone: overloaded ? 'fault' : 'amber',
          fault: overloaded,
          packet: { mode: 'forward', outboundColor: '#fb7185' },
        },
      ],
    };

    return {
      scene,
      hud: [
        { label: 'โหลดเข้ามา', value: `${burst}/s`, tone: overloaded ? 'fault' : 'flow' },
        { label: 'กำลังรับไหว', value: `${workerCapacity}/s`, tone: 'warn' },
        { label: 'คำขอหลุด/พัง', value: `${dropped}/s`, tone: overloaded ? 'fault' : 'hit' },
        { label: 'เวลาตอบ API', value: overloaded ? 'Timeout!' : '2,500 ms', tone: overloaded ? 'fault' : 'warn' },
      ],
      captionTh: overloaded
        ? `แบบ Sync ไม่มีคิว: เมื่อลูกค้าแห่เข้ามา ${burst} req/s แต่งานสร้างใบเสร็จและส่งอีเมลรับไหวแค่ ${workerCapacity}/s คำขอ ${dropped}/s โดนตัด 504 Timeout ทันที!`
        : 'แบบ Sync ลูกค้าต้องยืนรอจนระบบสร้าง PDF และส่งอีเมลเสร็จก่อนถึงจะได้คำตอบ ลองเลื่อนสไลเดอร์โหลดขึ้นเกิน 250/s ดู!',
      codeSnippet: {
        language: 'ts',
        caption: 'จุดพังแบบ Sync: ผูกงานช้าๆ ไว้ใน HTTP Request เดียวกัน',
        code: `app.post('/orders', async (req, res) => {
  const order = await db.orders.create(req.body);
  await generateInvoicePdf(order); // ช้า 1.5s!
  await sendConfirmationEmail(order); // ช้า 1s และอาจล่ม!
  res.json({ ok: true });
});`,
      },
    };
  }

  if (mode === 'queue_buffer') {
    const queueDepth = Math.max(0, burst - workerCapacity);
    const scene: DioramaSceneSpec = {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพใช้ Message Queue เป็นบัฟเฟอร์กันกระแทกโหลด (Load Leveling) ให้ API ตอบกลับใน 20ms',
      nodes: [
        {
          id: 'producer',
          x: 115,
          y: 230,
          kind: 'server',
          color: 'teal',
          label: 'API (Producer)',
          sublabel: 'รับออเดอร์ -> โยนเข้าคิว',
          badge: '202 Accepted (20ms)',
          badgeTone: 'teal',
          visible: true,
          highlight: true,
        },
        {
          id: 'queue',
          x: 385,
          y: 230,
          kind: 'queue',
          color: queueDepth > 900 ? 'amber' : 'blue',
          label: 'Message Queue',
          sublabel: `รอในคิว ~${queueDepth} งาน`,
          badge: 'Load Leveling',
          badgeTone: queueDepth > 900 ? 'amber' : 'teal',
          metaSlots: ['JOB#101', 'JOB#102', 'JOB#103'],
          visible: true,
        },
        {
          id: 'worker',
          x: 655,
          y: 230,
          kind: 'cpu',
          color: 'emerald',
          label: 'Async Workers',
          sublabel: `ดึงไปทำนิ่งๆ ${workerCapacity}/s`,
          badge: 'ACK หลังทำเสร็จ',
          badgeTone: 'teal',
          metaSlots: ['PDF', 'MAIL', 'ACK'],
          visible: true,
        },
      ],
      links: [
        {
          id: 'p-q',
          from: { x: 178, y: 230 },
          to: { x: 322, y: 230 },
          visible: true,
          color: 'teal',
          label: `Enqueue ${burst}/s`,
          labelTone: 'teal',
          packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.5 },
        },
        {
          id: 'q-w',
          from: { x: 448, y: 230 },
          to: { x: 592, y: 230 },
          visible: true,
          color: 'blue',
          label: 'Pull + Visibility Timeout',
          labelTone: 'neutral',
          packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#34d399' },
        },
      ],
    };

    return {
      scene,
      hud: [
        { label: 'เวลาตอบ API', value: '20 ms', tone: 'hit' },
        { label: 'คำขอหลุด/พัง', value: '0 งาน', tone: 'hit' },
        { label: 'คิวค้าง Lag', value: `${queueDepth} งาน`, tone: queueDepth > 900 ? 'warn' : 'flow' },
        { label: 'อัตราดึงงาน', value: `${workerCapacity}/s`, tone: 'hit' },
      ],
      captionTh: `Message Queue กันกระแทกโหลด (Load Leveling): API แค่บันทึกออเดอร์แล้วโยนงานเข้าคิวตอบ 202 ใน 20 ms ส่วน Worker ค่อยๆ ดึงไปทำตามกำลังและส่ง ACK เมื่อเสร็จจริง (ต้องคอยเฝ้า Queue Depth เพื่อคุม Backpressure!)`,
      codeSnippet: {
        language: 'ts',
        caption: 'แยกงานช้าออกผ่านคิว แล้วให้ Worker ส่ง ACK หลังทำเสร็จจริงเท่านั้น',
        code: `// API: โยนเข้าคิวแล้วตอบลูกค้าทันที
await queue.publish('order.created', { eventId, orderId });
return res.status(202).json({ status: 'queued' });

// Worker: ทำเสร็จค่อย ack() ถ้าเครื่องดับกลางคัน คิวจะจ่ายงานซ้ำเมื่อครบ Visibility Timeout`,
      },
    };
  }

  if (mode === 'at_least_once_dup') {
    const isIdempotent = toggleOn;
    const scene: DioramaSceneSpec = {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพ At-Least-Once Delivery ที่ส่งงานซ้ำได้ และวิธีกันตัดเงินเบิ้ลด้วย Idempotent Consumer',
      nodes: [
        {
          id: 'queue',
          x: 130,
          y: 230,
          kind: 'queue',
          color: 'amber',
          label: 'Queue (ส่งซ้ำ!)',
          sublabel: 'ACK หาย -> Redeliver #2',
          badge: 'At-Least-Once',
          badgeTone: 'amber',
          metaSlots: ['EVT#88', 'RETRY#2'],
          visible: true,
        },
        {
          id: 'worker',
          x: 395,
          y: 230,
          kind: isIdempotent ? 'shield' : 'cpu',
          color: isIdempotent ? 'teal' : 'rose',
          label: isIdempotent ? 'Idempotent Worker' : 'Worker ธรรมดา',
          sublabel: isIdempotent ? 'เช็ก processed_events ก่อน' : 'ได้รับซ้ำก็ทำซ้ำเลย!',
          badge: isIdempotent ? 'ข้ามงานซ้ำ + ACK' : 'ตัดเงินเบิ้ล 2 รอบ!',
          badgeTone: isIdempotent ? 'teal' : 'fault',
          metaSlots: isIdempotent ? ['SEEN!', 'SKIP+ACK'] : ['CHARGE', 'x2 ERR!'],
          visible: true,
          fault: !isIdempotent,
          highlight: isIdempotent,
        },
        {
          id: 'db',
          x: 660,
          y: 230,
          kind: 'database',
          color: isIdempotent ? 'emerald' : 'rose',
          label: 'Ledger DB',
          sublabel: isIdempotent ? 'UNIQUE(event_id) = 1 แถว' : 'มีรายการซ้ำ 2 แถว!',
          badge: isIdempotent ? 'ยอดตรง 100%' : 'ลูกค้าโดนหัก 2 รอบ!',
          badgeTone: isIdempotent ? 'teal' : 'fault',
          metaSlots: isIdempotent ? ['EVT#88', '1 ROW'] : ['EVT#88', '2 ROWS!'],
          visible: true,
          fault: !isIdempotent,
        },
      ],
      links: [
        {
          id: 'q-w',
          from: { x: 192, y: 230 },
          to: { x: 332, y: 230 },
          visible: true,
          color: 'amber',
          label: 'ส่ง eventId=88 รอบที่ 2',
          labelTone: 'amber',
          packet: { mode: 'forward', outboundColor: '#fbbf24' },
        },
        {
          id: 'w-db',
          from: { x: 458, y: 230 },
          to: { x: 598, y: 230 },
          visible: true,
          color: isIdempotent ? 'teal' : 'rose',
          label: isIdempotent ? 'ON CONFLICT DO NOTHING' : 'INSERT ซ้ำอีกรอบ!',
          labelTone: isIdempotent ? 'teal' : 'fault',
          fault: !isIdempotent,
          packet: { mode: 'forward', outboundColor: isIdempotent ? '#2dd4bf' : '#fb7185' },
        },
      ],
    };

    return {
      scene,
      hud: [
        { label: 'การส่งมอบคิว', value: 'At-Least-Once', tone: 'warn' },
        { label: 'รอบที่ส่งมา', value: '2 ครั้ง (ซ้ำ)', tone: 'warn' },
        { label: 'ผลใน DB จริง', value: isIdempotent ? '1 ครั้งเป๊ะ!' : 'ซ้ำ 2 รอบ!', tone: isIdempotent ? 'hit' : 'fault' },
        { label: 'เกราะกันซ้ำ', value: isIdempotent ? 'Idempotent' : 'ไม่มี!', tone: isIdempotent ? 'hit' : 'fault' },
      ],
      captionTh: isIdempotent
        ? 'Idempotent Consumer: คิวส่วนใหญ่การันตีแค่ At-Least-Once (ส่งซ้ำได้ถ้า ACK หายกลางทาง) แต่เพราะ Worker เช็ก Unique event_id ใน Transaction ก่อน จึงไม่ตัดเงินหรือส่งของซ้ำ!'
        : 'อันตรายของ At-Least-Once: Worker ทำงานเสร็จแล้วแต่เน็ตหลุดก่อนส่ง ACK กลับ คิวเลยส่งงานเดิมซ้ำอีกรอบ ถ้า Worker ไม่ Idempotent ลูกค้าจะโดนตัดเงิน 2 รอบทันที!',
      codeSnippet: {
        language: 'sql',
        caption: 'กันงานซ้ำระดับฐานข้อมูลด้วย Unique Constraint ใน Transaction เดียวกัน',
        code: `BEGIN;
INSERT INTO processed_events (event_id) VALUES ($1) ON CONFLICT DO NOTHING;
-- ถ้า rowCount = 0 แปลว่าเคยทำไปแล้ว -> ข้ามแล้วส่ง ACK จบเลย!
UPDATE wallets SET balance = balance - $2 WHERE user_id = $3;
COMMIT;`,
      },
    };
  }

  // dlq_poison_pill
  const dlqEnabled = toggleOn;
  const scene: DioramaSceneSpec = {
    viewBox: [38, 30, 730, 390],
    ariaLabel: 'แผนภาพรับมือ Poison Pill ด้วย Max Retries และ Dead Letter Queue (DLQ)',
    nodes: [
      {
        id: 'mainq',
        x: 125,
        y: 230,
        kind: 'queue',
        color: dlqEnabled ? 'blue' : 'rose',
        label: 'Main Queue',
        sublabel: dlqEnabled ? 'งานดีวิ่งต่อปกติ' : 'โดน Poison Pill ขวางคิว!',
        badge: dlqEnabled ? 'ไม่ตัน!' : 'คิวตันวนลูป!',
        badgeTone: dlqEnabled ? 'teal' : 'fault',
        metaSlots: dlqEnabled ? ['OK#91', 'OK#92'] : ['BAD#7', 'LOOP!'],
        visible: true,
        fault: !dlqEnabled,
      },
      {
        id: 'worker',
        x: 390,
        y: 230,
        kind: 'cpu',
        color: dlqEnabled ? 'teal' : 'rose',
        label: 'Worker Pool',
        sublabel: dlqEnabled ? 'ลอง 3 ครั้งแล้วคัดออก' : 'พังซ้ำไม่รู้จบ (Retry ∞)',
        badge: dlqEnabled ? 'Max Retry = 3' : 'Crash Loop 100%',
        badgeTone: dlqEnabled ? 'teal' : 'fault',
        metaSlots: dlqEnabled ? ['TRY:3/3', '-> DLQ'] : ['CRASH!', 'RETRY∞'],
        visible: true,
        fault: !dlqEnabled,
      },
      {
        id: 'dlq',
        x: 655,
        y: 145,
        kind: 'bucket',
        color: dlqEnabled ? 'amber' : 'slate',
        label: 'Dead Letter Queue (DLQ)',
        sublabel: dlqEnabled ? 'กัก BAD#7 + Alert ทีม' : 'ไม่ได้เปิดใช้ DLQ',
        badge: dlqEnabled ? 'แยกตัวเสียไว้ตรวจ' : 'ปิดอยู่',
        badgeTone: dlqEnabled ? 'amber' : 'neutral',
        metaSlots: dlqEnabled ? ['BAD#7', 'ALERT'] : ['OFF'],
        dimmed: !dlqEnabled,
        visible: true,
        highlight: dlqEnabled,
      },
      {
        id: 'done',
        x: 655,
        y: 315,
        kind: 'database',
        color: dlqEnabled ? 'emerald' : 'slate',
        label: 'งานดีสำเร็จ',
        sublabel: dlqEnabled ? 'OK#91, OK#92 ผ่านฉลุย' : 'ติดรอหลังงานเสีย',
        badge: dlqEnabled ? 'ไหลต่อได้!' : 'หยุดชะงัก',
        badgeTone: dlqEnabled ? 'teal' : 'fault',
        dimmed: !dlqEnabled,
        visible: true,
      },
    ],
    links: [
      {
        id: 'q-w',
        from: { x: 188, y: 230 },
        to: { x: 328, y: 230 },
        visible: true,
        color: dlqEnabled ? 'blue' : 'rose',
        label: dlqEnabled ? 'คัด BAD#7 ออก' : 'วนดึง BAD#7 ซ้ำๆ!',
        labelTone: dlqEnabled ? 'neutral' : 'fault',
        fault: !dlqEnabled,
        packet: { mode: dlqEnabled ? 'forward' : 'bounce', outboundColor: dlqEnabled ? '#38bdf8' : '#fb7185' },
      },
      {
        id: 'w-dlq',
        from: { x: 452, y: 205 },
        to: { x: 592, y: 155 },
        visible: true,
        color: dlqEnabled ? 'amber' : 'slate',
        dashed: !dlqEnabled,
        dimmed: !dlqEnabled,
        label: dlqEnabled ? 'ครบ 3 รอบ -> โยน DLQ' : 'ไม่มีที่เก็บงานเสีย',
        labelTone: dlqEnabled ? 'amber' : 'neutral',
        packet: { mode: dlqEnabled ? 'forward' : 'none', outboundColor: '#fbbf24' },
      },
      {
        id: 'w-done',
        from: { x: 452, y: 255 },
        to: { x: 592, y: 305 },
        visible: true,
        color: dlqEnabled ? 'emerald' : 'slate',
        dashed: !dlqEnabled,
        dimmed: !dlqEnabled,
        label: dlqEnabled ? 'งานดีทำต่อ 250/s' : 'งานดีค้างในคิว!',
        labelTone: dlqEnabled ? 'teal' : 'fault',
        packet: { mode: dlqEnabled ? 'forward' : 'none', outboundColor: '#34d399' },
      },
    ],
  };

  return {
    scene,
    hud: [
      { label: 'งานเสีย', value: dlqEnabled ? 'แยกเข้า DLQ' : 'วนพังไม่จบ!', tone: dlqEnabled ? 'warn' : 'fault' },
      { label: 'งานดีที่รอ', value: dlqEnabled ? 'วิ่งต่อปกติ' : 'คิวตัน!', tone: dlqEnabled ? 'hit' : 'fault' },
      { label: 'Max Retries', value: dlqEnabled ? '3 ครั้ง' : 'ไม่จำกัด (∞)', tone: dlqEnabled ? 'hit' : 'fault' },
      { label: 'การแจ้งเตือน', value: dlqEnabled ? 'Alert + Replay' : 'เงียบ/พัง', tone: dlqEnabled ? 'hit' : 'fault' },
    ],
    captionTh: dlqEnabled
      ? 'Dead Letter Queue (DLQ): เมื่อเจอข้อความเสีย (Poison Pill) ที่ทำยังไงก็ Parse ไม่ผ่าน ลองครบ 3 รอบแล้วโยนเข้า DLQ พร้อมยิง Alert ให้คนมาแก้แล้ว Replay ทีหลัง — งานดีชิ้นอื่นไม่ติดตันไปด้วย!'
      : 'ถ้าไม่ตั้ง Max Retries + DLQ ข้อความเสียแค่ใบเดียว (Poison Pill) จะทำให้ Worker แครชแล้ววนรับงานเดิมซ้ำไม่รู้จบจนกินแรงหมดและบล็อกงานดีทั้งหมด!',
    codeSnippet: {
      language: 'json',
      caption: 'ตั้ง Redrive Policy (Max Receive Count = 3) ส่งเข้า Dead Letter Queue',
      code: `{
  "queue": "orders-email-queue",
  "visibilityTimeoutSec": 30,
  "redrivePolicy": {
    "maxReceiveCount": 3,
    "deadLetterTarget": "orders-email-dlq"
  }
}`,
    },
  };
}
