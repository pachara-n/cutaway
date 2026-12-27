import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';
import type { DioramaSceneSpec } from '@/components/diorama/types';

export type LbMode =
  | 'vertical_limit'
  | 'stateful_trap'
  | 'stateless_scale_out'
  | 'health_check_failover';

export interface LbSimParams {
  mode: LbMode;
  sliderValue: number; // Number of app instances (1..8)
  toggleOn: boolean; // Toggle: Instance B Down / External Shared Store
  stepIdx: number;
}

export function simulateLoadBalancing({
  mode,
  sliderValue,
  toggleOn,
}: LbSimParams): StudioSimOutput {
  const instances = Math.max(1, Math.min(8, sliderValue || 3));
  const perNodeCap = 500;

  if (mode === 'vertical_limit') {
    const capacity = 1200;
    const isDown = toggleOn;
    const scene: DioramaSceneSpec = {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพการขยายแนวตั้ง (Vertical Scaling) ที่มีเพดานฮาร์ดแวร์และเป็นจุดดับเดียว (SPOF)',
      nodes: [
        {
          id: 'users',
          x: 135,
          y: 230,
          kind: 'tower',
          color: isDown ? 'rose' : 'blue',
          label: 'ผู้ใช้งานทั้งหมด',
          sublabel: '2,000 req/s',
          badge: isDown ? 'เข้าเว็บไม่ได้ 100%!' : 'วิ่งเข้าเครื่องเดียว',
          badgeTone: isDown ? 'fault' : 'amber',
          visible: true,
          fault: isDown,
        },
        {
          id: 'bigbox',
          x: 425,
          y: 230,
          kind: 'server',
          color: isDown ? 'rose' : 'amber',
          label: 'Big Server เครื่องเดียว',
          sublabel: isDown ? 'รีบูต/การ์ดพัง (SPOF!)' : '64 vCPU (แพง + ชนเพดาน)',
          badge: isDown ? 'DOWN (ล่มทั้งเว็บ!)' : `รับไหว ${capacity}/s`,
          badgeTone: isDown ? 'fault' : 'amber',
          metaSlots: isDown ? ['OFFLINE', 'SPOF!'] : ['CPU:98%', 'MAXED'],
          visible: true,
          fault: isDown,
          scale: 1.08,
        },
        {
          id: 'db',
          x: 665,
          y: 230,
          kind: 'database',
          color: 'slate',
          label: 'Database',
          sublabel: 'ยังทำงานปกติ',
          badge: isDown ? 'แต่ไม่มีใครส่งงาน' : 'ต่อจากเครื่องเดียว',
          badgeTone: 'neutral',
          dimmed: isDown,
          visible: true,
        },
      ],
      links: [
        {
          id: 'u-box',
          from: { x: 198, y: 230 },
          to: { x: 358, y: 230 },
          visible: true,
          color: isDown ? 'rose' : 'amber',
          label: isDown ? '502/503 ล่มหมด!' : 'Scale Up (อัปเครื่องใหญ่)',
          labelTone: isDown ? 'fault' : 'amber',
          fault: isDown,
          packet: { mode: isDown ? 'none' : 'forward', outboundColor: '#fbbf24' },
        },
        {
          id: 'box-db',
          from: { x: 492, y: 230 },
          to: { x: 602, y: 230 },
          visible: true,
          color: isDown ? 'slate' : 'blue',
          dashed: isDown,
          dimmed: isDown,
          label: isDown ? 'ขาดการเชื่อมต่อ' : 'SQL Queries',
          labelTone: 'neutral',
          packet: { mode: isDown ? 'none' : 'bounce', outboundColor: '#38bdf8' },
        },
      ],
    };

    return {
      scene,
      hud: [
        { label: 'รูปแบบขยาย', value: 'Scale Up', tone: 'warn' },
        { label: 'จุดดับเดียว', value: 'มี (SPOF!)', tone: 'fault' },
        { label: 'Downtime', value: isDown ? 'ล่ม 100%!' : 'ต้องปิดอัปเครื่อง', tone: isDown ? 'fault' : 'warn' },
        { label: 'ขีดจำกัด', value: 'ชนเพดาน/แพง', tone: 'warn' },
      ],
      captionTh: isDown
        ? 'จุดอ่อน Scale Up (Vertical Scaling): เครื่องเดียวต่อให้ใหญ่แค่ไหนก็เป็น Single Point of Failure (SPOF) แค่เครื่องนั้นรีบูตหรือพัง เว็บก็ล่ม 100% ทันที!'
        : 'Scale Up (อัปเกรด CPU/RAM เครื่องเดียว) ทำง่ายช่วงแรก แต่ราคาพุ่งทวีคูณ ชนเพดานฮาร์ดแวร์ และยังต้องมี Downtime เวลาอัปเกรดหรือซ่อมเครื่อง',
      codeSnippet: {
        language: 'bash',
        caption: 'Scale Up ง่ายในวันแรก แต่มีเพดานและเป็น SPOF',
        code: `# Vertical Scaling: อัปเกรดจาก 4 vCPU -> 64 vCPU
# ข้อดี: ไม่ต้องแก้โค้ดเลย
# ข้อเสีย: แพงขึ้นมาก, มีขีดจำกัดฮาร์ดแวร์, พัง 1 เครื่อง = ล่มทั้งระบบ`,
      },
    };
  }

  if (mode === 'stateful_trap') {
    const scene: DioramaSceneSpec = {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพกับดัก Stateful Service หลัง Load Balancer ที่ Session และไฟล์ติดอยู่แค่เครื่อง A',
      nodes: [
        {
          id: 'user',
          x: 110,
          y: 230,
          kind: 'laptop',
          color: 'rose',
          label: 'User (ล็อกอินแล้ว)',
          sublabel: 'คลิกหน้าถัดไป -> หลุด!',
          badge: 'โดนดีดออก!',
          badgeTone: 'fault',
          visible: true,
          fault: true,
        },
        {
          id: 'lb',
          x: 325,
          y: 230,
          kind: 'tower',
          color: 'amber',
          label: 'Load Balancer',
          sublabel: 'Round-Robin สลับเครื่อง',
          badge: 'Req#1->A, Req#2->B',
          badgeTone: 'amber',
          visible: true,
        },
        {
          id: 'appA',
          x: 605,
          y: 135,
          kind: 'server',
          color: 'amber',
          label: 'App A (เก็บใน RAM/Disk)',
          sublabel: 'มี sid:42 + รูปโปรไฟล์',
          badge: 'Stateful ในเครื่อง!',
          badgeTone: 'amber',
          metaSlots: ['sid:42', 'img.png'],
          visible: true,
        },
        {
          id: 'appB',
          x: 605,
          y: 315,
          kind: 'server',
          color: 'rose',
          label: 'App B (ไม่มีข้อมูล!)',
          sublabel: 'ไม่รู้จัก sid:42 + 404 รูป',
          badge: '401 / 404 พัง!',
          badgeTone: 'fault',
          metaSlots: ['EMPTY!', '401 ERR'],
          visible: true,
          fault: true,
        },
      ],
      links: [
        {
          id: 'u-lb',
          from: { x: 170, y: 230 },
          to: { x: 262, y: 230 },
          visible: true,
          color: 'rose',
          label: 'Request #2',
          labelTone: 'fault',
          fault: true,
          packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#fb7185' },
        },
        {
          id: 'lb-a',
          from: { x: 385, y: 205 },
          to: { x: 540, y: 145 },
          visible: true,
          color: 'amber',
          dashed: true,
          label: 'Req#1 ล็อกอินที่ A',
          labelTone: 'amber',
          packet: { mode: 'none' },
        },
        {
          id: 'lb-b',
          from: { x: 385, y: 255 },
          to: { x: 540, y: 305 },
          visible: true,
          color: 'rose',
          label: 'Req#2 โดนส่งมา B -> 401!',
          labelTone: 'fault',
          fault: true,
          packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185' },
        },
      ],
    };

    return {
      scene,
      hud: [
        { label: 'Session', value: 'ติดเครื่อง A', tone: 'fault' },
        { label: 'ไฟล์อัปโหลด', value: '404 บน B!', tone: 'fault' },
        { label: 'Cron Job', value: 'รันซ้ำทุกเครื่อง!', tone: 'fault' },
        { label: 'ขยายแนวนอน', value: 'พังทันที!', tone: 'fault' },
      ],
      captionTh: 'กับดัก Stateful เมื่อ Scale Out: แค่เพิ่มเครื่องเป็น 2 ตัวหลัง Load Balancer ถ้ายังเก็บ Session ใน RAM, เก็บไฟล์บน Local Disk และรัน Cron ในทุกเครื่อง ลูกค้าจะหลุดล็อกอิน รูป 404 และ Cron ยิงเบิ้ลทันที!',
      codeSnippet: {
        language: 'ts',
        caption: '3 ตัวการที่ทำให้ขยายหลายเครื่องแล้วพัง (Stateful Anti-Patterns)',
        code: `// 1) Session ในหน่วยความจำเครื่องตัวเอง -> สลับเครื่องแล้วหลุด!
const sessions = new Map();
// 2) เซฟรูปลง ./uploads/ เครื่องตัวเอง -> อีกเครื่องเปิดเจอ 404!
// 3) setInterval/node-cron ในทุก instance -> ส่งอีเมลซ้ำ N รอบ!`,
      },
    };
  }

  if (mode === 'stateless_scale_out') {
    const totalCap = instances * perNodeCap;
    const scene: DioramaSceneSpec = {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพ Stateless Horizontal Scaling ที่แยก Session ไป Redis และไฟล์ไป S3 Object Storage',
      nodes: [
        {
          id: 'lb',
          x: 120,
          y: 230,
          kind: 'tower',
          color: 'blue',
          label: 'Load Balancer',
          sublabel: 'Least Conn / Round-Robin',
          badge: `กระจายไป ${instances} เครื่อง`,
          badgeTone: 'teal',
          visible: true,
          highlight: true,
        },
        {
          id: 'appA',
          x: 380,
          y: 145,
          kind: 'server',
          color: 'teal',
          label: `Stateless App #1..${Math.max(1, Math.ceil(instances / 2))}`,
          sublabel: 'ไม่มี State ในเครื่อง',
          badge: 'สลับเครื่องได้ตลอด',
          badgeTone: 'teal',
          metaSlots: ['NO-STATE', 'OK'],
          visible: true,
        },
        {
          id: 'appB',
          x: 380,
          y: 315,
          kind: 'server',
          color: 'teal',
          label: `Stateless App #${Math.max(2, Math.ceil(instances / 2) + 1)}..${Math.max(2, instances)}`,
          sublabel: 'เพิ่ม/ลดเครื่องได้เลย',
          badge: `รวม ${totalCap.toLocaleString()} req/s`,
          badgeTone: 'teal',
          metaSlots: ['NO-STATE', 'OK'],
          visible: true,
        },
        {
          id: 'shared',
          x: 655,
          y: 230,
          kind: 'database',
          color: 'emerald',
          label: 'Shared State (Redis/S3/DB)',
          sublabel: 'Session + ไฟล์ + Lock กลาง',
          badge: 'ทุกเครื่องเห็นตรงกัน!',
          badgeTone: 'teal',
          metaSlots: ['REDIS', 'S3+DB'],
          visible: true,
          highlight: true,
        },
      ],
      links: [
        {
          id: 'lb-a',
          from: { x: 182, y: 208 },
          to: { x: 318, y: 155 },
          visible: true,
          color: 'teal',
          label: 'Req#1',
          labelTone: 'teal',
          packet: { mode: 'forward', outboundColor: '#2dd4bf' },
        },
        {
          id: 'lb-b',
          from: { x: 182, y: 252 },
          to: { x: 318, y: 305 },
          visible: true,
          color: 'blue',
          label: 'Req#2',
          labelTone: 'neutral',
          packet: { mode: 'forward', outboundColor: '#38bdf8' },
        },
        {
          id: 'a-s',
          from: { x: 442, y: 158 },
          to: { x: 592, y: 215 },
          visible: true,
          color: 'emerald',
          label: 'อ่าน Redis / S3',
          labelTone: 'teal',
          packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf' },
        },
        {
          id: 'b-s',
          from: { x: 442, y: 302 },
          to: { x: 592, y: 245 },
          visible: true,
          color: 'emerald',
          label: 'เห็น State เดียวกัน',
          labelTone: 'teal',
          packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf' },
        },
      ],
    };

    return {
      scene,
      hud: [
        { label: 'จำนวนเครื่อง', value: `${instances} ตัว`, tone: 'flow' },
        { label: 'กำลังรับโหลด', value: `${totalCap.toLocaleString()}/s`, tone: 'hit' },
        { label: 'เก็บ State', value: 'Redis + S3', tone: 'hit' },
        { label: 'สลับเครื่อง', value: 'ลื่นไหล 100%', tone: 'hit' },
      ],
      captionTh: `Stateless Horizontal Scaling: ย้าย Session ไป Redis, ย้ายไฟล์อัปโหลดไป Object Storage (S3) และแยก Cron ไป Scheduler/Distributed Lock — ตอนนี้จะเพิ่มเป็น ${instances} เครื่องรับ ${totalCap.toLocaleString()} req/s ก็สลับเครื่องได้ไม่มีสะดุด!`,
      codeSnippet: {
        language: 'ts',
        caption: 'ทำให้ App เป็น Stateless แท้จริงก่อนเปิด Autoscale',
        code: `// 1) Session -> Redis Store กลาง
// 2) Uploads -> Object Storage (S3 / R2) + CDN
// 3) Cron -> แยกเป็น CronJob กลาง หรือใช้ Distributed Lock / Queue Scheduler`,
      },
    };
  }

  // health_check_failover
  const nodeBDown = toggleOn;
  const activeNodes = nodeBDown ? Math.max(1, instances - 1) : instances;
  const scene: DioramaSceneSpec = {
    viewBox: [38, 30, 730, 390],
    ariaLabel: 'แผนภาพ Health Check และ Graceful Shutdown บน Load Balancer เมื่อมีเครื่องหนึ่งพัง',
    nodes: [
      {
        id: 'lb',
        x: 135,
        y: 230,
        kind: 'shield',
        color: 'teal',
        label: 'Load Balancer',
        sublabel: 'ยิง GET /healthz ทุก 5 วิ',
        badge: nodeBDown ? 'ตัด App B ออกแล้ว!' : 'ทุกเครื่องผ่าน 200',
        badgeTone: 'teal',
        metaSlots: ['/healthz', nodeBDown ? 'FAILOVER' : 'ALL OK'],
        visible: true,
        highlight: true,
      },
      {
        id: 'appA',
        x: 455,
        y: 145,
        kind: 'server',
        color: 'emerald',
        label: 'App A (Healthy)',
        sublabel: '/healthz -> 200 OK',
        badge: nodeBDown ? 'รับทราฟฟิกแทน 100%' : 'รับ 50%',
        badgeTone: 'teal',
        metaSlots: ['200 OK', 'ACTIVE'],
        visible: true,
        highlight: nodeBDown,
      },
      {
        id: 'appB',
        x: 455,
        y: 315,
        kind: 'server',
        color: nodeBDown ? 'rose' : 'emerald',
        label: nodeBDown ? 'App B (พัง / กำลัง Deploy)' : 'App B (Healthy)',
        sublabel: nodeBDown ? '/healthz -> 503 (Drained)' : '/healthz -> 200 OK',
        badge: nodeBDown ? 'คัดออกจาก Pool!' : 'รับ 50%',
        badgeTone: nodeBDown ? 'fault' : 'teal',
        metaSlots: nodeBDown ? ['503 OUT', 'DRAINED'] : ['200 OK', 'ACTIVE'],
        visible: true,
        fault: nodeBDown,
        dimmed: nodeBDown,
      },
      {
        id: 'shared',
        x: 680,
        y: 215,
        kind: 'database',
        color: 'emerald',
        label: 'Redis + DB',
        sublabel: 'Session ไม่หาย!',
        badge: 'Zero Downtime',
        badgeTone: 'teal',
        visible: true,
      },
    ],
    links: [
      {
        id: 'lb-a',
        from: { x: 198, y: 208 },
        to: { x: 392, y: 155 },
        visible: true,
        color: 'teal',
        label: nodeBDown ? 'ส่งทราฟฟิกทั้งหมดมา A' : 'ส่ง 50%',
        labelTone: 'teal',
        packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: nodeBDown ? 1.5 : 1 },
      },
      {
        id: 'lb-b',
        from: { x: 198, y: 252 },
        to: { x: 392, y: 305 },
        visible: true,
        color: nodeBDown ? 'rose' : 'teal',
        dashed: nodeBDown,
        dimmed: nodeBDown,
        label: nodeBDown ? 'งดส่งงาน (Health Fail)' : 'ส่ง 50%',
        labelTone: nodeBDown ? 'fault' : 'teal',
        fault: nodeBDown,
        packet: { mode: nodeBDown ? 'none' : 'forward', outboundColor: '#2dd4bf' },
      },
      {
        id: 'a-db',
        from: { x: 518, y: 158 },
        to: { x: 625, y: 205 },
        visible: true,
        color: 'emerald',
        label: 'ลูกค้าใช้งานต่อไร้รอยต่อ',
        labelTone: 'teal',
        packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf' },
      },
    ],
  };

  return {
    scene,
    hud: [
      { label: 'เครื่องพร้อม', value: `${activeNodes}/${instances} ตัว`, tone: nodeBDown ? 'warn' : 'hit' },
      { label: 'Health Check', value: '/healthz 5s', tone: 'flow' },
      { label: 'สถานะผู้ใช้', value: 'ใช้งานต่อปกติ', tone: 'hit' },
      { label: 'Downtime', value: '0 วินาที!', tone: 'hit' },
    ],
    captionTh: nodeBDown
      ? 'Health Check Failover: ทันทีที่ App B แครชหรือกำลัง Deploy, Load Balancer ตรวจ /healthz ไม่ผ่านจึงคัด App B ออกจาก Pool และโอนทราฟฟิกไป App A โดยที่ลูกค้าไม่หลุดล็อกอินเลย (Zero Downtime)!'
      : 'Load Balancer คอยยิง Health Check (/healthz) เช็กสุขภาพทุกเครื่องเป็นระยะ ลองกดสวิตช์จำลอง App B ล่มเพื่อดู Failover อัตโนมัติ!',
    codeSnippet: {
      language: 'ts',
      caption: 'แยก Readiness Probe และทำ Graceful Shutdown (SIGTERM) ตอน Deploy',
      code: `let shuttingDown = false;
app.get('/readyz', (req, res) => {
  if (shuttingDown) return res.status(503).send('draining');
  res.status(200).send('ok');
});
process.on('SIGTERM', () => {
  shuttingDown = true; // บอก LB หยุดส่งงานใหม่ แล้วรอเคลียร์งานค้างให้จบก่อนปิดเครื่อง
});`,
    },
  };
}
