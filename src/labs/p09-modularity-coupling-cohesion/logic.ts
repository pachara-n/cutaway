import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';
import type { DioramaSceneSpec } from '@/components/diorama/types';

export type ModularityMode =
  | 'tight_coupling'
  | 'wrong_abstraction'
  | 'high_cohesion'
  | 'dependency_inversion';

export interface ModularitySimParams {
  mode: ModularityMode;
  sliderValue: number; // Number of features / callers (2..10)
  toggleOn: boolean; // Toggle: Simulate requirement change!
  stepIdx: number;
}

export function simulateModularity({
  mode,
  sliderValue,
  toggleOn: changeTriggered,
}: ModularitySimParams): StudioSimOutput {
  const callers = Math.max(2, Math.min(10, sliderValue || 4));

  if (mode === 'tight_coupling') {
    const affectedFiles = changeTriggered ? callers * 2 + 2 : callers;
    const scene: DioramaSceneSpec = {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพโค้ดที่ Coupling แน่นและ Cohesion ต่ำ แก้ 1 จุดลามพังทั้งระบบ',
      nodes: [
        {
          id: 'god',
          x: 155,
          y: 230,
          kind: 'doc',
          color: 'rose',
          label: 'OrderHelper (God File)',
          sublabel: 'ปน SQL + Email + Stripe',
          badge: changeTriggered ? 'แก้ Stripe -> ลามพัง!' : 'Cohesion ต่ำมาก',
          badgeTone: 'fault',
          metaSlots: ['SQL+MAIL', 'STRIPE'],
          visible: true,
          fault: true,
        },
        {
          id: 'billing',
          x: 430,
          y: 135,
          kind: 'server',
          color: changeTriggered ? 'rose' : 'amber',
          label: 'Billing Module',
          sublabel: 'ล้วงไส้ใน OrderHelper',
          badge: changeTriggered ? 'พังตาม!' : 'Tightly Coupled',
          badgeTone: changeTriggered ? 'fault' : 'amber',
          visible: true,
          fault: changeTriggered,
        },
        {
          id: 'shipping',
          x: 430,
          y: 320,
          kind: 'server',
          color: changeTriggered ? 'rose' : 'amber',
          label: 'Shipping Module',
          sublabel: 'แอบแก้ field ภายในตรงๆ',
          badge: changeTriggered ? 'พังตาม!' : 'Tightly Coupled',
          badgeTone: changeTriggered ? 'fault' : 'amber',
          visible: true,
          fault: changeTriggered,
        },
        {
          id: 'db',
          x: 665,
          y: 230,
          kind: 'database',
          color: changeTriggered ? 'rose' : 'slate',
          label: 'Shared Schema',
          sublabel: `กระทบ ${affectedFiles} ไฟล์!`,
          badge: changeTriggered ? 'Shotgun Surgery!' : 'ผูกติดทุกจุด',
          badgeTone: changeTriggered ? 'fault' : 'neutral',
          visible: true,
          fault: changeTriggered,
        },
      ],
      links: [
        {
          id: 'g-b',
          from: { x: 218, y: 205 },
          to: { x: 368, y: 145 },
          visible: true,
          color: 'rose',
          label: 'ผูกไส้ในกันแน่น',
          labelTone: 'fault',
          fault: true,
          packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185' },
        },
        {
          id: 'g-s',
          from: { x: 218, y: 255 },
          to: { x: 368, y: 310 },
          visible: true,
          color: 'rose',
          label: 'Shared Mutable State',
          labelTone: 'fault',
          fault: true,
          packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fb7185' },
        },
        {
          id: 'b-s',
          from: { x: 430, y: 182 },
          to: { x: 430, y: 270 },
          visible: true,
          color: 'rose',
          dashed: true,
          label: 'พันกันมั่ว',
          labelTone: 'fault',
          fault: true,
          packet: { mode: 'bounce', outboundColor: '#fb7185' },
        },
        {
          id: 'b-db',
          from: { x: 492, y: 150 },
          to: { x: 602, y: 212 },
          visible: true,
          color: changeTriggered ? 'rose' : 'amber',
          fault: changeTriggered,
          packet: { mode: 'forward', outboundColor: '#fb7185' },
        },
        {
          id: 's-db',
          from: { x: 492, y: 305 },
          to: { x: 602, y: 248 },
          visible: true,
          color: changeTriggered ? 'rose' : 'amber',
          fault: changeTriggered,
          packet: { mode: 'forward', outboundColor: '#fb7185' },
        },
      ],
    };

    return {
      scene,
      hud: [
        { label: 'ไฟล์ที่กระทบ', value: `${affectedFiles} ไฟล์!`, tone: 'fault' },
        { label: 'Coupling', value: 'สูง (พันกัน)', tone: 'fault' },
        { label: 'Cohesion', value: 'ต่ำ (ปนกัน)', tone: 'fault' },
        { label: 'ผลเมื่อแก้', value: 'แก้ 1 พังหลายจุด', tone: 'fault' },
      ],
      captionTh: changeTriggered
        ? `Shotgun Surgery: เพราะจับ SQL, อีเมล และ Stripe ยัดรวมในไฟล์เดียวแล้วให้โมดูลอื่นล้วงไส้ในตรงๆ แค่แก้เงื่อนไขจ่ายเงินเรื่องเดียวก็ลามกระทบถึง ${affectedFiles} ไฟล์!`
        : 'Tight Coupling + Low Cohesion: โค้ดที่ไม่เกี่ยวกันมาอยู่รวมกัน แต่โค้ดที่ต้องแก้พร้อมกันกลับกระจัดกระจาย ลองกดสวิตช์ "จำลองโจทย์เปลี่ยน" ดูผลกระทบ!',
      codeSnippet: {
        language: 'ts',
        caption: 'Low Cohesion + Tight Coupling: ยัดทุกเรื่องลงฟังก์ชันเดียวแล้วล้วงข้ามโมดูล',
        code: `// แก้กฎส่งอีเมลทีไร เสี่ยงทำโค้ดตัดบัตรและจัดส่งพังตาม!
export async function processEverything(order: any) {
  await stripe.charges.create({ amount: order.total });
  order._internalFlag = true; // Shipping แอบมาอ่านตัวแปรนี้!
  await smtp.send(order.email, 'Paid!');
}`,
      },
    };
  }

  if (mode === 'wrong_abstraction') {
    const flagCount = callers + (changeTriggered ? 3 : 1);
    const scene: DioramaSceneSpec = {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพกับดัก Wrong Abstraction ที่รีบยุบโค้ดก่อน Rule of Three จนเต็มไปด้วย if-else flags',
      nodes: [
        {
          id: 'c1',
          x: 120,
          y: 145,
          kind: 'doc',
          color: 'amber',
          label: 'หน้าใบเสร็จ (PDF)',
          sublabel: 'isPdf=true, skipVat=false',
          badge: 'ส่ง Flag #1',
          badgeTone: 'amber',
          visible: true,
        },
        {
          id: 'c2',
          x: 120,
          y: 315,
          kind: 'doc',
          color: 'amber',
          label: 'หน้าคืนสินค้า (Refund)',
          sublabel: 'isRefund=true, legacy=true',
          badge: 'ส่ง Flag #2',
          badgeTone: 'amber',
          visible: true,
        },
        {
          id: 'shared',
          x: 415,
          y: 230,
          kind: 'cpu',
          color: 'rose',
          label: 'GenericCalc() ยัดรวม',
          sublabel: `มี boolean flag ${flagCount} ตัว!`,
          badge: 'Wrong Abstraction!',
          badgeTone: 'fault',
          metaSlots: [`FLAGS:${flagCount}`, 'IF/ELSE!'],
          visible: true,
          fault: true,
        },
        {
          id: 'bugs',
          x: 670,
          y: 230,
          kind: 'stack',
          color: 'rose',
          label: 'เคสประหลาดที่คาดไม่ถึง',
          sublabel: `${Math.pow(2, Math.min(6, flagCount))} ทางแยกที่เป็นไปได้!`,
          badge: 'แก้ยากกว่าก๊อป!',
          badgeTone: 'fault',
          metaSlots: ['if(a&!b)', 'BUG!'],
          visible: true,
          fault: true,
        },
      ],
      links: [
        {
          id: 'c1-s',
          from: { x: 182, y: 158 },
          to: { x: 352, y: 215 },
          visible: true,
          color: 'amber',
          label: 'ยัดเงื่อนไขเพิ่ม',
          labelTone: 'amber',
          packet: { mode: 'forward', outboundColor: '#fbbf24' },
        },
        {
          id: 'c2-s',
          from: { x: 182, y: 302 },
          to: { x: 352, y: 245 },
          visible: true,
          color: 'rose',
          label: 'ยัดเงื่อนไขพิเศษอีก!',
          labelTone: 'fault',
          fault: true,
          packet: { mode: 'forward', outboundColor: '#fb7185' },
        },
        {
          id: 's-b',
          from: { x: 478, y: 230 },
          to: { x: 608, y: 230 },
          visible: true,
          color: 'rose',
          label: 'if ซ้อน 5 ชั้น',
          labelTone: 'fault',
          fault: true,
          packet: { mode: 'forward', outboundColor: '#fb7185' },
        },
      ],
    };

    return {
      scene,
      hud: [
        { label: 'จำนวน Flags', value: `${flagCount} ตัว!`, tone: 'fault' },
        { label: 'สาเหตุ', value: 'รีบ DRY เกินไป', tone: 'fault' },
        { label: 'ความซับซ้อน', value: 'if ซ้อนพังง่าย', tone: 'fault' },
        { label: 'ทางแก้ที่ดี', value: 'Inline แยกกลับ', tone: 'warn' },
      ],
      captionTh: `Wrong Abstraction (Premature DRY): เห็นโค้ดหน้าตาคล้ายกันแค่ 2 ที่เลยรีบยุบเป็นฟังก์ชันกลาง พอบิสซิเนสเปลี่ยนก็ยัด boolean flag เพิ่มไป ${flagCount} ตัวจนอ่านไม่รู้เรื่อง — จำไว้: "โค้ดซ้ำเล็กน้อยถูกกว่าการรวบผิดที่ (Wrong Abstraction) เสมอ!"`,
      codeSnippet: {
        language: 'ts',
        caption: 'กลิ่น Wrong Abstraction: พารามิเตอร์เต็มไปด้วยธง boolean เพื่อเอาใจทุกผู้เรียก',
        code: `// อย่ารีบ DRY ก่อนครบ Rule of Three ถ้าพฤติกรรมเริ่มแยกทางกัน!
function calcTotal(items, isRefund, isB2B, skipVat, useLegacyRounding) {
  if (isRefund && !useLegacyRounding) { ... } // ยิ่งแก้ยิ่งพัง!
}`,
      },
    };
  }

  if (mode === 'high_cohesion') {
    const affectedFiles = 1;
    const scene: DioramaSceneSpec = {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพ High Cohesion + Loose Coupling ที่จัดกลุ่มโค้ดตามเหตุผลของการเปลี่ยนแปลง',
      nodes: [
        {
          id: 'checkout',
          x: 130,
          y: 230,
          kind: 'server',
          color: 'blue',
          label: 'Checkout Flow',
          sublabel: 'เรียกผ่าน Public API เท่านั้น',
          badge: 'ไม่สนไส้ใน',
          badgeTone: 'neutral',
          visible: true,
        },
        {
          id: 'pay',
          x: 410,
          y: 135,
          kind: 'shield',
          color: 'teal',
          label: 'Payment Module',
          sublabel: 'รวมทุกเรื่องจ่ายเงินไว้ที่นี่',
          badge: changeTriggered ? 'แก้จุดเดียวจบ!' : 'High Cohesion',
          badgeTone: 'teal',
          metaSlots: ['charge()', 'refund()'],
          visible: true,
          highlight: changeTriggered,
        },
        {
          id: 'notify',
          x: 410,
          y: 320,
          kind: 'queue',
          color: 'emerald',
          label: 'Notification Module',
          sublabel: 'รับ event แล้วส่งเมลเอง',
          badge: 'ไม่กระทบเลย',
          badgeTone: 'teal',
          metaSlots: ['onPaid()', 'EMAIL'],
          visible: true,
        },
        {
          id: 'result',
          x: 670,
          y: 230,
          kind: 'database',
          color: 'emerald',
          label: 'ขอบเขตชัดเจน',
          sublabel: 'แก้ 1 โมดูล ไม่ลามที่อื่น',
          badge: `กระทบแค่ ${affectedFiles} โมดูล!`,
          badgeTone: 'teal',
          visible: true,
          highlight: true,
        },
      ],
      links: [
        {
          id: 'c-p',
          from: { x: 192, y: 205 },
          to: { x: 348, y: 145 },
          visible: true,
          color: 'teal',
          label: 'pay.charge(orderId)',
          labelTone: 'teal',
          packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399' },
        },
        {
          id: 'c-n',
          from: { x: 192, y: 255 },
          to: { x: 348, y: 310 },
          visible: true,
          color: 'emerald',
          label: 'emit(OrderPaid)',
          labelTone: 'teal',
          packet: { mode: 'forward', outboundColor: '#34d399' },
        },
        {
          id: 'p-r',
          from: { x: 472, y: 150 },
          to: { x: 608, y: 212 },
          visible: true,
          color: 'teal',
          label: 'ซ่อนรายละเอียดข้างใน',
          labelTone: 'teal',
          packet: { mode: 'forward', outboundColor: '#2dd4bf' },
        },
      ],
    };

    return {
      scene,
      hud: [
        { label: 'โมดูลที่แก้', value: `${affectedFiles} โมดูล`, tone: 'hit' },
        { label: 'Coupling', value: 'หลวม (Loose)', tone: 'hit' },
        { label: 'Cohesion', value: 'สูง (High)', tone: 'hit' },
        { label: 'หลักยึด', value: 'Rule of Three', tone: 'hit' },
      ],
      captionTh: 'High Cohesion + Loose Coupling: เอาสิ่งที่ "เปลี่ยนด้วยเหตุผลเดียวกัน" มาอยู่บ้านเดียวกัน และสื่อสารข้ามบ้านผ่านสัญญา (Interface/Event) ที่แคบและชัด — แก้กฎการจ่ายเงินก็แตะแค่ Payment Module ที่เดียว!',
      codeSnippet: {
        language: 'ts',
        caption: 'ซ่อนไส้ใน (Information Hiding) และเปิดเฉพาะ Contract ที่จำเป็น',
        code: `// Payment Module ซ่อนรายละเอียด Stripe/PromptPay ไว้ข้างใน
export interface PaymentService {
  charge(input: { orderId: string; amountThb: number }): Promise<Receipt>;
}`,
      },
    };
  }

  // dependency_inversion
  const swappedToMock = changeTriggered;
  const scene: DioramaSceneSpec = {
    viewBox: [38, 30, 730, 390],
    ariaLabel: 'แผนภาพ Dependency Inversion (Ports & Adapters) ที่ทำให้สลับผู้ให้บริการหรือเขียน Unit Test ได้ง่าย',
    nodes: [
      {
        id: 'domain',
        x: 135,
        y: 230,
        kind: 'cpu',
        color: 'teal',
        label: 'Order Domain Core',
        sublabel: 'รู้จักแค่ PaymentGateway',
        badge: 'ไม่ผูกติด vendor!',
        badgeTone: 'teal',
        metaSlots: ['PURE', 'TESTABLE'],
        visible: true,
        highlight: true,
      },
      {
        id: 'port',
        x: 400,
        y: 230,
        kind: 'key',
        color: 'blue',
        label: 'Interface (Port)',
        sublabel: 'charge(amount): Promise',
        badge: 'สัญญาตรงกลาง',
        badgeTone: 'teal',
        metaSlots: ['PORT', 'CONTRACT'],
        visible: true,
      },
      {
        id: 'adapterA',
        x: 660,
        y: 145,
        kind: 'server',
        color: swappedToMock ? 'slate' : 'emerald',
        label: 'Stripe Adapter',
        sublabel: 'ใช้บน Production',
        badge: swappedToMock ? 'สลับออกได้' : 'เสียบใช้งานอยู่',
        badgeTone: swappedToMock ? 'neutral' : 'teal',
        dimmed: swappedToMock,
        visible: true,
      },
      {
        id: 'adapterB',
        x: 660,
        y: 315,
        kind: 'shield',
        color: swappedToMock ? 'teal' : 'amber',
        label: 'PromptPay / Fake Adapter',
        sublabel: swappedToMock ? 'สลับเสียบแทน 0 แก้ Core!' : 'พร้อมเสียบแทนตอนเทส',
        badge: swappedToMock ? 'สลับเข้าทันที!' : 'ปลั๊กสำรอง',
        badgeTone: swappedToMock ? 'teal' : 'amber',
        highlight: swappedToMock,
        visible: true,
      },
    ],
    links: [
      {
        id: 'd-p',
        from: { x: 198, y: 230 },
        to: { x: 338, y: 230 },
        visible: true,
        color: 'teal',
        label: 'พึ่ง Interface เท่านั้น',
        labelTone: 'teal',
        packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#38bdf8' },
      },
      {
        id: 'p-a',
        from: { x: 462, y: 205 },
        to: { x: 598, y: 155 },
        visible: true,
        color: swappedToMock ? 'slate' : 'emerald',
        dashed: swappedToMock,
        dimmed: swappedToMock,
        label: swappedToMock ? 'ถอดปลั๊ก' : 'Production',
        labelTone: swappedToMock ? 'neutral' : 'teal',
        packet: { mode: swappedToMock ? 'none' : 'bounce', outboundColor: '#34d399' },
      },
      {
        id: 'p-b',
        from: { x: 462, y: 255 },
        to: { x: 598, y: 305 },
        visible: true,
        color: swappedToMock ? 'teal' : 'amber',
        dashed: !swappedToMock,
        label: swappedToMock ? 'เสียบปลั๊กใหม่ (แก้ Core 0 บรรทัด!)' : 'Test / Vendor ใหม่',
        labelTone: swappedToMock ? 'teal' : 'amber',
        packet: { mode: swappedToMock ? 'bounce' : 'none', outboundColor: '#2dd4bf' },
      },
    ],
  };

  return {
    scene,
    hud: [
      { label: 'แก้ Core', value: '0 บรรทัด!', tone: 'hit' },
      { label: 'Adapter', value: swappedToMock ? 'Adapter ใหม่' : 'Stripe', tone: 'flow' },
      { label: 'การเขียนเทส', value: 'Fake ได้ใน 1ms', tone: 'hit' },
      { label: 'รูปแบบ', value: 'Ports/Adapters', tone: 'hit' },
    ],
    captionTh: swappedToMock
      ? 'Dependency Inversion (สลับปลั๊ก): เมื่อเปลี่ยนจาก Stripe เป็น PromptPay หรือ Fake สำหรับ Unit Test โค้ด Domain Core ไม่ต้องแก้เลยสักบรรทัด!'
      : 'Dependency Inversion: ให้ Business Logic พึ่งแค่ Interface แคบๆ (Port) ไม่ยึดติด SDK ภายนอก แต่ควรทำตรงจุดที่มีขอบเขตชัดเจน (DB/Payment/Email) ไม่ต้องสร้าง Interface ห่อทุกคลาสจนเกินจำเป็น!',
    codeSnippet: {
      language: 'ts',
      caption: 'ฉีด Adapter ผ่าน Interface (Dependency Injection) ตรงขอบเขตระบบภายนอก',
      code: `// OrderService ไม่รู้จัก Stripe SDK โดยตรง -> สลับเป็น PromptPay หรือ InMemoryFake ได้ทันที
class OrderService {
  constructor(private readonly gateway: PaymentGateway) {}
  async pay(orderId: string, amount: number) {
    return this.gateway.charge(orderId, amount);
  }
}`,
    },
  };
}
