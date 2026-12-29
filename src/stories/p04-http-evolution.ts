import { defineStory } from '@/stage/types';

const order = ['1', '3', '5', '1', '3', '5', '1', '1', '1', '1'];

export default defineStory({
  cast: {
    page: { kind: 'screen', at: [150, 210], color: 'amber', w: 230, title: 'album.example', lines: ['อัลบั้มค่ายปีนี้', 'กำลังโหลด…'], button: 'ดูทั้งหมด', label: 'เบราว์เซอร์', what: 'หน้าที่ต้องใช้หลายไฟล์จึงจะแสดงครบ' },
    server: { kind: 'server', at: [610, 210], color: 'blue', label: 'เซิร์ฟเวอร์', what: 'เครื่องที่ส่งไฟล์กลับมา' },
    files: { kind: 'table', at: [440, 450], color: 'slate', w: 420, cols: ['ไฟล์', 'คืออะไร', 'เวลาส่ง'], rows: [['A', 'รูปใหญ่', '600 ms'], ['B', 'ไฟล์สี', '200 ms'], ['C', 'โค้ดปุ่ม', '200 ms']], hot: [0, 1, 2], what: 'สามไฟล์ที่ใช้เป็นตัวอย่างทั้งบท' },
    time: { kind: 'lanes', at: [360, 440], color: 'slate', w: 660, span: 10, lanes: [{ name: 'สายเดียว', items: [{ at: 0, len: 6, text: 'A รูปใหญ่', tone: 'blue' }, { at: 6, len: 2, text: 'B', tone: 'amber' }, { at: 8, len: 2, text: 'C', tone: 'emerald' }] }], what: 'เวลาจากซ้ายไปขวา แต่ละช่องยาว 100 ms' },
    fa: { kind: 'cells', at: [240, 160], color: 'blue', cells: ['1', '1', '1', '1', '1', '1'], cellW: 52, label: 'รูป A เบอร์ 1', what: 'ชิ้นของรูปใหญ่ ทุกชิ้นติดเบอร์ 1' },
    fb: { kind: 'cells', at: [420, 310], color: 'amber', cells: ['3', '3'], hot: [0, 1], cellW: 52, label: 'ไฟล์ B เบอร์ 3', what: 'ชิ้นของไฟล์สี ทุกชิ้นติดเบอร์ 3' },
    fc: { kind: 'cells', at: [600, 450], color: 'emerald', cells: ['5', '5'], ok: [0, 1], cellW: 52, label: 'ไฟล์ C เบอร์ 5', what: 'ชิ้นของโค้ดปุ่ม ทุกชิ้นติดเบอร์ 5' },
    pipe: { kind: 'cells', at: [360, 190], color: 'amber', cells: order, hot: [1, 4], ok: [2, 5], cellW: 64, badge: 'การเชื่อมต่อเดียว ชิ้นซ้ายถึงก่อน', what: 'ชิ้นของหลายไฟล์สลับกันบนการเชื่อมต่อเดียว' },
    done: { kind: 'bars', at: [360, 430], color: 'slate', w: 640, max: 1000, title: 'ได้ไฟล์ครบเมื่อไร', bars: [{ label: 'B: HTTP/1.1', value: 800, text: '800 ms', tone: 'slate' }, { label: 'B: HTTP/2', value: 500, text: '500 ms', tone: 'emerald' }, { label: 'C: HTTP/1.1', value: 1000, text: '1000 ms', tone: 'slate' }, { label: 'C: HTTP/2', value: 600, text: '600 ms', tone: 'emerald' }, { label: 'A: HTTP/1.1', value: 600, text: '600 ms', tone: 'slate' }, { label: 'A: HTTP/2', value: 1000, text: '1000 ms', tone: 'amber' }], what: 'เวลาที่แต่ละไฟล์มาครบ ในตัวอย่างนี้' },
    net: { kind: 'table', at: [440, 440], color: 'slate', w: 440, title: 'แท็บ Network', cols: ['ไฟล์', 'Protocol', 'เวลา'], rows: [['album', 'h2', '210 ms'], ['camp.jpg', 'h3', '640 ms'], ['old-api', 'http/1.1', '330 ms']], hot: [0, 1], what: 'เครื่องมือในเบราว์เซอร์ที่บอกรุ่น HTTP ของแต่ละคำขอ' },
    alt: { kind: 'code', at: [500, 200], color: 'violet', title: 'คำตอบจากเว็บ', lines: ['HTTP/2 200', 'alt-svc: h3=":443"'], w: 300, hot: [1], what: 'บอกเบราว์เซอร์ว่าใช้ HTTP/3 ได้ที่พอร์ต 443' },
  },
  wires: {
    talk: { from: 'page', to: 'server', color: 'amber', flow: 'both' },
    a: { from: 'pipe.0', to: 'fa.0', color: 'blue', straight: true },
    b: { from: 'pipe.4', to: 'fb.1', color: 'amber', straight: true },
    c: { from: 'pipe.5', to: 'fc.1', color: 'emerald', straight: true },
  },
  steps: {
    'many-files': { show: ['page', 'server', 'files'], focus: ['page', 'server', 'files'], wires: { talk: { label: 'ขอ 3 ไฟล์' } } },
    'one-by-one': { show: ['page', 'server', 'time'], focus: ['page', 'server', 'time'], wires: { talk: { label: '1 การเชื่อมต่อ' } } },
    'big-first': {
      show: ['page', 'server', 'time'], focus: ['time', 'page'], set: { time: { at: [360, 450], cursor: 6, lanes: [{ name: 'A รูปใหญ่', items: [{ at: 0, len: 6, text: 'ส่ง 600', tone: 'blue' }] }, { name: 'B ไฟล์สี', items: [{ at: 0, len: 6, text: 'รอ 600', tone: 'rose' }, { at: 6, len: 2, text: 'ส่ง 200', tone: 'amber' }] }, { name: 'C โค้ดปุ่ม', items: [{ at: 0, len: 8, text: 'รอ 800', tone: 'rose' }, { at: 8, len: 2, text: 'ส่ง 200', tone: 'emerald' }] }] } },
      wires: { talk: true }, hud: [{ label: 'B ได้ครบเมื่อ', value: '800 ms', tone: 'bad' }],
    },
    'six-lines': {
      show: ['time'], set: { time: { at: [360, 330], lanes: [
        ...['A', 'B', 'C', 'D', 'E', 'F'].map((f, i) => ({ name: `สาย ${i + 1}`, items: [{ at: 0, len: 2, text: 'เชื่อมต่อ', tone: 'violet' as const }, { at: 2, len: [7, 3, 3, 4, 5, 6][i]!, text: `ไฟล์ ${f}`, tone: 'blue' as const }] })),
        { name: 'ไฟล์ G', items: [{ at: 0, len: 5, text: 'รอสายว่าง', tone: 'rose' }, { at: 5, len: 3, text: 'ใช้สาย 2 ต่อ', tone: 'amber' }] },
      ] } },
      hud: [{ label: 'เชื่อมต่อ', value: '6 ครั้ง', tone: 'warn' }],
    },
    cut: { show: ['fa', 'fb', 'fc'], focus: ['fa', 'fb', 'fc'] },
    interleave: { show: ['pipe', 'fa', 'fb', 'fc'], focus: ['pipe', 'fa', 'fb', 'fc'], set: { fa: { at: [190, 440] }, fb: { at: [450, 440] }, fc: { at: [620, 440] } }, wires: { a: true, b: true, c: true }, hud: [{ label: 'การเชื่อมต่อ', value: '1', tone: 'good' }] },
    finish: { show: ['pipe', 'done'], focus: ['pipe', 'done'], set: { pipe: { at: [360, 160] } } },
    'lost-piece': {
      show: ['pipe', 'fa', 'fb', 'fc'], focus: ['pipe', 'fa', 'fb', 'fc'], set: { pipe: { cells: ['1', '3', 'หาย', '1', '3', '5', '1', '1', '1', '1'], bad: [2], hot: [], ok: [], dim: [3, 4, 5, 6, 7, 8, 9] }, fa: { at: [190, 440], cells: ['1', 'รอ', 'รอ', 'รอ', 'รอ', 'รอ'] }, fb: { at: [450, 440], cells: ['3', 'รอ'], hot: [0] }, fc: { at: [620, 440], cells: ['หาย', 'รอ'], ok: [], bad: [0] } },
      wires: { a: true, x: { from: 'pipe.1', to: 'fb.0', color: 'amber', straight: true } }, hud: [{ label: 'ถึงแล้วแต่ต้องรอ', value: '7 ชิ้น', tone: 'bad' }],
    },
    quic: {
      show: ['pipe', 'fa', 'fb', 'fc'], focus: ['pipe', 'fa', 'fb', 'fc'], set: { pipe: { cells: ['1', '3', 'หาย', '1', '3', '5', '1', '1', '1', '1'], bad: [2], ok: [], dim: [5], badge: 'QUIC แยกลำดับให้แต่ละเบอร์' }, fa: { at: [190, 440] }, fb: { at: [450, 440] }, fc: { at: [620, 440], cells: ['หาย', 'รอ'], ok: [], bad: [0] } },
      wires: { a: true, b: true }, hud: [{ label: 'ถึงแล้วแต่ต้องรอ', value: '1 ชิ้น', tone: 'good' }],
    },
    'faster-start': {
      show: ['page', 'server', 'time'], focus: ['time', 'page', 'server'], set: { time: { at: [360, 460], span: 6, what: 'แต่ละช่วงคือการส่งไปกลับหนึ่งรอบ', lanes: [{ name: 'HTTP/2', items: [{ at: 0, len: 2, text: 'เชื่อมต่อ (TCP)', tone: 'violet' }, { at: 2, len: 2, text: 'เข้ารหัส (TLS)', tone: 'violet' }, { at: 4, len: 2, text: 'คำขอแรก', tone: 'amber' }] }, { name: 'HTTP/3', items: [{ at: 0, len: 2, text: 'ทำพร้อมกัน', tone: 'emerald' }, { at: 2, len: 2, text: 'คำขอแรก', tone: 'amber' }] }] } },
      wires: { talk: { label: 'ไปกลับ 100 ms' } }, hud: [{ label: 'HTTP/2 รอ', value: '200 ms' }, { label: 'HTTP/3 รอ', value: '100 ms', tone: 'good' }],
    },
    'check-it': { show: ['page', 'alt', 'net'], focus: ['page', 'alt', 'net'], set: { page: { lines: ['อัลบั้มค่ายปีนี้', 'รูปทั้งหมด 24 รูป'] } }, wires: { r: { from: 'alt', to: 'page', color: 'violet' } } },
    recap: { like: 'interleave' },
  },
});
