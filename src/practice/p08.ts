import { definePractice } from './types';

const read = 'p08-reading-stack-traces-waterfalls';
const triage = 'p08-systematic-bug-triage';
const obs = 'p08-three-pillars-observability';
const inc = 'p08-incident-response-mitigation';

const from = { lesson: read, step: 'our-line' };
const right = 'นี่คือโค้ดของเราที่อยู่ใกล้จุดพังที่สุด ไลบรารีบ่นว่าข้อความว่าง และบรรทัดนี้เป็นคนส่ง ticket.code เข้าไป พอย้อนดูตั๋ว จะเห็นว่าตั๋วแจกฟรีถูกสร้างโดยไม่มีรหัส';

export default definePractice([
  {
    type: 'spot',
    id: 'p08-blank-ticket',
    titleTh: 'ตั๋วหนังที่พิมพ์ไม่ออก',
    hookTh: 'ตั๋วส่วนใหญ่พิมพ์ได้ ยกเว้นตั๋วแจกฟรี ข้อความ error บอกให้เปิดไฟล์ไหน',
    minutes: 3,
    takeawayTh: 'หาชนิดของ error ก่อน แล้วเลือกไฟล์ของเราที่ใกล้จุดพังที่สุด ถ้าไลบรารีเป็นตัวที่พัง ให้ดูว่าเราส่งอะไรเข้าไป',
    promptTh: 'โรงหนังเล็กๆ ใช้ Python พิมพ์ตั๋ว วันนี้ตั๋วแจกฟรีหมายเลข 7 พิมพ์ไม่ออก แตะบรรทัดที่พาไปหาโค้ดที่ควรเปิดดูก่อน',
    hintTh: 'Python เรียงฟังก์ชันที่ถูกเรียกหลังสุดไว้ล่าง ลองไล่ขึ้นมาจากบรรทัดสุดท้าย แล้วดูว่าไฟล์ไหนเป็นของเรา',
    start: 'broken',
    targets: [
      { pick: 'trace.3', titleTh: 'ใช่ เปิด app/ticket.py บรรทัดที่ 12', whyTh: right, step: 'fixed', link: from },
      { pick: 'trace.4', titleTh: 'ใช่ บรรทัดนี้ส่งค่าว่างเข้าไลบรารี', whyTh: right, step: 'fixed', link: from },
    ],
    misses: {
      'trace.0': 'บรรทัดนี้เป็นหัวเรื่อง บอกแค่ว่าฟังก์ชันที่ถูกเรียกหลังสุดอยู่ล่าง',
      'trace.1': 'เป็นโค้ดของเราเหมือนกัน แต่อยู่ไกลจากจุดพังกว่าหนึ่งขั้น เก็บไว้ดูถ้ายังหาไม่เจอ',
      'trace.2': 'บรรทัดนี้แค่ส่งตั๋วทั้งใบต่อไป ยังไม่ใช่จุดที่หยิบรหัสออกมาใช้',
      'trace.5': 'site-packages เป็นที่เก็บไลบรารี โค้ดนี้ตรวจค่าให้ถูกแล้ว เราควรดูว่าใครส่งค่าว่างเข้ามา',
      'trace.6': 'บรรทัดนี้คือไลบรารีที่แจ้งปัญหา ส่วนค่าที่ผิดมาจากคนที่เรียกมัน',
      'trace.7': 'บรรทัดนี้ควรอ่านก่อนจริง มันบอกว่าเกิดอะไรขึ้น แต่ยังไม่บอกว่าต้องเปิดไฟล์ไหนของเรา',
      tickets: 'ตารางมีเบาะแสที่ดี คือตั๋วแจกฟรีไม่มีรหัส แต่คำถามคือควรเปิดโค้ดบรรทัดไหน',
    },
    story: {
      cast: {
        trace: {
          kind: 'code', at: [360, 200], color: 'rose', title: 'เทอร์มินัล (Python)', w: 600,
          lines: ['Traceback (most recent call last):', '  File "app/counter.py", line 31, in print_ticket', '    draw_ticket(ticket)', '  File "app/ticket.py", line 12, in draw_ticket', '    image = qrkit.encode(ticket.code)', '  File "site-packages/qrkit/draw.py", line 88, in encode', '    raise ValueError("text is empty")', 'ValueError: text is empty'],
          what: 'ข้อความที่ Python พิมพ์ออกมา qrkit เป็นไลบรารีสมมติสำหรับวาด QR',
        },
        tickets: { kind: 'table', at: [360, 480], color: 'teal', title: 'ตารางตั๋ว', cols: ['ตั๋ว', 'แบบ', 'รหัส', 'พิมพ์'], rows: [['6', 'ซื้อ', 'K7-204', 'ได้'], ['7', 'แจกฟรี', '(ว่าง)', 'ไม่ได้']], bad: [1], w: 520, what: 'ข้อมูลตั๋วสองใบที่เพิ่งสั่งพิมพ์' },
      },
      steps: {
        broken: { show: ['trace', 'tickets'] },
        fixed: {
          show: ['trace', 'tickets'],
          set: {
            trace: { color: 'blue', title: 'จุดที่สร้างตั๋วแจกฟรี หลังแก้', at: [360, 170], lines: ['def make_free_ticket(seat):', '    return Ticket(seat=seat, code=new_code())'], hot: [1] },
            tickets: { rows: [['6', 'ซื้อ', 'K7-204', 'ได้'], ['7', 'แจกฟรี', 'F3-118', 'ได้']], bad: [], hot: [1], at: [360, 420] },
          },
          wires: { fill: { from: 'trace', to: 'tickets', color: 'teal', label: 'ใส่รหัสให้ทุกใบ' } },
        },
      },
    },
  },
  {
    type: 'fix',
    id: 'p08-clinic-sms',
    titleTh: 'คลินิกส่ง SMS ซ้ำไม่หยุด',
    hookTh: 'คนไข้ได้ข้อความเตือนนัดซ้ำทุกนาที คุณจะเสนอให้ทีมทำอะไรก่อน',
    minutes: 4,
    takeawayTh: 'เลือกทางที่หยุดผลกระทบได้เร็วและแตะระบบน้อยที่สุดก่อน แล้วค่อยหาสาเหตุเมื่อไม่มีใครเดือดร้อนเพิ่ม',
    promptTh: 'คลินิกขึ้นโค้ดใหม่ตอน 17:30 แล้ว SMS เตือนนัดถูกส่งซ้ำนาทีละ 120 ข้อความ ส่วนการจองคิวยังใช้ได้ดี งานเตือนนัดมีสวิตช์ปิดเปิด คุณจะเสนออะไรให้คนนำ',
    start: 'start',
    options: [
      { textTh: 'หาบรรทัดที่ผิด แล้วรีบขึ้นโค้ดแก้', step: 'hotfix', result: 'worse', titleTh: 'แก้ได้ แต่ระหว่างนั้นยังส่งต่อ', whyTh: 'สมมติหา แก้ ตรวจ และขึ้นใช้งานใช้ 25 นาที คนไข้ได้ข้อความซ้ำอีก 3,000 ข้อความ และโค้ดที่เขียนตอนรีบก็มีโอกาสผิดอีก', link: { lesson: inc, step: 'stop-first' } },
      { textTh: 'รีสตาร์ตเซิร์ฟเวอร์ให้เริ่มใหม่', step: 'restart', result: 'partial', titleTh: 'เงียบไป 2 นาที แล้วกลับมาส่งอีก', whyTh: 'โค้ดที่ผิดยังอยู่ พอเปิดขึ้นมาก็ทำแบบเดิม ช่วงที่ปิดคนไข้ก็จองคิวไม่ได้ และข้อมูลในหน่วยความจำที่ใช้หาสาเหตุหายไปด้วย', link: { lesson: triage, step: 'restart' } },
      { textTh: 'ปิดสวิตช์งานส่ง SMS เตือนนัดก่อน', step: 'off', result: 'solved', titleTh: 'ใช่ หยุดได้ใน 1 นาที คนไข้ยังจองคิวได้', whyTh: 'ข้อความซ้ำหยุดที่ราว 120 ข้อความ และส่วนอื่นไม่ถูกแตะ จากนั้นทีมค่อยหาสาเหตุ และหาทางเตือนนัดของพรุ่งนี้ด้วยวิธีอื่นไปก่อน', link: { lesson: inc, step: 'flag' } },
      { textTh: 'เพิ่มเซิร์ฟเวอร์อีกเครื่องช่วยรับงาน', step: 'scale', result: 'worse', titleTh: 'ข้อความซ้ำเพิ่มเป็นสองเท่า', whyTh: 'เครื่องใหม่ใช้โค้ดเดียวกัน จึงส่งซ้ำด้วยอีกเครื่อง การเพิ่มเครื่องช่วยเมื่อรับงานไม่ทัน แต่ปัญหานี้คือทำงานผิด', link: { lesson: triage, step: 'guess' } },
    ],
    story: {
      cast: {
        server: { kind: 'server', at: [150, 200], color: 'blue', label: 'ระบบคลินิก', badge: 'โค้ดใหม่ 17:30', badgeTone: 'amber', what: 'ระบบที่รับจองคิวและส่งข้อความเตือน' },
        server2: { kind: 'server', at: [360, 200], color: 'blue', label: 'เครื่องที่สอง', badge: 'โค้ดเดียวกัน', badgeTone: 'amber', what: 'เครื่องใหม่ที่รันโค้ดชุดเดียวกัน' },
        phone: { kind: 'screen', at: [570, 210], color: 'amber', title: 'มือถือคนไข้', lines: ['นัดพรุ่งนี้ 9:00', 'นัดพรุ่งนี้ 9:00', 'นัดพรุ่งนี้ 9:00'], bad: [1, 2], w: 210, what: 'ข้อความเตือนนัดเดิมที่เข้ามาซ้ำๆ' },
        time: {
          kind: 'lanes', at: [360, 440], color: 'slate', w: 670, span: 30, label: '30 นาทีหลังจากตัดสินใจ',
          lanes: [
            { name: 'SMS เตือนนัด', items: [{ at: 0, len: 30, text: 'ถ้าไม่ทำอะไร ส่งซ้ำต่อไป', tone: 'rose' }] },
            { name: 'จองคิว', items: [{ at: 0, len: 30, text: 'ใช้ได้', tone: 'emerald' }] },
          ],
          what: 'สีแดงคือช่วงที่คนไข้เดือดร้อน สีเขียวคือช่วงที่ใช้ได้',
        },
      },
      wires: { send: { from: 'server', to: 'phone', color: 'rose', label: 'นาทีละ 120' } },
      steps: {
        start: { show: ['server', 'phone', 'time'], focus: ['server', 'phone', 'time'], wires: { send: true }, hud: [{ label: 'ซ้ำใน 30 นาที', value: '3,600', tone: 'bad' }] },
        hotfix: {
          like: 'start', set: { server: { badge: 'กำลังแก้โค้ด' }, time: { lanes: [{ name: 'SMS เตือนนัด', items: [{ at: 0, len: 25, text: 'หา แก้ ตรวจ 25 นาที ยังส่งซ้ำ', tone: 'rose' }, { at: 25, len: 5, text: 'ปกติ', tone: 'emerald' }] }, { name: 'จองคิว', items: [{ at: 0, len: 30, text: 'ใช้ได้', tone: 'emerald' }] }] } },
          hud: [{ label: 'ซ้ำใน 30 นาที', value: '3,000', tone: 'bad' }],
        },
        restart: {
          like: 'start', set: { server: { badge: 'เพิ่งเริ่มใหม่' }, time: { label: 'ปิดอยู่ 2 นาที แล้วทุกอย่างกลับมาเหมือนเดิม', lanes: [{ name: 'SMS เตือนนัด', items: [{ at: 2, len: 28, text: 'กลับมาส่งซ้ำ', tone: 'rose' }] }, { name: 'จองคิว', items: [{ at: 2, len: 28, text: 'ใช้ได้', tone: 'emerald' }] }] } },
          hud: [{ label: 'ซ้ำใน 30 นาที', value: '3,360', tone: 'bad' }],
        },
        off: {
          like: 'start', set: { server: { badge: 'สวิตช์ SMS: ปิด', badgeTone: 'emerald' }, phone: { lines: ['นัดพรุ่งนี้ 9:00', 'ไม่มีข้อความใหม่'], bad: [], hot: [1] }, time: { label: 'หยุดส่งหลังผ่านไป 1 นาที', lanes: [{ name: 'SMS เตือนนัด', items: [{ at: 0, len: 1, text: '', tone: 'rose' }, { at: 1, len: 29, text: 'หยุดส่ง ทีมมีเวลาหาสาเหตุ', tone: 'slate' }] }, { name: 'จองคิว', items: [{ at: 0, len: 30, text: 'ใช้ได้', tone: 'emerald' }] }] } },
          wires: { send: false }, hud: [{ label: 'ซ้ำใน 30 นาที', value: '120', tone: 'good' }],
        },
        scale: {
          like: 'start', show: ['server', 'server2', 'phone', 'time'], focus: ['server', 'server2', 'phone', 'time'],
          set: { server: { at: [110, 200] }, server2: { at: [610, 200] }, phone: { at: [360, 210] }, time: { label: 'เครื่องที่สองพร้อมหลัง 5 นาที', lanes: [{ name: 'SMS เตือนนัด', items: [{ at: 0, len: 5, text: '120', tone: 'rose' }, { at: 5, len: 25, text: 'นาทีละ 240', tone: 'rose' }] }, { name: 'จองคิว', items: [{ at: 0, len: 30, text: 'ใช้ได้', tone: 'emerald' }] }] } },
          wires: { send: { label: '120' }, two: { from: 'server2', to: 'phone', color: 'rose', label: '120' } }, hud: [{ label: 'ซ้ำใน 30 นาที', value: '6,600', tone: 'bad' }],
        },
      },
    },
  },
  {
    type: 'quiz',
    id: 'p08-first-look',
    titleTh: 'มองตรงไหนก่อนดี',
    hookTh: 'ห้าเหตุการณ์สั้นๆ ที่ต้องเลือกว่าจะดูอะไรเป็นอย่างแรก',
    minutes: 4,
    takeawayTh: 'ก่อนแก้ ให้หาก่อนว่าปัญหาอยู่ส่วนไหน จากข้อความ error แถบเวลา ค่าตรงกลางเส้นทาง หรือกราฟ',
    questions: [
      { askTh: 'หน้าสินค้าแสดงราคาผิด แต่ในแท็บ Network คำตอบจาก API มีราคาที่ถูกต้อง ควรดูที่ไหนต่อ', choices: ['ตารางราคาในฐานข้อมูล', 'โค้ดคิดราคาบนเซิร์ฟเวอร์', 'โค้ดหน้าจอที่นำราคาไปแสดง', 'ความเร็วอินเทอร์เน็ต'], answer: 2, whyTh: 'ค่าตรงกลางเส้นทางถูกแล้ว ฐานข้อมูลและเซิร์ฟเวอร์จึงส่งราคามาถูกต้อง เหลือแค่ส่วนที่นำค่าไปแสดง', link: { lesson: triage, step: 'half' } },
      { askTh: 'หน้าแกลเลอรีช้า แถบเวลาของ cover.jpg เป็นช่วงรับข้อมูลเกือบทั้งหมด ควรลองอะไรก่อน', choices: ['ลดขนาดไฟล์รูป', 'แก้คำสั่งค้นฐานข้อมูล', 'รีสตาร์ตเซิร์ฟเวอร์'], answer: 0, whyTh: 'ช่วงรับข้อมูลยาว แปลว่าเซิร์ฟเวอร์เริ่มตอบแล้ว แต่ใช้เวลาส่งไฟล์นาน ถ้าเป็นเรื่องฐานข้อมูล ช่วงรอคำตอบจะยาวแทน', link: { lesson: read, step: 'which-part' } },
      { askTh: 'กราฟบอกว่า p95 ของหน้าเข้าระบบคือ 1,800 ms แปลว่าอะไร', choices: ['คำขอทุกครั้งใช้ 1,800 ms', 'ค่าเฉลี่ยของวันนี้คือ 1,800 ms', 'มีคำขอที่ช้าอยู่ 95 ครั้ง', 'คำขอ 95% ใช้ไม่เกิน 1,800 ms'], answer: 3, whyTh: 'เรียงคำขอจากเร็วไปช้าแล้วชี้ที่ตำแหน่ง 95% อีกราว 5% ใช้เวลาตั้งแต่ค่านี้ขึ้นไป ส่วนค่าเฉลี่ยอาจต่ำกว่านี้มาก', link: { lesson: obs, step: 'percentile' } },
      { askTh: 'ลูกค้าส่งรหัสคำขอ b52e มาให้ และคำขอนั้นผ่านสามบริการ วิธีไหนหาเรื่องได้เร็วที่สุด', choices: ['อ่านล็อกทั้งวันของทีละบริการ', 'ค้น b52e ในล็อกของทุกบริการ', 'ดูกราฟอัตราผิดพลาดของวันนี้'], answer: 1, whyTh: 'ทุกบริการใส่รหัสเดียวกันไว้ในล็อก ค้นครั้งเดียวจึงได้ลำดับเหตุการณ์ของคำขอนั้น กราฟบอกได้แค่ภาพรวม', link: { lesson: obs, step: 'same-id' } },
      { askTh: 'คุณเพิ่งเข้าทีม แล้วเห็นว่าลูกค้าจำนวนมากล็อกอินไม่ได้ตั้งแต่ 10:20 ควรทำอะไรก่อน', choices: ['บอกทีมว่าเห็นอะไรและเริ่มเมื่อไร', 'หาสาเหตุให้เจอก่อนแล้วค่อยบอกทีม', 'แก้โค้ดล็อกอินแล้วขึ้นใช้งานเอง'], answer: 0, whyTh: 'ทีมเริ่มช่วยลูกค้าได้ตั้งแต่ยังไม่รู้สาเหตุ ถ้ารอจนหาเจอ ลูกค้าจะรอนานขึ้น ส่วนการแก้เองเงียบๆ ทำให้คนอื่นไม่รู้ว่าอะไรเปลี่ยน', link: { lesson: inc, step: 'say' } },
    ],
  },
]);
