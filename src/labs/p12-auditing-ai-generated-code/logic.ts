import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';
import type { DioramaLinkSpec, DioramaNodeSpec } from '@/components/diorama/types';

export type AuditMode =
  | 'race_and_n1'
  | 'idor_security'
  | 'swallowed_hallucinated'
  | 'over_mocked';

export interface AuditSimInput {
  mode: AuditMode;
  sliderValue: number; // 10..200 concurrent reqs / rows
  toggleOn: boolean; // false = Raw AI code (buggy), true = Audited & fixed
}

export function simulateAudit({
  mode,
  sliderValue,
  toggleOn,
}: AuditSimInput): StudioSimOutput {
  const load = Math.max(10, Math.min(200, Math.round(sliderValue || 50)));
  const isFixed = toggleOn;

  if (mode === 'race_and_n1') {
    const dbQueries = isFixed ? 2 : load + 1;
    const raceDoubleSpend = isFixed ? '0 ครั้ง' : `${Math.max(2, Math.round(load * 0.08))} ครั้ง!`;
    const nodes: DioramaNodeSpec[] = [
      {
        id: 'req',
        x: 135,
        y: 230,
        kind: 'queue',
        color: 'blue',
        label: `${load} Req พร้อมกัน`,
        sublabel: 'ยิงถอนเงิน + ดึงรายการ',
        badge: 'Prod Load',
        badgeTone: 'neutral',
        metaSlots: ['R1', 'R2', 'R3', 'R4'],
        visible: true,
      },
      {
        id: 'api',
        x: 375,
        y: 230,
        kind: 'server',
        color: isFixed ? 'teal' : 'rose',
        label: isFixed ? 'Atomic + Batch' : 'AI Code (Loop+Check)',
        sublabel: isFixed ? 'WHERE bal>=amt & JOIN' : 'Check-Then-Act + N+1!',
        badge: isFixed ? 'Audited OK' : 'Race + N+1!',
        badgeTone: isFixed ? 'teal' : 'fault',
        fault: !isFixed,
        visible: true,
      },
      {
        id: 'db',
        x: 615,
        y: 230,
        kind: 'database',
        color: isFixed ? 'emerald' : 'rose',
        label: 'PostgreSQL',
        sublabel: `${dbQueries} queries / request`,
        badge: isFixed ? '2 Queries' : `${dbQueries} Queries!`,
        badgeTone: isFixed ? 'teal' : 'fault',
        fault: !isFixed,
        visible: true,
      },
    ];

    const links: DioramaLinkSpec[] = [
      {
        id: 'l1',
        from: { x: 195, y: 230 },
        to: { x: 320, y: 230 },
        visible: true,
        color: isFixed ? 'teal' : 'amber',
        label: `${load} Concurrent`,
        labelTone: 'neutral',
        packet: { mode: 'forward', outboundColor: '#38bdf8' },
      },
      {
        id: 'l2',
        from: { x: 430, y: 230 },
        to: { x: 560, y: 230 },
        visible: true,
        color: isFixed ? 'emerald' : 'rose',
        fault: !isFixed,
        label: isFixed ? 'Atomic + 1 Batch' : `ยิงซ้ำ ${dbQueries} รอบ!`,
        labelTone: isFixed ? 'teal' : 'fault',
        packet: { mode: 'bounce', outboundColor: isFixed ? '#34d399' : '#fb7185', returnColor: '#2dd4bf' },
      },
    ];

    return {
      scene: {
        viewBox: [38, 30, 730, 390],
        ariaLabel: 'จำลองจุดตาย Race Condition และ N+1 Query ในโค้ดที่ AI เขียน',
        nodes,
        links,
      },
      hud: [
        { label: 'DB Queries', value: `${dbQueries} ครั้ง`, tone: isFixed ? 'hit' : 'fault' },
        { label: 'เงินติดลบ', value: raceDoubleSpend, tone: isFixed ? 'hit' : 'fault' },
        { label: 'เทส 1 คน', value: 'ผ่าน (ลวงตา)', tone: isFixed ? 'hit' : 'warn' },
        { label: 'สถานะ PR', value: isFixed ? 'ผ่าน Audit' : 'ห้าม Merge', tone: isFixed ? 'hit' : 'fault' },
      ],
      captionTh: isFixed
        ? `แก้ด้วย Atomic Conditional UPDATE (WHERE balance >= amount) และดึงข้อมูลแบบ JOIN/WHERE IN เหลือแค่ 2 Queries ปลอดภัยแม้ยิงพร้อมกัน ${load} คน!`
        : `โค้ด AI ผ่านเทส 1 คนสบายๆ แต่พอเจอโหลด ${load} คนพร้อมกัน Check-Then-Act ทำให้ถอนเงินซ้ำติดลบ แถมลูป await ยิง DB ระเบิดเป็น ${dbQueries} Queries!`,
      codeSnippet: {
        language: 'sql',
        caption: 'เปลี่ยน Check-Then-Act เป็น Atomic UPDATE และแก้ N+1 ด้วย Batch Query',
        code: `-- แก้ Race Condition: เช็กและตัดยอดในคำสั่งเดียวแบบ Atomic
UPDATE wallets SET balance = balance - $1
WHERE user_id = $2 AND balance >= $1
RETURNING balance;`,
      },
    };
  }

  if (mode === 'idor_security') {
    const nodes: DioramaNodeSpec[] = [
      {
        id: 'attacker',
        x: 135,
        y: 230,
        kind: 'laptop',
        color: 'amber',
        label: 'User #101',
        sublabel: 'แก้ URL เป็น /orders/102',
        badge: 'ID Tamper',
        badgeTone: 'amber',
        visible: true,
      },
      {
        id: 'api',
        x: 375,
        y: 230,
        kind: 'shield',
        color: isFixed ? 'emerald' : 'rose',
        label: isFixed ? 'AuthZ Ownership' : 'AI Endpoint (IDOR!)',
        sublabel: isFixed ? 'ตรวจ userId === ownerId' : 'เช็กแค่ login ไม่เช็กเจ้าของ!',
        badge: isFixed ? '403 Forbidden' : '200 LEAK!',
        badgeTone: isFixed ? 'teal' : 'fault',
        fault: !isFixed,
        visible: true,
      },
      {
        id: 'db',
        x: 615,
        y: 230,
        kind: 'doc',
        color: isFixed ? 'teal' : 'rose',
        label: 'Order #102',
        sublabel: 'ข้อมูลส่วนตัวของ User #102',
        badge: isFixed ? 'Protected' : 'รั่วไหล!',
        badgeTone: isFixed ? 'teal' : 'fault',
        metaSlots: ['Owner102', 'Addr...', 'Card***'],
        fault: !isFixed,
        visible: true,
      },
    ];

    const links: DioramaLinkSpec[] = [
      {
        id: 'l1',
        from: { x: 195, y: 230 },
        to: { x: 325, y: 230 },
        visible: true,
        color: 'amber',
        label: 'GET /orders/102',
        labelTone: 'amber',
        packet: { mode: 'forward', outboundColor: '#f59e0b' },
      },
      {
        id: 'l2',
        from: { x: 425, y: 230 },
        to: { x: 555, y: 230 },
        visible: true,
        color: isFixed ? 'emerald' : 'rose',
        dashed: isFixed,
        fault: !isFixed,
        label: isFixed ? 'บล็อกสิทธิ์ทัน!' : 'ส่งของคนอื่นกลับ!',
        labelTone: isFixed ? 'teal' : 'fault',
        packet: !isFixed ? { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185' } : { mode: 'none' },
      },
    ];

    return {
      scene: {
        viewBox: [38, 30, 730, 390],
        ariaLabel: 'จำลองช่องโหว่ IDOR ในโค้ด API ที่ AI เจนโดยลืมเช็ก Ownership',
        nodes,
        links,
      },
      hud: [
        { label: 'AuthN Login', value: 'ผ่าน', tone: 'flow' },
        { label: 'AuthZ Owner', value: isFixed ? 'ตรวจเข้ม' : 'ลืมเช็ก!', tone: isFixed ? 'hit' : 'fault' },
        { label: 'ข้อมูลลูกค้า', value: isFixed ? 'ปลอดภัย' : 'รั่วไหล!', tone: isFixed ? 'hit' : 'fault' },
        { label: 'สถานะ PR', value: isFixed ? 'ผ่าน Audit' : 'Critical!', tone: isFixed ? 'hit' : 'fault' },
      ],
      captionTh: isFixed
        ? `บังคับเงื่อนไข WHERE id = $orderId AND user_id = $sessionUserId เสมอ ทำให้เปลี่ยนเลข ID แค่ไหนก็ดูข้อมูลคนอื่นไม่ได้!`
        : `จุดตายคลาสสิกของโค้ด AI: ใส่ middleware เช็กว่า login แล้ว แต่ดึงข้อมูลด้วย findById(req.params.id) ตรงๆ ใครเปลี่ยนเลข ID ก็เห็นใบเสร็จคนอื่นทันที!`,
      codeSnippet: {
        language: 'ts',
        caption: 'บังคับ Scope ด้วย session.userId ใน Query เสมอ (กัน IDOR)',
        code: `// ผิด (AI ชอบเขียน): const order = await db.orders.findById(req.params.id);
// ถูก: ล็อกเจ้าของด้วย userId จาก Session ฝั่ง Server เสมอ
const order = await db.orders.findFirst({
  where: { id: req.params.id, userId: req.session.userId },
});
if (!order) return res.status(404).end();`,
      },
    };
  }

  if (mode === 'swallowed_hallucinated') {
    const nodes: DioramaNodeSpec[] = [
      {
        id: 'code',
        x: 145,
        y: 230,
        kind: 'doc',
        color: isFixed ? 'teal' : 'rose',
        label: isFixed ? 'Strict Error + Docs' : 'AI Try-Catch หลอน',
        sublabel: isFixed ? 'Log + Re-throw + API จริง' : 'catch { return [] } + API ปลอม',
        badge: isFixed ? 'Verified' : 'Silent Fail!',
        badgeTone: isFixed ? 'teal' : 'fault',
        metaSlots: isFixed ? ['throw e', 'SDK v4', 'Typed✓'] : ['catch{}', 'fakeOpt', 'return[]'],
        fault: !isFixed,
        visible: true,
      },
      {
        id: 'runtime',
        x: 385,
        y: 230,
        kind: 'server',
        color: isFixed ? 'emerald' : 'amber',
        label: 'App Runtime',
        sublabel: isFixed ? 'แจ้ง 500 + Alert ชัดเจน' : 'ตอบ 200 OK ทั้งที่พังเงียบ!',
        badge: isFixed ? 'Alerted' : '200 OK (ลวง)',
        badgeTone: isFixed ? 'teal' : 'fault',
        fault: !isFixed,
        visible: true,
      },
      {
        id: 'ops',
        x: 615,
        y: 230,
        kind: 'tower',
        color: isFixed ? 'teal' : 'rose',
        label: 'Observability',
        sublabel: isFixed ? 'เห็น Stack Trace ใน 10 วิ' : 'กราฟเขียวแต่ลูกค้าของหาย!',
        badge: isFixed ? 'Trace OK' : 'ตาบอด!',
        badgeTone: isFixed ? 'teal' : 'fault',
        fault: !isFixed,
        visible: true,
      },
    ];

    const links: DioramaLinkSpec[] = [
      {
        id: 'l1',
        from: { x: 205, y: 230 },
        to: { x: 330, y: 230 },
        visible: true,
        color: isFixed ? 'teal' : 'rose',
        fault: !isFixed,
        label: isFixed ? 'Structured Err' : 'กลืน Error หาย!',
        labelTone: isFixed ? 'teal' : 'fault',
        packet: { mode: 'forward', outboundColor: isFixed ? '#2dd4bf' : '#fb7185' },
      },
      {
        id: 'l2',
        from: { x: 440, y: 230 },
        to: { x: 560, y: 230 },
        visible: true,
        color: isFixed ? 'emerald' : 'rose',
        dashed: !isFixed,
        fault: !isFixed,
        label: isFixed ? 'Alert ทีมทัน' : 'เงียบกริบ',
        labelTone: isFixed ? 'teal' : 'fault',
      },
    ];

    return {
      scene: {
        viewBox: [38, 30, 730, 390],
        ariaLabel: 'จำลองอาการ Swallowed Errors และ Hallucinated APIs ในโค้ด AI',
        nodes,
        links,
      },
      hud: [
        { label: 'Error Log', value: isFixed ? 'ครบ + Alert' : 'หายเงียบ!', tone: isFixed ? 'hit' : 'fault' },
        { label: 'API ที่เรียก', value: isFixed ? 'ตรง Docs จริง' : 'หลอน/เก่า!', tone: isFixed ? 'hit' : 'fault' },
        { label: 'เวลาจับบั๊ก', value: isFixed ? '< 1 นาที' : '3 วัน (ลูกค้าแจ้ง)', tone: isFixed ? 'hit' : 'fault' },
        { label: 'สถานะ PR', value: isFixed ? 'ผ่าน Audit' : 'ห้าม Merge', tone: isFixed ? 'hit' : 'fault' },
      ],
      captionTh: isFixed
        ? `ตรวจชื่อเมธอด/แพ็กเกจกับ Docs เวอร์ชันจริง ห้ามกลืน Error เปล่าๆ และส่ง Log/Status Code ถูกต้องเพื่อให้ระบบแจ้งเตือนทันทีที่พัง!`
        : `AI ชอบห่อ try/catch แล้ว return null หรือ [] เพื่อให้โค้ด 'ดูไม่แครช' แถมบางทีแต่ง option ของไลบรารีขึ้นมาเอง ทำให้พังเงียบๆ โดยที่กราฟ Monitoring ยังเขียว!`,
      codeSnippet: {
        language: 'ts',
        caption: 'ห้ามกลืน Error เงียบๆ และเช็กเวอร์ชันไลบรารีจริงเสมอ',
        code: `// ผิด: catch (err) { return []; } // กลืนพังเงียบ!
// ถูก: log บริบทให้ครบแล้วส่งต่อ Error หรือคืน 5xx ที่ชัดเจน
try {
  return await paymentSdk.charges.create(payload);
} catch (err) {
  logger.error({ err, orderId }, 'charge_failed');
  throw err;
}`,
      },
    };
  }

  // over_mocked
  const nodes: DioramaNodeSpec[] = [
    {
      id: 'test',
      x: 145,
      y: 230,
      kind: 'doc',
      color: isFixed ? 'teal' : 'amber',
      label: isFixed ? 'Behavior Test' : 'Over-Mocked Test',
      sublabel: isFixed ? 'เทสกับ DB/Contract จริง' : 'Mock ทุกฟังก์ชันรวมถึง logic!',
      badge: isFixed ? 'จับบั๊กจริง' : 'เขียวปลอม!',
      badgeTone: isFixed ? 'teal' : 'fault',
      metaSlots: isFixed ? ['RealDB', 'Assert', 'Edge✓'] : ['mockFn', 'expect', 'PASS!'],
      fault: !isFixed,
      visible: true,
    },
    {
      id: 'ci',
      x: 385,
      y: 230,
      kind: 'shield',
      color: isFixed ? 'emerald' : 'amber',
      label: 'Test Runner',
      sublabel: isFixed ? 'แดงทันทีเมื่อ SQL ผิด' : '100% Pass (เทสแค่ Mock!)',
      badge: isFixed ? 'Real Signal' : 'False Green',
      badgeTone: isFixed ? 'teal' : 'amber',
      fault: !isFixed,
      visible: true,
    },
    {
      id: 'prod',
      x: 615,
      y: 230,
      kind: 'server',
      color: isFixed ? 'emerald' : 'rose',
      label: 'Production',
      sublabel: isFixed ? 'รันจริงผ่านฉลุย' : 'พังตั้งแต่ Request แรก!',
      badge: isFixed ? 'Healthy' : 'CRASH 500!',
      badgeTone: isFixed ? 'teal' : 'fault',
      fault: !isFixed,
      visible: true,
    },
  ];

  const links: DioramaLinkSpec[] = [
    {
      id: 'l1',
      from: { x: 205, y: 230 },
      to: { x: 335, y: 230 },
      visible: true,
      color: isFixed ? 'teal' : 'amber',
      label: isFixed ? 'Real Contract' : 'Stub 100%',
      labelTone: isFixed ? 'teal' : 'amber',
      packet: { mode: 'forward', outboundColor: isFixed ? '#2dd4bf' : '#f59e0b' },
    },
    {
      id: 'l2',
      from: { x: 435, y: 230 },
      to: { x: 560, y: 230 },
      visible: true,
      color: isFixed ? 'emerald' : 'rose',
      fault: !isFixed,
      label: isFixed ? 'มั่นใจก่อนปล่อย' : 'หลุดพัง Prod!',
      labelTone: isFixed ? 'teal' : 'fault',
      packet: { mode: 'forward', outboundColor: isFixed ? '#34d399' : '#fb7185' },
    },
  ];

  return {
    scene: {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'จำลองกับดัก Over-Mocked Tests ที่เทสเขียวปลอมแต่พังบน Production',
      nodes,
      links,
    },
    hud: [
      { label: 'Coverage', value: isFixed ? '88% จริง' : '100% ปลอม', tone: isFixed ? 'hit' : 'warn' },
      { label: 'จับ SQL ผิด', value: isFixed ? 'จับได้' : 'หลุด 100%', tone: isFixed ? 'hit' : 'fault' },
      { label: 'Production', value: isFixed ? 'ปลอดภัย' : 'พังทันที!', tone: isFixed ? 'hit' : 'fault' },
      { label: 'สถานะ PR', value: isFixed ? 'ผ่าน Audit' : 'ห้าม Merge', tone: isFixed ? 'hit' : 'fault' },
    ],
    captionTh: isFixed
      ? `เทสพฤติกรรมจริงกับ Test DB / Contract และเช็กทั้ง 6 จุดตาย (Race, N+1, IDOR, Error, API, Mock) ก่อนกด Approve PR ทุกครั้ง!`
      : `AI ชอบเอาใจให้เทสผ่านด้วยการ Mock Database และ Service ทั้งหมด ผลคือเทสเขียว 100% แต่แค่ทดสอบว่า "Mock คืนค่าที่ตัวเองเพิ่งตั้งไว้" พอขึ้น Prod พังทันที!`,
    codeSnippet: {
      language: 'ts',
      caption: 'จับผิด Over-Mocked Test: อย่า Mock สิ่งที่กำลังจะทดสอบ!',
      code: `// แดง! เทสแค่ mock ที่ตัวเองตั้งไว้ (ต่อให้ SQL พัง เทสนี้ก็ยังผ่าน)
vi.spyOn(repo, 'createOrder').mockResolvedValue({ id: '1' });
expect(await repo.createOrder()).toEqual({ id: '1' });
// แก้: ใช้ Integration Test ยิงเข้า Test DB จริงและตรวจแถวใน DB!`,
    },
  };
}
