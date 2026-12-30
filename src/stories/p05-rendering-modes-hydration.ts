import { defineStory, type LaneItem } from '@/stage/types';

/** What the visitor experiences, in tenths of a second: blank until `see`, frozen until `use` */
const wait = (see: number, use: number): LaneItem[] => [
  { at: 0, len: see, text: 'จอว่าง', tone: 'rose' },
  ...(use > see ? [{ at: see, len: use - see, text: use - see > 8 ? 'เห็นแล้ว แต่กดไม่ติด' : 'กดไม่ติด', tone: 'amber' } as LaneItem] : []),
  { at: use, len: 27 - use, text: 'ใช้ได้', tone: 'emerald' },
];
const work = (...xs: Array<[number, number, string, LaneItem['tone']]>): LaneItem[] => xs.map(([at, len, text, tone]) => ({ at, len, text, tone }));

const csr = [{ name: 'เบื้องหลัง', items: work([0, 3, 'HTML', 'slate'], [3, 12, 'โหลดและรัน app.js', 'violet'], [15, 7, 'ขอข้อมูล', 'blue']) }, { name: 'ฟ้าเห็น', items: wait(22, 22) }];
const ssr = [{ name: 'เบื้องหลัง', items: work([0, 7, 'สร้าง HTML', 'blue'], [7, 12, 'โหลดและรัน app.js', 'violet'], [19, 3, 'ต่อสาย', 'teal']) }, { name: 'ฟ้าเห็น', items: wait(7, 22) }];
const ssg = [{ name: 'เบื้องหลัง', items: work([0, 3, 'HTML', 'slate'], [3, 12, 'โหลดและรัน app.js', 'violet'], [15, 3, 'ต่อสาย', 'teal']) }, { name: 'ฟ้าเห็น', items: wait(3, 18) }];
const isl = [{ name: 'เบื้องหลัง', items: work([0, 3, 'HTML', 'slate'], [3, 5, 'JS ของปุ่ม', 'violet']) }, { name: 'ฟ้าเห็น', items: wait(3, 8) }];

const full = ['<h1>นิยายสืบสวน</h1>', '<p>250 บาท</p>', '<button>ใส่ตะกร้า</button>'];

export default defineStory({
  cast: {
    html: { kind: 'code', at: [195, 170], color: 'slate', title: 'HTML ที่มาถึง', lines: ['<div id="root"></div>', '<script src="app.js"></script>'], what: 'ข้อความชุดแรกที่เบราว์เซอร์ได้รับ' },
    page: { kind: 'screen', at: [575, 230], color: 'teal', w: 200, title: 'ร้านหนังสือ', lines: ['นิยายสืบสวน', '250 บาท'], button: 'ใส่ตะกร้า', what: 'หน้าจอมือถือของฟ้า' },
    phone: { kind: 'person', at: [150, 420], color: 'amber', label: 'ฟ้า', what: 'ผู้ใช้ที่เปิดเว็บบนรถไฟ เน็ตไม่ค่อยเร็ว' },
    js: { kind: 'card', at: [195, 310], color: 'violet', title: 'app.js', lines: ['ขอข้อมูล แล้วสร้างหน้า'], what: 'โค้ด JavaScript ของทั้งหน้า ในตัวอย่างนี้ใช้เวลาโหลดและรัน 1.2 วินาที' },
    server: { kind: 'server', at: [100, 290], color: 'blue', label: 'เซิร์ฟเวอร์', what: 'เครื่องที่หาข้อมูลและประกอบ HTML ให้เสร็จก่อนส่ง' },
    edge: { kind: 'cloud', at: [100, 290], color: 'blue', label: 'ไฟล์ที่ทำไว้แล้ว', what: 'เซิร์ฟเวอร์ใกล้ผู้ใช้ที่เก็บไฟล์ HTML สำเร็จรูป (CDN)' },
    time: { kind: 'lanes', at: [360, 475], color: 'blue', w: 670, span: 27, lanes: csr, what: 'เส้นเวลา แถวบนคืองานเบื้องหลัง แถวล่างคือสิ่งที่ฟ้าเจอ ตัวเลขเป็นตัวอย่าง' },
    blankPage: { kind: 'screen', at: [180, 220], color: 'rose', w: 210, title: 'ร้านหนังสือ', lines: ['', '', ''], label: 'รอแบบที่ 1: รอเห็น', what: 'จอว่าง ยังไม่มีอะไรให้อ่าน' },
    parts: {
      kind: 'table', at: [215, 210], color: 'violet', title: 'ในหน้านี้มีอะไรบ้าง', cols: ['ส่วน', 'ต้องใช้ JavaScript'], w: 370,
      rows: [['ชื่อและราคา', 'ไม่ใช้'], ['เรื่องย่อ', 'ไม่ใช้'], ['รีวิว', 'ไม่ใช้'], ['ปุ่มใส่ตะกร้า', 'ใช้']], hot: [3], what: 'แยกดูทีละส่วน ว่าส่วนไหนต้องตอบสนองการกด',
    },
    today: { kind: 'code', at: [360, 130], color: 'violet', title: 'โค้ดเดียวกัน รันสองที่', lines: ['<p>สั่งวันนี้ {today()}</p>'], what: 'today() อ่านวันที่จากเครื่องที่รันมัน' },
    pick: {
      kind: 'table', at: [360, 300], color: 'teal', title: 'ร้านหนังสือของฟ้า', w: 640, cols: ['หน้า', 'ลักษณะ', 'เริ่มจาก'],
      rows: [['รีวิวหนังสือ', 'เหมือนกันทุกคน นานๆ แก้ที', 'SSG'], ['ราคาและสต็อก', 'เปลี่ยนทั้งวัน คนนอกเปิดดู', 'SSR'], ['หลังร้าน', 'ต้องล็อกอิน แก้ข้อมูลตลอด', 'CSR']], what: 'หนึ่งเว็บใช้หลายวิธีปนกันได้',
    },
    share: { kind: 'table', at: [360, 420], color: 'blue', title: 'มีคนเปิด 1,000 ครั้ง', w: 620, cols: ['แบบ', 'ใครสร้างหน้า', 'สร้างกี่รอบ'], rows: [['CSR', 'เครื่องของผู้ใช้', '1,000 รอบ กระจายกัน'], ['SSR', 'เซิร์ฟเวอร์ของเรา', '1,000 รอบ'], ['SSG', 'ทำไว้ก่อนขึ้นเว็บ', '1 รอบ']], hot: [2], what: 'งานเท่าเดิม แต่คนทำและจำนวนรอบต่างกัน' },
    bot: { kind: 'robot', at: [110, 300], color: 'slate', label: 'แอปแชต', sub: 'อ่านแค่ HTML', what: 'โปรแกรมที่เปิดลิงก์เพื่อทำภาพตัวอย่าง' },
    poor: { kind: 'card', at: [565, 160], color: 'rose', title: 'ภาพตัวอย่าง', lines: ['ร้านหนังสือ'], bad: [0], w: 220, label: 'HTML เปล่า', what: 'มีแค่ชื่อร้าน เพราะไม่มีเนื้อหาให้อ่าน' },
    rich: { kind: 'card', at: [565, 420], color: 'teal', title: 'ภาพตัวอย่าง', lines: ['นิยายสืบสวน', '250 บาท'], w: 220, label: 'HTML มีเนื้อหา', what: 'รู้ชื่อหนังสือและราคาจาก HTML ได้เลย' },
  },
  steps: {
    blank: {
      show: ['html', 'page', 'phone'], focus: ['html', 'page', 'phone'], set: { page: { at: [580, 380], color: 'rose', lines: ['', '', ''], button: '', w: 230 }, html: { hot: [0] } },
      wires: { draw: { from: 'html', to: 'page', color: 'rose', label: 'ไม่มีอะไรให้วาด', labelT: 0.35 } , look: { from: 'phone', to: 'page', color: 'amber', label: 'รอ', dashed: true } },
    },
    csr: {
      show: ['html', 'js', 'page', 'time'], focus: ['html', 'js', 'page', 'time'],
      wires: { load: { from: 'html', to: 'js', color: 'slate' }, build: { from: 'js', to: 'page', color: 'teal', label: 'สร้างหน้า' } },
      hud: [{ label: 'เห็นที่', value: '2.2 วิ', tone: 'bad' }, { label: 'กดได้ที่', value: '2.2 วิ' }],
    },
    ssr: {
      show: ['server', 'html', 'page', 'time'], focus: ['server', 'html', 'page', 'time'], set: { html: { at: [300, 160], lines: full, hot: [0, 1, 2] }, time: { lanes: ssr } },
      wires: { make: { from: 'server', to: 'html', color: 'blue' }, draw: { from: 'html', to: 'page', color: 'teal' } },
      hud: [{ label: 'เห็นที่', value: '0.7 วิ', tone: 'good' }, { label: 'กดได้ที่', value: '2.2 วิ' }],
    },
    'dead-button': {
      show: ['phone', 'js', 'page', 'time'], focus: ['phone', 'js', 'page', 'time'],
      set: { phone: { at: [100, 270] }, js: { at: [330, 145], lines: ['กำลังโหลด…'], w: 170 }, page: { color: 'rose' }, time: { lanes: ssr, cursor: 10 } },
      wires: { tap: { from: 'phone', to: 'page', color: 'rose', bad: true, label: 'กดแล้วเงียบ' } }, hud: [{ label: 'ตอนนี้', value: '1.0 วิ' }, { label: 'ปุ่ม', value: 'ยังไม่ทำงาน', tone: 'bad' }],
    },
    hydrate: {
      show: ['js', 'page', 'time'], focus: ['js', 'page', 'time'], set: { js: { at: [190, 220], title: 'app.js มาถึงแล้ว', lines: ['หาปุ่มเดิมในหน้า', 'กดแล้วเรียก addToCart()'] }, time: { lanes: ssr, cursor: 22 } },
      wires: { bind: { from: 'js', to: 'page', color: 'teal', label: 'ต่อสาย' } }, hud: [{ label: 'ตอนนี้', value: '2.2 วิ' }, { label: 'ปุ่ม', value: 'ใช้ได้', tone: 'good' }],
    },
    'two-waits': {
      show: ['blankPage', 'page', 'time'], focus: ['blankPage', 'page', 'time'], set: { page: { at: [530, 220], w: 210, color: 'amber', label: 'รอแบบที่ 2: รอใช้' }, time: { at: [360, 480], lanes: [{ name: 'CSR', items: wait(22, 22) }, { name: 'SSR', items: wait(7, 22) }] } },
      hud: [],
    },
    static: {
      show: ['edge', 'html', 'page', 'time'], focus: ['edge', 'html', 'page', 'time'], set: { html: { at: [300, 160], lines: full }, time: { lanes: ssg } },
      wires: { make: { from: 'edge', to: 'html', color: 'blue' }, draw: { from: 'html', to: 'page', color: 'teal' } }, hud: [{ label: 'เห็นที่', value: '0.3 วิ', tone: 'good' }, { label: 'กดได้ที่', value: '1.8 วิ' }],
    },
    'who-works': {
      show: ['phone', 'server', 'edge', 'share'], focus: ['phone', 'server', 'edge', 'share'], set: { phone: { at: [120, 170], label: 'ผู้ใช้' }, server: { at: [360, 170] }, edge: { at: [600, 170] } }, hud: [],
    },
    islands: {
      show: ['parts', 'page', 'time'], focus: ['parts', 'page', 'time'], set: { time: { lanes: isl } }, wires: { only: { from: 'parts.3', to: 'page', color: 'teal' } },
      hud: [{ label: 'เห็นที่', value: '0.3 วิ', tone: 'good' }, { label: 'กดได้ที่', value: '0.8 วิ', tone: 'good' }],
    },
    'link-preview': {
      show: ['bot', 'poor', 'rich'], focus: ['bot', 'poor', 'rich'], hud: [],
      wires: { a: { from: 'bot', to: 'poor', color: 'rose', label: 'CSR' }, b: { from: 'bot', to: 'rich', color: 'teal', label: 'SSR, SSG' } },
    },
    mismatch: {
      show: ['today', 'html', 'page'], focus: ['today', 'html', 'page'],
      set: { html: { at: [170, 370], title: 'เซิร์ฟเวอร์ (UTC)', lines: ['<p>', '  สั่งวันนี้ 1 มิ.ย.', '</p>'], bad: [1], w: 250 }, page: { at: [560, 370], w: 220, title: 'เบราว์เซอร์', lines: ['นิยายสืบสวน', 'สั่งวันนี้ 2 มิ.ย.'], bad: [1] } },
      wires: { a: { from: 'today', to: 'html', color: 'blue', label: '20:00 น.', flip: true }, b: { from: 'today', to: 'page', color: 'amber', label: '03:00 น.', flip: true }, ne: { from: 'html', to: 'page', color: 'rose', bad: true, flow: 'none', label: 'ไม่ตรงกัน' } },
    },
    choose: { show: ['pick', 'page'], focus: ['pick', 'page'], set: { page: { at: [360, 180], w: 260 }, pick: { at: [360, 400], hot: [0, 1, 2] } } },
    recap: {
      show: ['page', 'time'], focus: ['page', 'time'],
      set: { page: { at: [360, 160], w: 240 }, time: { at: [360, 420], lanes: [{ name: 'CSR', items: wait(22, 22) }, { name: 'SSR', items: wait(7, 22) }, { name: 'SSG', items: wait(3, 18) }, { name: 'Islands', items: wait(3, 8) }] } },
    },
  },
});
