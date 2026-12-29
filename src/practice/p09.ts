import { definePractice } from './types';

const mod = 'p09-modularity-coupling-cohesion';
const state = 'p09-state-machines-domain-modeling';
const testing = 'p09-testing-strategy-pyramid';
const calm = 'p09-resilience-timeouts-retries';

export default definePractice([
  {
    type: 'fix',
    id: 'p09-label-printer',
    titleTh: 'ระบบพิมพ์ใบปะหน้าฟื้นไม่ขึ้น',
    hookTh: 'บริการพิมพ์ใบปะหน้าพัสดุล้มมาสิบนาที ทั้งที่ซ่อมเสร็จแล้ว จะปรับร้านของเราอย่างไรให้มันกลับมาได้',
    minutes: 4,
    takeawayTh: 'การเว้นช่วงช่วยเรื่องสะดุดสั้นๆ แต่ถ้าปลายทางล้มนาน ต้องลดจำนวนครั้งที่เรียกลงด้วย และตอบลูกค้าโดยไม่ต้องรอ',
    promptTh: 'ร้านมีออเดอร์ 10 รายการต่อวินาที แต่ละรายการเรียกครั้งแรก 1 ครั้ง แล้วลองใหม่ทันทีอีก 3 ครั้ง บริการรับได้ 25 ครั้งต่อวินาที พอเปิดใหม่ก็โดน 40 แล้วล้มอีก ควรปรับอะไร',
    start: 'start',
    options: [
      { textTh: 'เพิ่มเวลารอจาก 2 เป็น 10 วินาที', step: 'longer', result: 'worse', titleTh: 'รอนานขึ้น แต่ยังเรียกเท่าเดิม', whyTh: 'บริการยังโดน 40 ครั้งต่อวินาทีจึงยังฟื้นไม่ได้ ส่วนออเดอร์หนึ่งรายการอาจค้างนานถึง 40 วินาที จากเดิม 8 วินาที', link: { lesson: calm, step: 'how-long' } },
      { textTh: 'ลองใหม่ 3 ครั้งเท่าเดิม แต่รอ 1, 2, 4 วินาที', step: 'backoff', result: 'partial', titleTh: 'ดีขึ้นถ้าล้มแป๊บเดียว', whyTh: 'การเว้นช่วงช่วยได้มากเมื่อสะดุดไม่กี่วินาที แต่ครั้งนี้ล้มสิบนาที ออเดอร์ใหม่เข้ามาเรื่อยๆ รวมแล้วจึงยังเฉลี่ย 40 ครั้งต่อวินาที', link: { lesson: calm, step: 'growing-wait' } },
      { textTh: 'ล้มติดกัน 5 ครั้ง ให้หยุดเรียก 30 วินาทีแล้วลองดูหนึ่งครั้ง', step: 'breaker', result: 'solved', titleTh: 'บริการได้พัก แล้วกลับมาได้', whyTh: 'ช่วงที่หยุด บริการแทบไม่โดนเรียก พอส่งไปลองหนึ่งครั้งแล้วสำเร็จ จึงกลับมาที่ราว 10 ครั้งต่อวินาที ระหว่างนั้นร้านรับออเดอร์ไว้ก่อน แล้วพิมพ์ใบปะหน้าตามทีหลัง', link: { lesson: calm, step: 'stop-calling' } },
      { textTh: 'เพิ่มจำนวนลองใหม่จาก 3 เป็น 6 ครั้ง', step: 'more', result: 'worse', titleTh: 'ยิ่งลอง ยิ่งซ้ำเติม', whyTh: 'หนึ่งออเดอร์กลายเป็น 7 ครั้ง รวมเป็น 70 ครั้งต่อวินาที เกินที่บริการรับได้เกือบสามเท่า', link: { lesson: calm, step: 'pile-on' } },
    ],
    story: {
      cast: {
        shop: { kind: 'server', at: [130, 200], color: 'blue', label: 'ร้านของเรา', sub: '10 ออเดอร์ต่อวินาที', what: 'แอปที่เรียกบริการพิมพ์ใบปะหน้า' },
        label: { kind: 'server', at: [590, 200], color: 'violet', label: 'บริการพิมพ์', what: 'บริการภายนอกที่พิมพ์ใบปะหน้าพัสดุ' },
        load: { kind: 'bars', at: [360, 440], color: 'blue', w: 620, max: 70, title: 'บริการโดนเรียกกี่ครั้งต่อวินาที', bars: [{ label: 'รับได้', value: 25, text: '25', tone: 'violet' }, { label: 'โดนเรียก', value: 40, text: '40', tone: 'rose' }], what: 'ถ้าแถบล่างยาวกว่าแถบบน บริการจะรับไม่ไหว' },
      },
      wires: { call: { from: 'shop', to: 'label', color: 'amber', label: 'เรียก 1 + ลองใหม่ 3' } },
      steps: {
        start: { show: ['shop', 'label', 'load'], focus: ['shop', 'label', 'load'], set: { label: { fault: true } }, wires: { call: { bad: true } }, hud: [{ label: 'หนึ่งออเดอร์', value: 'เรียก 4 ครั้ง', tone: 'bad' }] },
        longer: { like: 'start', wires: { call: { label: 'รอครั้งละ 10 วินาที' } }, hud: [{ label: 'โดนเรียก', value: '40 ต่อวินาที', tone: 'bad' }, { label: 'ออเดอร์ค้างถึง', value: '40 วินาที', tone: 'bad' }] },
        backoff: { like: 'start', wires: { call: { bad: false, label: 'รอ 1, 2, 4 วินาที' } }, set: { load: { bars: [{ label: 'รับได้', value: 25, text: '25', tone: 'violet' }, { label: 'เฉลี่ยโดนเรียก', value: 40, text: '40', tone: 'amber' }] } }, hud: [{ label: 'เฉลี่ยยังโดน', value: '40 ต่อวินาที', tone: 'warn' }] },
        breaker: {
          like: 'start', set: { label: { fault: false, badge: 'กลับมาแล้ว', badgeTone: 'emerald' }, load: { bars: [{ label: 'รับได้', value: 25, text: '25', tone: 'violet' }, { label: 'ช่วงที่หยุด', value: 0, text: 'แทบไม่โดน', tone: 'emerald' }, { label: 'หลังฟื้น', value: 10, text: '10', tone: 'emerald' }] } },
          wires: { call: { bad: false, color: 'emerald', label: 'พัก 30 วินาที แล้วลอง 1 ครั้ง' } }, hud: [{ label: 'หลังฟื้น', value: '10 ต่อวินาที', tone: 'good' }],
        },
        more: { like: 'start', wires: { call: { label: 'เรียก 1 + ลองใหม่ 6' } }, set: { load: { bars: [{ label: 'รับได้', value: 25, text: '25', tone: 'violet' }, { label: 'โดนเรียก', value: 70, text: '70', tone: 'rose' }] } }, hud: [{ label: 'หนึ่งออเดอร์', value: 'เรียก 7 ครั้ง', tone: 'bad' }] },
      },
    },
  },
  {
    type: 'spot',
    id: 'p09-parcel-goes-back',
    titleTh: 'พัสดุที่ส่งถึงแล้วเดินถอยหลัง',
    hookTh: 'ลูกค้าได้ของแล้ว แต่หน้าติดตามกลับไปขึ้นว่ากำลังส่ง บรรทัดไหนยอมให้เกิด',
    minutes: 3,
    takeawayTh: 'ค่าที่สะกดถูกยังไม่พอ ต้องดูด้วยว่าจากสถานะปัจจุบันไปทางนั้นได้ไหม เพราะข้อความเก่าอาจมาถึงทีหลัง',
    promptTh: 'คนขับสแกนพัสดุตอน 10:00 แต่มือถือไม่มีสัญญาณ ข้อมูลจึงมาถึงตอน 14:05 หลังส่งของเสร็จแล้ว แตะบรรทัดที่ทำให้สถานะถอยหลัง',
    hintTh: 'หาบรรทัดที่เปลี่ยนข้อมูล แล้วถามว่ามันได้ดูสถานะเดิมก่อนไหม',
    start: 'broken',
    targets: [
      { pick: 'code.3', titleTh: 'ใช่ บรรทัดนี้เปลี่ยนโดยไม่ดูสถานะเดิม', whyTh: 'พัสดุเป็น delivered แล้ว แต่ถูกเขียนทับด้วย shipping ที่มาช้า ให้เปิดตารางดูก่อนว่าจาก delivered ไป shipping ได้ไหม เมื่อไม่มีทางนี้ก็ไม่เปลี่ยน', step: 'fixed', link: { lesson: state, step: 'rules' } },
    ],
    misses: {
      'code.0': 'การอ่านพัสดุขึ้นมาก่อนถูกแล้ว เราต้องใช้สถานะเดิมมาเทียบ เพียงแต่ยังไม่มีบรรทัดไหนเอาไปใช้',
      'code.1': 'การรับสถานะจากเครื่องสแกนเป็นเรื่องปกติ คนขับสแกนจริง เพียงแต่ข้อมูลมาถึงช้า',
      'code.2': 'บรรทัดนี้กันคำที่ไม่รู้จักได้ดี แต่ shipping เป็นคำที่ถูกต้อง จึงผ่านไปได้ มันยังไม่ได้ถามว่ามาจากสถานะไหน',
      'code.4': 'บรรทัดนี้บันทึกตามที่ได้รับมา สถานะผิดตั้งแต่บรรทัดก่อนหน้าแล้ว',
      scans: 'ข้อความมาช้าเป็นเรื่องที่เกิดได้เสมอ เราห้ามไม่ให้สัญญาณขาดไม่ได้ จึงต้องแก้ที่โค้ดรับข้อความ',
      track: 'หน้านี้แสดงตามที่บันทึกไว้ ต้นเหตุอยู่ในโค้ดที่บันทึก',
    },
    story: {
      cast: {
        scans: { kind: 'table', at: [230, 130], color: 'amber', title: 'ข้อความที่มาถึง', cols: ['มาถึง', 'สแกนเมื่อ', 'สถานะ'], rows: [['14:00', '14:00', 'delivered'], ['14:05', '10:00', 'shipping']], hot: [1], w: 370, what: 'ข้อความจากเครื่องสแกน เรียงตามเวลาที่มาถึง' },
        track: { kind: 'screen', at: [580, 130], color: 'rose', title: 'หน้าติดตามพัสดุ', lines: ['กำลังส่ง'], bad: [0], w: 190, what: 'สิ่งที่ลูกค้าเห็น ทั้งที่ได้ของแล้ว' },
        code: { kind: 'code', at: [360, 390], color: 'violet', title: 'โค้ดรับข้อความสแกน', w: 620, lines: ['const parcel = await db.parcels.find(scan.parcelId)', 'const next = scan.status', 'if (!knownStatuses.includes(next)) return', 'parcel.status = next', 'await db.parcels.save(parcel)'], what: 'โค้ดที่ทำงานทุกครั้งที่มีข้อความสแกนเข้ามา' },
      },
      steps: {
        broken: { show: ['scans', 'track', 'code'], focus: ['scans', 'track', 'code'] },
        fixed: { show: ['scans', 'track', 'code'], focus: ['track', 'code'], set: { track: { color: 'emerald', lines: ['ส่งถึงแล้ว'], bad: [], hot: [0] }, code: { lines: ['const parcel = await db.parcels.find(scan.parcelId)', 'const next = scan.status', 'if (!knownStatuses.includes(next)) return', 'if (!allowed[parcel.status].includes(next)) return', 'parcel.status = next', 'await db.parcels.save(parcel)'], hot: [3] } } },
      },
    },
  },
  {
    type: 'quiz',
    id: 'p09-code-review-day',
    titleTh: 'ห้าเรื่องจากวันรีวิวโค้ด',
    hookTh: 'เลือกแบบการทดสอบ จัดไฟล์ และตัดสินใจว่าควรรวมโค้ดซ้ำไหม',
    minutes: 4,
    takeawayTh: 'ถามสองข้อก่อนตัดสินใจ คือ ถ้าเรื่องนี้เปลี่ยนต้องแก้กี่ที่ และถ้ามันพังเราจะรู้จากตรงไหน',
    questions: [
      { askTh: 'ฟังก์ชันคิดค่าปรับห้องสมุด วันละ 5 บาท แต่ไม่เกิน 100 บาท ควรทดสอบแบบไหนเป็นหลัก', choices: ['E2E เปิดเว็บแล้วยืมคืนหนังสือจริง', 'Unit ลองค่าใกล้จุดที่ครบ 100 บาท', 'Integration ต่อกับฐานข้อมูลหนังสือ'], answer: 1, whyTh: 'เป็นการคิดเลขล้วนๆ Unit จึงเร็วและชี้จุดผิดได้ตรง ลอง 19, 20 และ 21 วัน เพราะครบ 100 บาทที่ 20 วัน', link: { lesson: testing, step: 'unit' } },
      { askTh: 'เปลี่ยนผู้ให้บริการอีเมลแล้วต้องแก้ 12 ไฟล์ เพราะทุกไฟล์เรียกคำสั่งของเจ้าเดิมโดยตรง ควรจัดโค้ดอย่างไร', choices: ['คัดลอกโค้ดส่งอีเมลไปไว้ครบทุกไฟล์', 'ย้ายทั้ง 12 ไฟล์มารวมเป็นไฟล์เดียว', 'เขียนคอมเมนต์เตือนไว้ในทุกไฟล์', 'ให้ทุกไฟล์เรียก sendEmail() ของเราเอง'], answer: 3, whyTh: 'เมื่อรู้จักเจ้าเดิมแค่ไฟล์เดียว การเปลี่ยนก็จบในไฟล์นั้น ส่วนการรวมทั้ง 12 ไฟล์จะเอาเรื่องที่ไม่เกี่ยวกันมากองรวมกัน', link: { lesson: mod, step: 'small-door' } },
      { askTh: 'ทดสอบว่าคูปองหมดอายุทำงานถูกไหม แต่ฟังก์ชันอ่านเวลาปัจจุบันเองข้างใน จึงได้ผลต่างกันทุกวัน ควรแก้อย่างไร', choices: ['ส่งเวลาปัจจุบันเข้ามาเป็นพารามิเตอร์', 'รันการทดสอบเฉพาะก่อนวันหมดอายุ', 'ตั้งวันหมดอายุของคูปองให้ไกลมากๆ'], answer: 0, whyTh: 'พอคนเรียกเป็นผู้ส่งเวลาเข้ามา การทดสอบก็เลือกได้ทั้งก่อนและหลังหมดอายุ และได้ผลเหมือนเดิมทุกครั้ง', link: { lesson: mod, step: 'pass-in' } },
      { askTh: 'ตารางงานซ่อมมีช่อง isAssigned, isDone, isRejected แล้วพบงานที่เสร็จและถูกปฏิเสธพร้อมกัน ควรเริ่มแก้ที่ไหน', choices: ['เพิ่มช่อง isValid ไว้บอกว่าแถวไหนถูก', 'ซ่อนงานที่ข้อมูลขัดกันจากหน้าจอ', 'รวมเป็น status ช่องเดียวที่มีค่าเดียว', 'เปลี่ยนค่า true, false เป็นเลข 1 กับ 0'], answer: 2, whyTh: 'ช่องเดียวเก็บได้ทีละค่า จึงเสร็จและถูกปฏิเสธพร้อมกันไม่ได้ การเพิ่มช่องมีแต่ทำให้จำนวนแบบที่ขัดกันมากขึ้น', link: { lesson: state, step: 'one-status' } },
      { askTh: 'แบบฟอร์มสมัครสมาชิกกับแบบฟอร์มแจ้งซ่อมมีโค้ดตรวจเบอร์โทร 3 บรรทัดเหมือนกัน และกฎเบอร์โทรของบริษัทมีชุดเดียว ควรทำอย่างไร', choices: ['ปล่อยแยกไว้ เพราะเป็นคนละแบบฟอร์ม', 'แยกเป็นฟังก์ชันตรวจเบอร์ที่ใช้ร่วมกัน', 'รวมสองแบบฟอร์มเป็นฟอร์มเดียวกัน'], answer: 1, whyTh: 'กฎเบอร์โทรเป็นเรื่องเดียว ถ้าเปลี่ยนต้องเปลี่ยนทั้งสองที่เสมอ จึงควรอยู่ที่เดียว แต่ตัวฟอร์มเปลี่ยนด้วยคนละเหตุผล จึงยังแยกกันได้', link: { lesson: mod, step: 'split-back' } },
    ],
  },
]);
