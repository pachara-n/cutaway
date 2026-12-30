import { definePractice } from './types';
import type { LaneItem } from '@/stage/types';

const row = (...xs: Array<[number, number, string, LaneItem['tone']]>): LaneItem[] => xs.map(([at, len, text, tone]) => ({ at, len, text, tone }));

const PIPE = 'p05-browser-rendering-pipeline';
const LOOP = 'p05-browser-event-loop-microtasks';
const MODE = 'p05-rendering-modes-hydration';

export default definePractice([
  {
    id: 'p05-ticket-button', type: 'fix', titleTh: 'ปุ่มจองที่กดไม่ติด', hookTh: 'หน้าขายตั๋วขึ้นเร็ว แต่คนกดจองแล้วเงียบไปเกือบ 3 วินาที', minutes: 4,
    promptTh: 'หน้าคอนเสิร์ตใช้ SSR คนเห็นปุ่มจองที่ 0.6 วินาที แต่กดได้จริงที่ 3.4 วินาที ทั้งหน้ามี JavaScript 800 KB จะทำอย่างไรให้กดจองได้เร็วขึ้น',
    start: 'start',
    takeawayTh: 'เมื่อผู้ใช้เห็นปุ่มแล้วแต่ยังกดไม่ได้ ให้ดูว่าปุ่มนั้นกำลังรอโค้ดของใคร แล้วส่งเฉพาะโค้ดที่มันต้องใช้มาก่อน',
    story: {
      cast: {
        parts: {
          kind: 'table', at: [205, 200], color: 'violet', title: 'JavaScript ของหน้านี้', w: 340, cols: ['ส่วน', 'ขนาด', 'โหลดเมื่อ'],
          rows: [['ผังที่นั่ง', '500 KB', 'ทันที'], ['คลิปตัวอย่าง', '240 KB', 'ทันที'], ['ปุ่มจอง', '60 KB', 'ทันที']], what: 'โค้ดของแต่ละส่วน ตอนนี้มาเป็นก้อนเดียวและต้องรอครบก่อน',
        },
        page: { kind: 'screen', at: [570, 220], color: 'amber', w: 220, title: 'คอนเสิร์ต', lines: ['วงปลาทู', '12 ก.ค.'], button: 'จองตั๋ว', what: 'หน้าที่แฟนเพลงเห็น' },
        time: {
          kind: 'lanes', at: [360, 450], color: 'blue', w: 670, span: 40, label: 'ความยาว 4 วินาที',
          lanes: [{ name: 'เบื้องหลัง', items: row([0, 6, 'สร้าง HTML', 'blue'], [6, 24, 'โหลดและรัน 800 KB', 'violet'], [30, 4, 'ต่อสาย', 'teal']) }, { name: 'คนดูเจอ', items: row([0, 6, 'จอว่าง', 'rose'], [6, 28, 'เห็นแล้ว แต่กดไม่ติด', 'amber'], [34, 6, 'ใช้ได้', 'emerald']) }],
          what: 'เส้นเวลาตั้งแต่เปิดหน้า ตัวเลขเป็นตัวอย่าง',
        },
      },
      steps: {
        start: { show: ['parts', 'page', 'time'], focus: ['parts', 'page', 'time'], hud: [{ label: 'เห็นปุ่ม', value: '0.6 วิ' }, { label: 'กดได้', value: '3.4 วิ', tone: 'bad' }] },
        csr: {
          like: 'start',
          set: {
            page: { color: 'rose', lines: ['', ''], button: '' },
            time: { lanes: [{ name: 'เบื้องหลัง', items: row([0, 3, 'HTML', 'slate'], [3, 24, 'โหลดและรัน 800 KB', 'violet'], [27, 7, 'ขอข้อมูล', 'blue']) }, { name: 'คนดูเจอ', items: row([0, 34, 'จอว่าง', 'rose'], [34, 6, 'ใช้ได้', 'emerald']) }] },
          },
          hud: [{ label: 'เห็นปุ่ม', value: '3.4 วิ', tone: 'bad' }, { label: 'กดได้', value: '3.4 วิ', tone: 'bad' }],
        },
        ssg: {
          like: 'start',
          set: { time: { lanes: [{ name: 'เบื้องหลัง', items: row([0, 3, 'HTML', 'slate'], [3, 24, 'โหลดและรัน 800 KB', 'violet'], [27, 4, 'ต่อสาย', 'teal']) }, { name: 'คนดูเจอ', items: row([0, 3, 'จอว่าง', 'rose'], [3, 28, 'เห็นแล้ว แต่กดไม่ติด', 'amber'], [31, 9, 'ใช้ได้', 'emerald']) }] } },
          hud: [{ label: 'เห็นปุ่ม', value: '0.3 วิ', tone: 'good' }, { label: 'กดได้', value: '3.1 วิ', tone: 'bad' }],
        },
        wait: {
          like: 'start', set: { page: { color: 'slate', button: 'กำลังเตรียม…' } },
          hud: [{ label: 'เห็นปุ่ม', value: '0.6 วิ' }, { label: 'กดได้', value: '3.4 วิ', tone: 'bad' }],
        },
        island: {
          like: 'start',
          set: {
            parts: { hot: [2], rows: [['ผังที่นั่ง', '500 KB', 'เลื่อนมาเห็น'], ['คลิปตัวอย่าง', '240 KB', 'เลื่อนมาเห็น'], ['ปุ่มจอง', '60 KB', 'ทันที']] }, page: { color: 'teal' },
            time: { lanes: [{ name: 'เบื้องหลัง', items: row([0, 6, 'สร้าง HTML', 'blue'], [6, 6, '60 KB', 'violet']) }, { name: 'คนดูเจอ', items: row([0, 6, 'จอว่าง', 'rose'], [6, 6, 'กดไม่ติด', 'amber'], [12, 28, 'ใช้ได้', 'emerald']) }] },
          },
          hud: [{ label: 'เห็นปุ่ม', value: '0.6 วิ', tone: 'good' }, { label: 'กดได้', value: '1.2 วิ', tone: 'good' }],
        },
      },
    },
    options: [
      { textTh: 'เปลี่ยนเป็น CSR เพื่อให้ปุ่มขึ้นมาพร้อมใช้งานเลย', step: 'csr', result: 'worse', titleTh: 'ปุ่มไม่หลอกแล้ว แต่จอว่าง 3.4 วินาที', whyTh: 'พอเห็นปุ่มก็กดได้จริง แต่ผู้ใช้ต้องมองจอว่างนานขึ้นมาก และยังกดจองได้ไม่เร็วกว่าเดิม', link: { lesson: MODE, step: 'csr' } },
      { textTh: 'สร้าง HTML ไว้ล่วงหน้า แล้วส่งจากเซิร์ฟเวอร์ใกล้ผู้ใช้', step: 'ssg', result: 'partial', titleTh: 'เห็นเร็วขึ้น แต่ปุ่มยังรอโค้ดก้อนเดิม', whyTh: 'การรอแบบแรกสั้นลง ส่วนการรอกดปุ่มแทบไม่เปลี่ยน เพราะยังต้องโหลด 800 KB ให้ครบ', link: { lesson: MODE, step: 'static' } },
      { textTh: 'ส่งโค้ดของปุ่มจองมาก่อน ส่วนอื่นโหลดเมื่อเลื่อนมาถึง', step: 'island', result: 'solved', titleTh: 'กดจองได้ที่ 1.2 วินาที', whyTh: 'ปุ่มใช้โค้ดแค่ 60 KB จึงไม่ต้องรอผังที่นั่งและคลิป คนส่วนใหญ่มาหน้านี้เพื่อจอง จึงควรให้ปุ่มพร้อมก่อน', link: { lesson: MODE, step: 'islands' } },
      { textTh: 'ปิดปุ่มไว้ก่อน แล้วขึ้นคำว่า "กำลังเตรียม" จนกว่าจะพร้อม', step: 'wait', result: 'partial', titleTh: 'บอกผู้ใช้ตรงๆ แต่ยังรอเท่าเดิม', whyTh: 'ผู้ใช้ไม่งงว่าทำไมกดแล้วเงียบ ซึ่งดีกว่าเดิม แต่ยังจองได้ที่ 3.4 วินาทีอยู่ดี', link: { lesson: MODE, step: 'dead-button' } },
    ],
  },
  {
    id: 'p05-chat-order', type: 'trace', titleTh: 'กดส่งข้อความ แล้วอะไรเกิดก่อน', hookTh: 'ทายลำดับงานหลังกดปุ่มส่งในแชต ทีละจังหวะ', minutes: 4,
    takeawayTh: 'ถามสองข้อเสมอ งานนี้รออยู่คิวไหน และเบราว์เซอร์ได้วาดจอหรือยัง',
    link: { lesson: LOOP, step: 'loop' },
    story: {
      cast: {
        code: {
          kind: 'code', at: [215, 190], color: 'slate', title: 'ตอนกดปุ่มส่ง', w: 370, lines: ['label.textContent = "กำลังส่ง"', 'setTimeout(save, 0)', 'Promise.resolve().then(count)'], what: 'โค้ดที่รันเมื่อผู้ใช้กดส่ง',
        },
        log: { kind: 'card', at: [580, 190], color: 'teal', title: 'รันไปแล้ว', lines: ['โค้ดของปุ่ม', '', '', ''], w: 200, what: 'ลำดับสิ่งที่รันเสร็จ จากบนลงล่าง' },
        tasks: { kind: 'cells', at: [190, 430], color: 'amber', cellW: 92, cells: ['?', '', ''], label: 'คิวงาน', what: 'งานที่ถูกหยิบทีละชิ้น' },
        micro: { kind: 'cells', at: [530, 430], color: 'violet', cellW: 92, cells: ['?', '', ''], label: 'คิวด่วน', what: 'งานที่ต้องทำจนหมดก่อนไปต่อ' },
        line: {
          kind: 'lanes', at: [360, 430], color: 'blue', w: 660, span: 20, label: 'เกิดได้ทั้งสองแบบ',
          lanes: [
            { name: 'ใกล้ถึงรอบจอ', items: row([0, 4, 'ปุ่ม', 'slate'], [5, 4, 'bounce', 'blue'], [9, 3, 'วาด', 'teal'], [13, 4, 'save', 'amber']) },
            { name: 'อีกนานกว่าจะถึง', items: row([0, 4, 'ปุ่ม', 'slate'], [5, 4, 'save', 'amber'], [12, 4, 'bounce', 'blue'], [16, 3, 'วาด', 'teal']) },
          ],
          what: 'เส้นเวลาสองกรณี ต่างกันที่รอบของจอมาถึงเมื่อไร',
        },
        phone: { kind: 'screen', at: [580, 420], color: 'slate', w: 200, title: 'แชต', lines: ['ถึงบ้านยัง', '?'], what: 'จอของผู้ใช้ เปลี่ยนเมื่อเบราว์เซอร์ได้วาด' },
      },
      steps: {
        r1: { show: ['code', 'log', 'tasks', 'micro'], focus: ['code', 'log', 'tasks', 'micro'], set: { code: { hot: [1, 2] } } },
        a1: { like: 'r1', set: { code: { hot: [2] }, tasks: { cells: ['save', '', ''] }, micro: { cells: ['count', '', ''], ok: [0] }, log: { lines: ['โค้ดของปุ่ม', 'count', '', ''], hot: [1] } } },
        r2: {
          like: 'r1',
          set: { code: { title: 'ข้างในฟังก์ชัน count', hot: [1], lines: ['function count() {', '  Promise.resolve().then(badge)', '}'] }, tasks: { cells: ['save', '', ''] }, micro: { cells: ['', '', ''] }, log: { lines: ['โค้ดของปุ่ม', 'count', '?', ''] } },
        },
        a2: { like: 'r2', set: { micro: { cells: ['badge', '', ''], ok: [0] }, log: { lines: ['โค้ดของปุ่ม', 'count', 'badge', ''], hot: [2] } } },
        r3: { show: ['code', 'log', 'tasks', 'phone'], focus: ['code', 'phone'], set: { code: { hot: [0] }, tasks: { cells: ['save', '', ''] }, log: { lines: ['โค้ดของปุ่ม', 'count', 'badge', ''] } } },
        a3: { like: 'r3', focus: ['log', 'phone'], set: { phone: { color: 'teal', lines: ['ถึงบ้านยัง', 'กำลังส่ง'], hot: [1] }, log: { lines: ['โค้ดของปุ่ม', 'count', 'badge', '(มีโอกาสวาดจอ)'], hot: [3] } } },
        r4: { show: ['code', 'log', 'tasks'], focus: ['code', 'tasks', 'log'], set: { code: { hot: [0, 1], lines: ['requestAnimationFrame(bounce)', 'setTimeout(save, 0)'] }, tasks: { cells: ['save', '', ''] }, log: { lines: ['โค้ดของปุ่ม', '?', '?'] } } },
        a4: { like: 'r4', show: ['code', 'log', 'line'], focus: ['code', 'line'], set: { log: { lines: ['โค้ดของปุ่ม', 'แล้วแต่รอบของจอ'], hot: [1] } } },
      },
    },
    rounds: [
      { step: 'r1', askTh: 'โค้ดของปุ่มรันจบแล้ว save กับ count ใครได้รันก่อน', choices: ['save เพราะเขียนไว้ก่อนและตั้งเวลา 0', 'count เพราะรออยู่ในคิวด่วน', 'พร้อมกัน เพราะทั้งคู่ไม่ต้องรอเวลา'], answer: 1, after: 'a1', whyTh: 'จบงานหนึ่งชิ้น เบราว์เซอร์ทำคิวด่วนก่อนเสมอ ส่วน save รออยู่ในคิวงาน' },
      { step: 'r2', askTh: 'ระหว่างรัน count มีการฝาก badge เพิ่ม ต่อไปใครได้รัน', choices: ['badge เพราะคิวด่วนต้องทำจนหมด', 'save เพราะรอมานานกว่า', 'วาดจอก่อน แล้วค่อยเป็น badge'], answer: 0, after: 'a2', whyTh: 'งานที่เพิ่มเข้าคิวด่วนระหว่างทาง ยังนับอยู่ในรอบเดียวกัน จึงได้ทำก่อน save' },
      { step: 'r3', askTh: 'ผู้ใช้มีโอกาสเห็นคำว่า "กำลังส่ง" บนจอได้เร็วที่สุดตอนไหน', choices: ['ทันทีที่บรรทัดแรกรันเสร็จ', 'หลัง save รันเสร็จเท่านั้น', 'หลังคิวด่วนหมด ถ้าถึงรอบของจอ'], answer: 2, after: 'a3', whyTh: 'บรรทัดแรกแก้แค่ข้อมูลของหน้า ภาพจะเปลี่ยนเมื่อเบราว์เซอร์ได้วาด ซึ่งต้องรอโค้ดของปุ่มและคิวด่วนจบก่อน ถ้ายังไม่ถึงรอบจอ save อาจรันก่อนก็ได้' },
      { step: 'r4', askTh: 'ถ้าเพิ่มแอนิเมชัน bounce ด้วย requestAnimationFrame ใครรันก่อนระหว่าง bounce กับ save', choices: ['bounce เสมอ เพราะผูกกับการวาดจอ', 'save เสมอ เพราะตั้งเวลาไว้ 0', 'แล้วแต่ว่ารอบของจอมาถึงตอนไหน'], answer: 2, after: 'a4', whyTh: 'rAF รันก่อนวาดภาพ ถ้ารอบจอใกล้มาถึง bounce อาจได้ก่อน ถ้ายังอีกนาน save ก็รันไปก่อน โค้ดจึงไม่ควรพึ่งลำดับนี้' },
    ],
  },
  {
    id: 'p05-seat-count', type: 'spot', titleTh: 'เลือก 3 ที่ แต่ยอดคิดแค่ 2', hookTh: 'หน้าจองตั๋วเรือแสดงที่นั่งถูก แต่ราคารวมไม่ขยับ บรรทัดไหนเป็นต้นเหตุ', minutes: 3,
    takeawayTh: 'ค่าที่คิดจากของที่มีอยู่แล้วได้ ให้คิดใหม่ทุกครั้ง แทนการจำแยกไว้',
    promptTh: 'ที่นั่งละ 150 บาท ผู้ใช้เลือก A1 กับ A2 แล้วกดเพิ่ม A3 รายการที่นั่งขึ้นครบ 3 ที่ แต่ราคารวมยังเป็น 300 แตะบรรทัดที่ควรเปลี่ยน',
    hintTh: 'มีสองเรื่องที่โค้ดจำไว้ เรื่องหนึ่งคิดจากอีกเรื่องได้',
    start: 'broken',
    story: {
      cast: {
        page: { kind: 'screen', at: [180, 180], color: 'amber', w: 260, title: 'จองตั๋วเรือ', lines: ['ที่นั่ง A1 A2 A3', 'รวม ฿300'], bad: [1], button: 'จ่ายเงิน', what: 'หน้าจองที่ผู้ใช้เห็น' },
        code: { kind: 'code', at: [360, 440], color: 'blue', w: 560, title: 'Booking.jsx', lines: ['const [seats, setSeats] = useState(["A1", "A2"])', 'const [total, setTotal] = useState(300)', 'function add(seat) {', '  setSeats([...seats, seat])', '}'], what: 'โค้ดของหน้าจอง' },
        mem: { kind: 'table', at: [540, 180], color: 'violet', w: 260, title: 'สิ่งที่หน้าจอจำไว้', cols: ['ชื่อ', 'ค่า'], rows: [['seats', 'A1, A2, A3'], ['total', '300']], bad: [1], what: 'ค่าทั้งหมดหลังกดเพิ่ม A3' },
      },
      steps: {
        broken: { focus: ['page', 'code', 'mem'] },
        fixed: { focus: ['page', 'code', 'mem'], set: { page: { lines: ['ที่นั่ง A1 A2 A3', 'รวม ฿450'], bad: [], hot: [1] }, code: { lines: ['const [seats, setSeats] = useState(["A1", "A2"])', 'const total = seats.length * 150', 'function add(seat) {', '  setSeats([...seats, seat])', '}'], hot: [1] }, mem: { rows: [['seats', 'A1, A2, A3'], ['total', 'คิดใหม่ 3 × 150']], bad: [], hot: [1] } } },
      },
    },
    targets: [
      { pick: 'code.1', titleTh: 'ใช่ ราคารวมถูกจำแยกไว้', whyTh: 'ราคารวมถูกจดเป็น 300 ตั้งแต่แรก แล้วไม่มีใครแก้ตอนเพิ่มที่นั่ง ถ้าคิดจากจำนวนที่นั่งทุกครั้งที่วาดจอ เลขจะตรงกันเสมอ', step: 'fixed', link: { lesson: 'p05-where-state-lives', step: 'derive' } },
    ],
    misses: {
      'code.0': 'ที่นั่งต้องจำจริง เพราะผู้ใช้เป็นคนเลือก และคิดจากอย่างอื่นไม่ได้',
      'code.3': 'บรรทัดนี้เพิ่มที่นั่งถูกแล้ว จะเติม setTotal ตรงนี้ก็ได้ แต่ทุกที่ที่แก้ที่นั่งต้องไม่ลืมทำด้วย ลองหาวิธีที่ไม่ต้องจำ',
      page: 'หน้าจอแสดงตามค่าที่ได้รับมา ต้องหาว่าค่านั้นมาจากไหน',
      mem: 'ตรงนี้คือผลที่ผิด ลองหาบรรทัดที่ทำให้ total แยกจาก seats',
    },
  },
  {
    id: 'p05-quiz', type: 'quiz', titleTh: 'ทบทวน: เบราว์เซอร์ทำงานอย่างไร', hookTh: 'ห้าสถานการณ์ที่เจอได้ในงานหน้าเว็บ', minutes: 4, takeawayTh: 'แยกให้ออกว่าปัญหาอยู่ที่การวาด การจัดคิว หรือการรอโค้ด แล้วค่อยเลือกวิธีแก้',
    questions: [
      { askTh: 'กล่องแจ้งเตือนเลื่อนขึ้นจากขอบล่างของจอแล้วกระตุก ตอนนี้ใช้ bottom ควรลองอะไรก่อน', choices: ['เปลี่ยนไปใช้ margin-bottom แทน', 'เปลี่ยนไปใช้ transform: translateY()', 'ยืดเวลาแอนิเมชันให้นานขึ้น'], answer: 1, whyTh: 'bottom และ margin-bottom ต้องจัดตำแหน่งใหม่ทุกเฟรม การยืดเวลาก็ยังทำงานเท่าเดิมต่อเฟรม ส่วน transform เลื่อนแผ่นที่วาดไว้แล้วได้', link: { lesson: PIPE, step: 'cost' } },
      { askTh: 'เอาเมาส์ชี้การ์ดแล้วเปลี่ยนแค่สีพื้น เบราว์เซอร์ข้ามขั้นไหนได้', choices: ['ข้ามการลงสี', 'ข้ามการซ้อนชั้น', 'ข้ามการจัดตำแหน่ง', 'ข้ามไม่ได้สักขั้น'], answer: 2, whyTh: 'ขนาดและตำแหน่งยังเหมือนเดิม จึงเริ่มที่ลงสีได้ แล้วซ้อนชั้นต่อ', link: { lesson: PIPE, step: 'paint' } },
      { askTh: 'ฟังก์ชันเรียงข้อมูลใช้ 300 ms แล้วหน้าค้าง เพื่อนเสนอให้เติม async หน้าฟังก์ชัน จะเกิดอะไรขึ้น', choices: ['ยังค้างเหมือนเดิม เพราะรันบนเธรดหลัก', 'ไม่ค้าง เพราะงานย้ายไปเธรดอื่นแล้ว', 'ค้างครึ่งเดียว เพราะสลับกับการวาดจอ'], answer: 0, whyTh: 'async ไม่ได้ย้ายหรือแบ่งงานให้ ต้องแบ่งเป็นก้อนแล้วเว้นช่อง หรือย้ายไป Web Worker', link: { lesson: LOOP, step: 'long-task' } },
      { askTh: 'หน้าวิธีใช้สินค้า เนื้อหาเหมือนกันทุกคน แก้เดือนละครั้ง ควรเริ่มจากอะไร', choices: ['CSR ให้เบราว์เซอร์สร้างหน้าเอง', 'SSR สร้างใหม่ทุกครั้งที่มีคนเปิด', 'SSG สร้างไว้ก่อนตอน build'], answer: 2, whyTh: 'สร้างครั้งเดียวแล้วส่งไฟล์เดิมให้ทุกคนได้เลย คนเปิดเห็นเร็ว และเซิร์ฟเวอร์ไม่ต้องทำงานซ้ำ', link: { lesson: MODE, step: 'choose' } },
      { askTh: 'หน้า SSR แสดง "สวัสดีตอนเช้า" ตามเวลาเครื่อง แล้วมีคำเตือน hydration mismatch ควรแก้อย่างไร', choices: ['ซ่อนคำเตือนไว้ เพราะข้อความต่างกันนิดเดียว', 'รอบแรกแสดง "สวัสดี" แล้วเติมช่วงเวลาหลัง Hydration', 'ตั้งนาฬิกาของเซิร์ฟเวอร์ให้เป็นเวลาไทยทุกเครื่อง'], answer: 1, whyTh: 'รอบแรกต้องตรงกันทั้งสองฝั่ง การตั้งเวลาไทยยังพลาดกับผู้ใช้ในประเทศอื่น ส่วนการซ่อนคำเตือนไม่ได้ทำให้ข้อความถูก', link: { lesson: MODE, step: 'mismatch' } },
    ],
  },
  {
    type: 'spot',
    id: 'p05-lost-on-the-bus',
    titleTh: 'กด Tab แล้วไม่รู้ว่าอยู่ปุ่มไหน',
    hookTh: 'ผู้โดยสารเลือกที่นั่งรถทัวร์ด้วยคีย์บอร์ด แต่จอไม่บอกว่ากำลังอยู่ตรงไหน',
    minutes: 3,
    takeawayTh: 'คนใช้คีย์บอร์ดต้องเห็นว่าตัวเองอยู่ปุ่มไหน ถ้ากรอบเดิมไม่สวย ให้เปลี่ยนหน้าตา อย่าลบทิ้ง',
    story: {
      cast: {
        seat: { kind: 'screen', at: [190, 210], color: 'blue', title: 'เลือกที่นั่ง', lines: ['ที่นั่ง 3A', 'ที่นั่ง 3B', 'ที่นั่ง 4A (เต็ม)'], button: 'จองที่นั่ง', w: 280, what: 'หน้าที่ผู้โดยสารเห็น กด Tab ไปแล้วสองครั้งแต่ไม่มีอะไรเปลี่ยน' },
        rider: { kind: 'person', at: [560, 190], color: 'amber', label: 'ผู้โดยสาร', sub: 'ใช้คีย์บอร์ดอย่างเดียว', what: 'คนที่ใช้เมาส์ไม่ถนัด จึงกด Tab เพื่อเลื่อนไปทีละปุ่ม' },
        css: { kind: 'code', at: [360, 460], color: 'amber', title: 'หน้าตาของปุ่ม', lines: ['button { border-radius: 8px }', 'button:hover { background: #cdeaff }', 'button:focus { outline: none }', 'button:disabled { opacity: 0.5 }'], w: 500, what: 'โค้ดที่กำหนดหน้าตาปุ่มในแต่ละสถานะ' },
      },
      steps: {
        start: { show: ['seat', 'rider', 'css'], focus: ['seat', 'rider', 'css'] },
        fixed: { like: 'start', set: { seat: { hot: [1] }, css: { lines: ['button { border-radius: 8px }', 'button:hover { background: #cdeaff }', 'button:focus-visible { outline: 3px solid }', 'button:disabled { opacity: 0.5 }'], hot: [2] } }, hud: [{ label: 'อยู่ที่', value: '3B', tone: 'good' }] },
      },
    },
    start: 'start',
    promptTh: 'ผู้โดยสารกด Tab ไปถึงที่นั่ง 3B แล้ว แต่หน้าจอดูเหมือนเดิมทุกอย่าง จึงไม่กล้ากดจอง แตะบรรทัดที่ทำให้มองไม่เห็นตำแหน่ง',
    hintTh: 'เบราว์เซอร์วาดกรอบรอบปุ่มที่เลือกอยู่ให้อยู่แล้ว ลองหาว่าบรรทัดไหนเอากรอบนั้นออก',
    targets: [{ pick: 'css.2', titleTh: 'ใช่ บรรทัดนี้ลบกรอบที่บอกตำแหน่ง', whyTh: 'outline คือกรอบที่บอกว่ากำลังอยู่ปุ่มไหน เมื่อลบโดยไม่มีอะไรแทน คนใช้คีย์บอร์ดก็หลงทาง ใช้ :focus-visible แล้วกำหนดกรอบที่เข้ากับหน้าเว็บแทนได้', step: 'fixed', link: { lesson: 'p05-usable-without-a-mouse', step: 'where-am-i' } }],
    misses: {
      'css.0': 'บรรทัดนี้ทำให้มุมปุ่มมน ไม่เกี่ยวกับการบอกตำแหน่ง',
      'css.1': 'บรรทัดนี้เปลี่ยนสีตอนเอาเมาส์ชี้ ผู้โดยสารคนนี้ไม่ได้ใช้เมาส์ จึงไม่เคยเห็นสีนี้',
      'css.3': 'บรรทัดนี้ทำให้ที่นั่งที่เต็มแล้วดูจางลง ซึ่งช่วยบอกว่ากดไม่ได้',
      seat: 'หน้าจอแสดงผลของปัญหา ต้นเหตุอยู่ในโค้ดที่กำหนดหน้าตาปุ่ม',
      rider: 'ผู้โดยสารกดถูกแล้ว การเลื่อนด้วย Tab เป็นวิธีใช้เว็บตามปกติ',
    },
  },
]);
