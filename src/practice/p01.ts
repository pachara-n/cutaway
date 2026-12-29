import { definePractice } from '@/practice/types';
import type { LaneItem, Tone } from '@/stage/types';

const it = (at: number, len: number, text: string, tone: Tone): LaneItem => ({ at, len, text, tone });
const EL = 'p01-event-loop-vs-thread-pool';
const RACE = 'p01-concurrency-race-conditions';

export default definePractice([
  {
    id: 'p01-last-seat', type: 'fix', titleTh: 'ที่นั่งเดียว ขายได้สองคน', hookTh: 'นุ่นกับปอได้อีเมลยืนยันที่นั่ง A12 ทั้งคู่ จะแก้ตรงไหน', minutes: 4,
    takeawayTh: 'ให้ฐานข้อมูลเช็กและจองในคำสั่งเดียว แล้วดูจำนวนแถวที่ถูกแก้ก่อนส่งอีเมล',
    promptTh: 'เว็บขายบัตรมีเซิร์ฟเวอร์ 2 เครื่อง ใช้ฐานข้อมูลเดียวกัน นุ่นกับปอกดซื้อที่นั่ง A12 เกือบพร้อมกัน แล้วได้อีเมลยืนยันทั้งคู่ คุณจะแก้อย่างไร',
    start: 'start',
    options: [
      { textTh: 'ปิดปุ่มซื้อบนหน้าเว็บทันทีหลังกดหนึ่งครั้ง', step: 'button', result: 'worse', titleTh: 'กันได้แค่คนเดิมกดซ้ำ', whyTh: 'นุ่นกับปอใช้คนละเครื่อง ปุ่มของนุ่นปิดไปแล้วแต่ปุ่มของปอยังกดได้ ผลจึงยังขายซ้ำเหมือนเดิม วิธีนี้มีประโยชน์กับการกดเบิ้ล แต่คนละปัญหากัน', link: { lesson: RACE, step: 'interleave' } },
      { textTh: 'เช็กที่นั่งซ้ำอีกรอบก่อนบันทึกชื่อผู้ซื้อ', step: 'recheck', result: 'partial', titleTh: 'เกิดน้อยลง แต่ยังเกิดได้', whyTh: 'ช่องว่างระหว่างเช็กกับเขียนสั้นลง แต่ยังมีอยู่ ถ้าทั้งคู่เช็กรอบสองก่อนที่ใครจะเขียน ก็ผ่านทั้งคู่อีก บั๊กจะยิ่งหายากเพราะนานๆ โผล่ที', link: { lesson: RACE, step: 'name-it' } },
      { textTh: 'จองด้วย UPDATE ที่มีเงื่อนไขว่ายังไม่มีผู้ซื้อ', step: 'atomic', result: 'solved', titleTh: 'ได้ที่นั่งแค่คนเดียว', whyTh: 'ฐานข้อมูลเช็กและจองในคำสั่งเดียว นุ่นได้ 1 แถว ส่วนปอได้ 0 แถว โค้ดเห็น 0 จึงบอกปอว่าที่นั่งเต็มแล้ว และไม่ส่งอีเมลยืนยัน', link: { lesson: RACE, step: 'atomic' } },
      { textTh: 'ตั้งตัวแปรล็อกไว้ในหน่วยความจำของเซิร์ฟเวอร์', step: 'lock', result: 'worse', titleTh: 'ล็อกอยู่คนละเครื่อง', whyTh: 'คำขอของนุ่นไปเครื่อง 1 ส่วนของปอไปเครื่อง 2 ต่างเครื่องมองไม่เห็นตัวแปรของกัน ทั้งคู่จึงคิดว่าว่างและขายซ้ำ', link: { lesson: RACE, step: 'local-lock' } },
    ],
    story: {
      cast: {
        code: { kind: 'code', at: [230, 150], color: 'blue', title: 'ซื้อบัตร', w: 390, lines: ['const seat = await getSeat("A12")', 'if (seat.buyer) return "เต็มแล้ว"', 'await setBuyer("A12", me)', 'await sendMail(me)'], what: 'โค้ดที่ทำงานเมื่อมีคนกดซื้อ' },
        time: { kind: 'lanes', at: [360, 330], color: 'blue', w: 670, span: 10, lanes: [
          { name: 'นุ่น', items: [it(0, 1.8, 'ยังว่าง', 'amber'), it(3, 1.8, 'บันทึกชื่อ', 'amber'), it(5, 2, 'ส่งอีเมล', 'emerald')] },
          { name: 'ปอ', items: [it(1.2, 1.8, 'ยังว่าง', 'rose'), it(5, 1.8, 'บันทึกชื่อ', 'violet'), it(7, 2, 'ส่งอีเมล', 'rose')] },
        ], what: 'เส้นเวลาของสองคำขอ อ่านจากซ้ายไปขวา' },
        seat: { kind: 'table', at: [200, 490], color: 'teal', title: 'ฐานข้อมูล', w: 260, cols: ['ที่นั่ง', 'ผู้ซื้อ'], rows: [['A12', 'ปอ']], what: 'ข้อมูลที่นั่งที่ทุกเครื่องใช้ร่วมกัน' },
        mails: { kind: 'card', at: [530, 490], color: 'rose', title: 'อีเมลยืนยัน', w: 260, lines: ['นุ่น: ได้ที่นั่ง A12', 'ปอ: ได้ที่นั่ง A12'], bad: [0, 1], what: 'สิ่งที่ลูกค้าแต่ละคนได้รับ' },
      },
      steps: {
        start: { show: ['code', 'time', 'seat', 'mails'], focus: ['code', 'time', 'seat', 'mails'] },
        button: { like: 'start', set: { code: { title: 'หน้าเว็บของนุ่น', lines: ['buyBtn.onclick = async () => {', '  buyBtn.disabled = true', '  await buySeat("A12")', '}'], hot: [1] } } },
        recheck: {
          like: 'start', set: {
            code: { lines: ['const seat = await getSeat("A12")', 'const again = await getSeat("A12")', 'if (again.buyer) return "เต็มแล้ว"', 'await setBuyer("A12", me)'], hot: [1] },
            time: { lanes: [
              { name: 'นุ่น', items: [it(0, 1.8, 'ยังว่าง', 'amber'), it(2, 1.8, 'เช็กซ้ำ', 'amber'), it(4, 1.8, 'บันทึกชื่อ', 'amber'), it(6, 1.8, 'ส่งอีเมล', 'emerald')] },
              { name: 'ปอ', items: [it(1, 1.8, 'ยังว่าง', 'violet'), it(3, 1.2, 'ว่าง', 'rose'), it(5.9, 1.8, 'บันทึกชื่อ', 'violet'), it(7.8, 1.8, 'ส่งอีเมล', 'rose')] },
            ] },
          },
        },
        atomic: {
          like: 'start', set: {
            code: { title: 'SQL คำสั่งเดียว', lines: ["UPDATE seats SET buyer = 'นุ่น'", "WHERE id = 'A12'", '  AND buyer IS NULL'], hot: [2] },
            time: { lanes: [
              { name: 'นุ่น', items: [it(0, 3, 'จองได้ 1 แถว', 'emerald'), it(3.1, 2, 'ส่งอีเมล', 'emerald')] },
              { name: 'ปอ', items: [it(1, 2, 'รอนุ่น', 'slate'), it(3.1, 2.4, 'ได้ 0 แถว', 'violet'), it(5.6, 2.4, 'แจ้งว่าเต็ม', 'slate')] },
            ] },
            seat: { rows: [['A12', 'นุ่น']], hot: [0] }, mails: { color: 'emerald', lines: ['นุ่น: ได้ที่นั่ง A12', 'ปอ: ขออภัย ที่นั่งเต็ม'], bad: [], hot: [0] },
          },
        },
        lock: {
          like: 'start', set: {
            code: { title: 'รันอยู่ทั้งสองเครื่อง', lines: ['if (locks.has("A12")) return', 'locks.add("A12")', 'await buySeat("A12")'], bad: [0] },
            time: { lanes: [
              { name: 'เครื่อง 1', items: [it(0, 2.2, 'นุ่น: ไม่ล็อก', 'amber'), it(2.5, 2.2, 'บันทึกชื่อ', 'amber'), it(5, 2, 'ส่งอีเมล', 'emerald')] },
              { name: 'เครื่อง 2', items: [it(1, 2.2, 'ปอ: ไม่ล็อก', 'rose'), it(4.6, 2.2, 'บันทึกชื่อ', 'violet'), it(7, 2, 'ส่งอีเมล', 'rose')] },
            ] },
          },
        },
      },
    },
  },
  {
    id: 'p01-lunch-server', type: 'trace', titleTh: 'เธรดหลักจะทำอะไรต่อ', hookTh: 'ร้านข้าวมีเซิร์ฟเวอร์ Node.js ตัวเดียว ลองทายว่าใครได้คำตอบเมื่อไร', minutes: 4,
    takeawayTh: 'ช่วงรอซ้อนกันได้ แต่ช่วงคำนวณบนเธรดหลักกั้นทุกคน และการเติม async ไม่ได้ช่วย',
    link: { lesson: EL, step: 'blocked' },
    rounds: [
      { step: 'r1', askTh: 'ที่ 0 ms คำขอ M ดูเมนู ใช้เธรดหลัก 10 ms แล้วส่งคำสั่งไปฐานข้อมูล ซึ่งใช้เวลา 40 ms ตอนนั้นมีคำขอ N เข้ามาพอดี เธรดหลักทำอะไรต่อ', choices: ['รอผลของ M ให้เสร็จก่อน', 'เริ่มทำ N ได้เลย', 'สร้างเธรดใหม่มาทำ N'], answer: 1, after: 'r1-after', whyTh: 'M กำลังรอฐานข้อมูล ไม่ได้ใช้เธรดหลัก จึงเริ่ม N ได้ทันที ช่วงรอของทั้งคู่ซ้อนกันได้' },
      { step: 'r2', askTh: 'ที่ 20 ms มีคนขอสรุปยอดขาย S ซึ่งคำนวณล้วนๆ 200 ms ผลของ M มาถึงที่ 50 ms และเหลืองานอีก 10 ms M จะเสร็จเมื่อไร', choices: ['ราว 60 ms', 'ราว 110 ms', 'ราว 230 ms'], answer: 2, after: 'r2-after', whyTh: 'S ยึดเธรดหลักตั้งแต่ 20 ถึง 220 ms ผลของ M มาถึงแล้วก็ต้องรอคิว จึงได้ทำต่อที่ 220 และเสร็จที่ 230 ms' },
      { step: 'r3', askTh: 'เพื่อนในทีมเติมคำว่า async หน้าฟังก์ชันสรุปยอด โดยลูปข้างในเหมือนเดิม คราวนี้ M จะเสร็จเมื่อไร', choices: ['ราว 230 ms เท่าเดิม', 'ราว 60 ms เพราะไม่กั้นแล้ว', 'ราว 130 ms เพราะแบ่งกันคนละครึ่ง'], answer: 0, after: 'r3-after', whyTh: 'async ไม่ได้ย้ายงานไปเธรดอื่น ลูปยังทำงานรวดเดียวบนเธรดหลัก ผลจึงเหมือนเดิม' },
      { step: 'r4', askTh: 'ลองย้ายการสรุปยอดไปทำใน Worker Thread แทน M จะเสร็จเมื่อไร', choices: ['ราว 230 ms เท่าเดิม', 'ราว 60 ms', 'ราว 270 ms เพราะต้องส่งข้อมูลเพิ่ม'], answer: 1, after: 'r4-after', whyTh: 'เธรดหลักว่างแล้ว พอผลของ M มาถึงที่ 50 ms ก็หยิบมาทำต่อได้เลย ส่วน S คำนวณอยู่ในอีกเธรดหนึ่ง' },
    ],
    story: {
      cast: {
        code: { kind: 'code', at: [220, 160], color: 'blue', title: 'ดูเมนู', w: 370, lines: ['async function menu(res) {', '  const m = await db.query(…)', '  res.send(m)', '}'], what: 'โค้ดที่กำลังพูดถึงในรอบนี้' },
        answer: { kind: 'card', at: [570, 160], color: 'amber', title: 'M เสร็จเมื่อไร', w: 200, lines: ['?'], what: 'เวลาที่คนขอเมนูได้คำตอบ' },
        time: { kind: 'lanes', at: [360, 420], color: 'blue', w: 670, span: 240, lanes: [], label: 'เวลา 0 ถึง 240 ms สีเทาคือช่วงรอฐานข้อมูล', what: 'เส้นเวลาเป็นมิลลิวินาที' },
      },
      steps: {
        r1: { show: ['code', 'answer', 'time'], focus: ['code', 'answer', 'time'], set: { code: { hot: [1] }, answer: { title: 'หลัง 10 ms ทำอะไรต่อ' }, time: { cursor: 10, lanes: [{ name: 'เธรดหลัก', items: [it(0, 10, 'M', 'amber')] }, { name: 'M รอ', items: [it(10, 40, 'รอ', 'slate')] }, { name: 'N รอ', items: [] }] } } },
        'r1-after': { like: 'r1', set: { answer: { color: 'emerald', lines: ['เริ่ม N ได้เลย'], hot: [0] }, time: { cursor: 20, lanes: [{ name: 'เธรดหลัก', items: [it(0, 10, 'M', 'amber'), it(10, 10, 'N', 'teal')] }, { name: 'M รอ', items: [it(10, 40, 'รอ', 'slate')] }, { name: 'N รอ', items: [it(20, 40, 'รอ', 'slate')] }] } } },
        r2: { like: 'r1', set: { code: { title: 'สรุปยอดขาย', lines: ['function summary(rows) {', '  for (const r of rows) add(r)', '  return total', '}'], hot: [1] }, answer: { title: 'M เสร็จเมื่อไร' }, time: { cursor: 20, lanes: [{ name: 'เธรดหลัก', items: [it(0, 10, 'M', 'amber'), it(10, 10, 'N', 'teal'), it(20, 200, 'S คำนวณ 200 ms', 'violet')] }, { name: 'M รอ', items: [it(10, 40, 'รอ', 'slate')] }, { name: 'N รอ', items: [it(20, 40, 'รอ', 'slate')] }] } } },
        'r2-after': { like: 'r2', set: { answer: { color: 'rose', lines: ['230 ms'], bad: [0] }, time: { cursor: 230, lanes: [{ name: 'เธรดหลัก', items: [it(0, 10, 'M', 'amber'), it(10, 10, 'N', 'teal'), it(20, 200, 'S คำนวณ 200 ms', 'rose'), it(220, 10, 'M', 'amber'), it(230, 10, 'N', 'teal')] }, { name: 'M รอ', items: [it(10, 40, 'รอ', 'slate'), it(50, 170, 'ผลมาแล้ว แต่ไม่มีใครหยิบ', 'rose')] }, { name: 'N รอ', items: [it(20, 40, 'รอ', 'slate'), it(60, 170, 'ผลมาแล้ว แต่ไม่มีใครหยิบ', 'rose')] }] } } },
        r3: { like: 'r2', set: { code: { lines: ['async function summary(rows) {', '  for (const r of rows) add(r)', '  return total', '}'], hot: [0] }, time: { cursor: 20, lanes: [{ name: 'เธรดหลัก', items: [it(0, 10, 'M', 'amber'), it(10, 10, 'N', 'teal')] }, { name: 'M รอ', items: [it(10, 40, 'รอ', 'slate')] }, { name: 'N รอ', items: [it(20, 40, 'รอ', 'slate')] }] } } },
        'r3-after': { like: 'r2-after', set: { code: { lines: ['async function summary(rows) {', '  for (const r of rows) add(r)', '  return total', '}'], hot: [0], bad: [1] }, answer: { lines: ['230 ms เท่าเดิม'] } } },
        r4: { like: 'r3', set: { code: { title: 'ย้ายไป Worker', lines: ['worker.postMessage(rows)', '// เธรดหลักไม่ต้องคำนวณเอง'], hot: [0] }, time: { cursor: 30, lanes: [{ name: 'เธรดหลัก', items: [it(0, 10, 'M', 'amber'), it(10, 10, 'N', 'teal'), it(20, 10, 'S', 'violet')] }, { name: 'Worker', items: [it(30, 200, 'S คำนวณ 200 ms', 'violet')] }, { name: 'M รอ', items: [it(10, 40, 'รอ', 'slate')] }] } } },
        'r4-after': { like: 'r4', set: { answer: { color: 'emerald', lines: ['60 ms'], hot: [0] }, time: { cursor: 60, lanes: [{ name: 'เธรดหลัก', items: [it(0, 10, 'M', 'amber'), it(10, 10, 'N', 'teal'), it(20, 10, 'S', 'violet'), it(50, 10, 'M', 'amber'), it(60, 10, 'N', 'teal')] }, { name: 'Worker', items: [it(30, 200, 'S คำนวณ 200 ms', 'violet')] }, { name: 'M รอ', items: [it(10, 40, 'รอ', 'slate')] }] } } },
      },
    },
  },
  {
    id: 'p01-quick-check', type: 'quiz', titleTh: 'ห้าเหตุการณ์ในที่ทำงาน', hookTh: 'ยอดเงิน ข้อความไทย Object และเธรด เลือกคำอธิบายที่ตรงที่สุด', minutes: 4,
    takeawayTh: 'ถามก่อนเสมอว่าข้อมูลถูกเก็บแบบไหน และใครใช้ร่วมกันอยู่บ้าง',
    questions: [
      { askTh: 'ระบบเก็บราคาเป็นทศนิยมหน่วยบาท แล้วเช็ก total === paid บางบิลจ่ายครบแต่ระบบบอกว่าไม่ตรง ควรแก้อย่างไร', choices: ['เปลี่ยนจาก === เป็น == เพื่อให้เช็กหลวมขึ้น', 'เก็บทุกยอดเป็นจำนวนเต็มหน่วยสตางค์', 'ย้ายการบวกไปทำในภาษาอื่นแทน JavaScript'], answer: 1, whyTh: 'ปัญหามาจากทศนิยมแบบ float ที่เก็บค่าใกล้เคียง เครื่องหมาย == เทียบตัวเลขเหมือน === และภาษาอื่นที่ใช้ float ก็ได้เศษเหมือนกัน จำนวนเต็มบวกกันได้ตรง', link: { lesson: 'p01-data-representation-utf8-floats', step: 'satang' } },
      { askTh: 'บริการส่งข้อความรับได้ไม่เกิน 60 ไบต์ในรูปแบบ UTF-8 ข้อความที่เป็นอักษรไทยล้วนใส่ได้กี่โค้ดพอยต์', choices: ['20', '30', '60'], answer: 0, whyTh: 'อักษรไทยใช้ 3 ไบต์ต่อหนึ่งโค้ดพอยต์ 60 หาร 3 จึงได้ 20 และสระกับวรรณยุกต์ก็นับด้วย', link: { lesson: 'p01-data-representation-utf8-floats', step: 'utf8' } },
      { askTh: 'เขียน const next = { ...settings } แล้วสั่ง next.theme.color = "red" ปรากฏว่า settings เปลี่ยนสีตาม เพราะอะไร', choices: ['const ทำให้สองตัวแปรผูกกันไว้', 'เครื่องหมาย ... ไม่ได้สร้าง Object ใหม่เลย', 'theme ข้างในยังเป็นก้อนเดียวกัน'], answer: 2, whyTh: 'การกระจายด้วย ... สร้างกล่องใหม่แค่ชั้นนอก ช่อง theme เก็บที่อยู่เดิม จึงแก้ก้อนเดียวกัน ถ้าต้องการแยกทุกชั้นใช้ structuredClone', link: { lesson: 'p01-memory-stack-heap', step: 'shallow' } },
      { askTh: 'งานบีบอัดวิดีโอบนเครื่อง 8 แกน เพิ่มจาก 8 เป็น 64 เธรดแล้วไม่เร็วขึ้น คำอธิบายใดตรงที่สุด', choices: ['เธรดที่เพิ่มมาต้องผลัดกันใช้ 8 แกนเดิม', 'เธรดใหม่มองไม่เห็นข้อมูลในฮีป', 'ระบบปฏิบัติการห้ามเปิดเกินจำนวนแกน'], answer: 0, whyTh: 'งานคำนวณใช้แกนตลอดเวลา มี 8 แกนก็ทำพร้อมกันได้ราว 8 เธรด ที่เกินมาต้องผลัดกัน ระบบเปิดให้ได้ และเธรดในโปรเซสเดียวกันเห็นฮีปร่วมกัน', link: { lesson: 'p01-process-vs-thread', step: 'too-many' } },
      { askTh: 'แอปของคุณรันปลั๊กอินที่คนอื่นเขียน บางตัวทำหน่วยความจำเสียจนแอปปิดไปทั้งตัว อยากให้แอปหลักอยู่ต่อ ควรทำอย่างไร', choices: ['รันปลั๊กอินในเธรดใหม่ของแอปเดิม', 'รันปลั๊กอินเป็นอีกโปรเซสหนึ่ง', 'ใส่ async ให้ฟังก์ชันที่เรียกปลั๊กอิน'], answer: 1, whyTh: 'โปรเซสมีหน่วยความจำแยกกัน ปลั๊กอินพังก็ปิดแค่ตัวเอง ส่วนเธรดอยู่ในโปรเซสเดียวกันจึงปิดไปด้วยกัน และ async ไม่ได้แยกพื้นที่ให้', link: { lesson: 'p01-process-vs-thread', step: 'walls' } },
    ],
  },
]);
