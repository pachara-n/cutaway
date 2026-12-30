import { definePractice } from './types';

const linux = 'p11-linux-processes-signals-ports';
const docker = 'p11-vm-vs-containers-docker';
const release = 'p11-cicd-and-release-strategies';

const listen = "const server = app.listen(8080, '0.0.0.0')";
const people = (n: number, tone: 'rose' | 'amber' | 'emerald') => [{ label: 'จ่ายเงินไม่สำเร็จ', value: n, text: `${n.toLocaleString('en-US')} คน`, tone }];
const ten = (v: string) => Array.from({ length: 10 }, () => v);

export default definePractice([
  {
    type: 'spot',
    id: 'p11-half-uploaded',
    titleTh: 'ใบสมัครงานที่ไฟล์ขาดครึ่ง',
    hookTh: 'แอปมีโค้ดรับ SIGTERM อยู่แล้ว แต่ทุกครั้งที่อัปเดตก็ยังมีไฟล์ส่งไม่ครบ',
    minutes: 3,
    takeawayTh: 'การรับ SIGTERM ยังไม่พอ ต้องรอให้งานที่ค้างอยู่จบก่อน แล้วจึงสั่งจบโปรแกรม',
    promptTh: 'เว็บรับสมัครงานถูกอัปเดตตอนวินาทีที่ 3 ไฟล์ ข ต้องใช้เวลาส่ง 4 วินาที แต่ขาดไปตอนส่งได้ 2 วินาที แตะบรรทัดที่เป็นต้นเหตุ',
    hintTh: 'ดูว่าโปรแกรมจบทันทีเพราะบรรทัดไหน ทั้งที่ยังมีงานค้างอยู่',
    start: 'broken',
    targets: [
      {
        pick: 'code.3', titleTh: 'ใช่ บรรทัดนี้จบโปรแกรมโดยไม่รอ', step: 'fixed', link: { lesson: linux, step: 'graceful' },
        whyTh: 'server.close() เริ่มปิดแล้วทำบรรทัดถัดไปต่อทันที ไม่ได้หยุดรอ process.exit(0) จึงตัดไฟล์ ข ทิ้ง ย้ายคำสั่งจบไปไว้ในวงเล็บของ server.close มันจะถูกเรียกเมื่องานสุดท้ายเสร็จ',
      },
    ],
    misses: {
      'code.0': 'บรรทัดนี้เปิดรับคนจากข้างนอกที่พอร์ต 8080 ได้ถูกต้องแล้ว ไฟล์ ก ก็ส่งเข้ามาได้ครบ',
      'code.1': 'การดัก SIGTERM เป็นสิ่งที่ควรทำ ปัญหาอยู่ที่สิ่งที่ทำหลังจากได้รับสัญญาณ',
      'code.2': 'บรรทัดนี้หยุดรับงานใหม่ได้ถูกแล้ว และไม่ได้ตัดงานเดิม ลองดูบรรทัดที่ทำงานต่อจากมันทันที',
      time: 'เส้นเวลาแสดงผลที่เกิดขึ้น ต้นเหตุอยู่ในโค้ดที่ทำงานตอนวินาทีที่ 3',
      files: 'ตารางแสดงไฟล์ที่ขาดไปแล้ว ลองหาว่าโค้ดบรรทัดไหนทำให้แอปปิดก่อนส่งเสร็จ',
    },
    story: {
      cast: {
        code: { kind: 'code', at: [360, 130], color: 'violet', title: 'server.js', w: 500, lines: [listen, "process.on('SIGTERM', () => {", '  server.close()', '  process.exit(0)', '})'], what: 'โค้ดที่ทำงานเมื่อระบบขอให้แอปปิด' },
        time: {
          kind: 'lanes', at: [360, 325], color: 'blue', w: 640, span: 8, cursor: 3, label: 'วินาทีที่ 0 ถึง 8',
          lanes: [{ name: 'ไฟล์ ก', items: [{ at: 0, len: 2, text: 'ส่งครบ', tone: 'emerald' }] }, { name: 'ไฟล์ ข', items: [{ at: 1, len: 2, text: 'ขาด', tone: 'rose' }] }, { name: 'แอป', items: [{ at: 0, len: 3, text: 'ทำงาน', tone: 'blue' }] }],
          what: 'เส้นตั้งคือตอนที่แอปได้รับ SIGTERM',
        },
        files: { kind: 'table', at: [360, 510], color: 'rose', cols: ['ไฟล์', 'ต้องใช้', 'ส่งได้'], rows: [['ก', '2 วินาที', '2 วินาที'], ['ข', '4 วินาที', '2 วินาที']], bad: [1], w: 440, what: 'ไฟล์ใบสมัครที่ระบบได้รับ' },
      },
      steps: {
        broken: { show: ['code', 'time', 'files'], focus: ['code', 'time', 'files'] },
        fixed: {
          show: ['code', 'time', 'files'], focus: ['code', 'time', 'files'],
          set: {
            code: { lines: [listen, "process.on('SIGTERM', () => {", '  server.close(() => process.exit(0))', '})'], hot: [2] },
            time: { lanes: [{ name: 'ไฟล์ ก', items: [{ at: 0, len: 2, text: 'ส่งครบ', tone: 'emerald' }] }, { name: 'ไฟล์ ข', items: [{ at: 1, len: 4, text: 'ส่งครบ', tone: 'emerald' }] }, { name: 'แอป', items: [{ at: 0, len: 3, text: 'ทำงาน', tone: 'blue' }, { at: 3, len: 2, text: 'ไม่รับใหม่', tone: 'amber' }] }] },
            files: { color: 'teal', rows: [['ก', '2 วินาที', '2 วินาที'], ['ข', '4 วินาที', '4 วินาที']], bad: [], hot: [1] },
          },
        },
      },
    },
  },
  {
    type: 'fix',
    id: 'p11-ticket-night',
    titleTh: 'เปลี่ยนโค้ดจ่ายเงินในคืนขายตั๋ว',
    hookTh: 'มีบั๊กที่ทีมยังไม่รู้ เลือกวิธีปล่อยที่ทำให้คนเดือดร้อนน้อยที่สุด',
    minutes: 4,
    takeawayTh: 'เราไม่รู้ล่วงหน้าว่ามีบั๊กตรงไหน แต่เลือกได้ว่าถ้ามีบั๊ก จะให้คนเจอกี่คน',
    promptTh: 'เว็บขายตั๋วละครเวทีมี 10 เครื่อง งบเช่าเพิ่มได้อีก 1 เครื่อง ทุก 10 นาทีมีคนจ่ายเงิน 3,000 คน โค้ดใหม่มีบั๊กที่ยังไม่มีใครรู้ บัตร 1 ใน 10 ใบจะจ่ายไม่ผ่าน และทีมใช้เวลา 10 นาทีกว่าจะเห็น ควรปล่อยอย่างไร',
    start: 'start',
    options: [
      {
        textTh: 'ปิดเว็บ 5 นาที แล้วเปลี่ยนทั้ง 10 เครื่องพร้อมกัน', step: 'stopAll', result: 'worse', titleTh: 'ดับก่อน แล้วทุกคนเจอบั๊ก', link: { lesson: release, step: 'by-hand' },
        whyTh: 'ช่วงปิดเว็บมีคนจ่ายไม่ได้ราว 1,500 คน พอเปิดกลับมา ทุกคนใช้โค้ดใหม่ จึงมีอีก 300 คนที่จ่ายไม่ผ่านก่อนทีมจะเห็น รวมเป็น 1,800 คน',
      },
      {
        textTh: 'ลองบนเครื่องทดลองอีกหนึ่งวัน แล้วปล่อยให้ทุกคน', step: 'staging', result: 'worse', titleTh: 'ผ่านการทดลอง แต่เจอบั๊กตอนใช้จริง', link: { lesson: release, step: 'canary' },
        whyTh: 'การทดลองเพิ่มเป็นเรื่องดี แต่บนเครื่องทดลองมีแต่บัตรทดสอบ บั๊กที่เกิดกับบัตรจริงบางแบบจึงไม่โผล่ พอปล่อยให้ทุกคนพร้อมกันก็ยังมี 300 คนที่จ่ายไม่ผ่าน',
      },
      {
        textTh: 'ส่งลูกค้า 5% ไปเครื่องใหม่ก่อน แล้วดูตัวเลข', step: 'canary', result: 'solved', titleTh: 'มีคนเจอบั๊กแค่ 15 คน', link: { lesson: release, step: 'canary' },
        whyTh: 'ใน 10 นาที มีคนไปเครื่องใหม่ 150 คน จ่ายไม่ผ่าน 15 คน ทีมเห็นว่าเครื่องใหม่ผิดพลาด 10% จึงย้ายทุกคนกลับทันที และใช้เครื่องเพิ่มแค่ 1 เครื่องตามงบ',
      },
      {
        textTh: 'เปิดชุดใหม่ครบ 10 เครื่อง แล้วย้ายทุกคนไปพร้อมกัน', step: 'blueGreen', result: 'partial', titleTh: 'ถอยกลับเร็ว แต่ทุกคนเจอไปแล้ว', link: { lesson: release, step: 'blue-green' },
        whyTh: 'เว็บไม่ดับ และสลับกลับได้ในไม่กี่วินาทีเมื่อเห็นปัญหา แต่ 10 นาทีแรกทุกคนใช้โค้ดใหม่ จึงมี 300 คนจ่ายไม่ผ่าน และต้องเช่าเพิ่ม 10 เครื่อง เกินงบที่มี',
      },
    ],
    story: {
      cast: {
        crowd: { kind: 'person', at: [95, 230], color: 'amber', label: 'คนซื้อตั๋ว', what: 'มีคนจ่ายเงิน 3,000 คนทุก 10 นาที' },
        old: { kind: 'cells', at: [470, 160], color: 'blue', cells: ten('v1'), cellW: 42, label: 'โค้ดเดิม 10 เครื่อง', what: 'เครื่องที่ใช้งานอยู่ตอนนี้' },
        fresh: { kind: 'cells', at: [470, 310], color: 'teal', cells: ['v2'], cellW: 42, label: 'โค้ดใหม่ 1 เครื่อง', what: 'เครื่องที่ใช้โค้ดจ่ายเงินตัวใหม่' },
        plan: { kind: 'card', at: [470, 310], color: 'teal', title: 'รอปล่อย', lines: ['โค้ดจ่ายเงิน v2'], w: 220, what: 'โค้ดใหม่ที่ผ่านการทดสอบแล้ว แต่ยังไม่เคยเจอลูกค้าจริง' },
        hurt: { kind: 'bars', at: [360, 475], color: 'rose', w: 640, max: 1800, title: 'ใน 3,000 คนแรก หลังเริ่มปล่อย', bars: people(0, 'amber'), what: 'จำนวนคนที่จ่ายเงินไม่สำเร็จก่อนทีมจะเห็นปัญหา' },
      },
      wires: {
        toOld: { from: 'crowd', to: 'old', color: 'blue', straight: true },
        toNew: { from: 'crowd', to: 'fresh', color: 'amber', straight: true },
      },
      steps: {
        start: { show: ['crowd', 'old', 'plan', 'hurt'], focus: ['crowd', 'old', 'plan'], set: { hurt: { title: 'จำนวนคนที่จะเจอปัญหา', bars: [{ label: 'จ่ายเงินไม่สำเร็จ', value: 0, text: '?', tone: 'amber' }] } }, wires: { toOld: true }, hud: [{ label: 'เช่าเพิ่มได้', value: '1 เครื่อง' }] },
        stopAll: { show: ['crowd', 'fresh', 'hurt'], focus: ['crowd', 'fresh', 'hurt'], set: { fresh: { at: [470, 230], cells: ten('v2'), color: 'rose', label: 'เปลี่ยนพร้อมกันหลังปิดเว็บ 5 นาที' }, hurt: { title: 'ช่วงปิดเว็บ 1,500 คน และหลังเปิด 300 คน', bars: people(1800, 'rose') } }, wires: { toNew: true }, hud: [{ label: 'เว็บดับ', value: '5 นาที', tone: 'bad' }] },
        staging: { show: ['crowd', 'fresh', 'hurt'], focus: ['crowd', 'fresh', 'hurt'], set: { fresh: { at: [470, 230], cells: ten('v2'), color: 'rose', label: 'ทุกคนใช้โค้ดใหม่' }, hurt: { bars: people(300, 'rose') } }, wires: { toNew: { label: '100%' } }, hud: [{ label: 'ช้าออกไป', value: '1 วัน', tone: 'warn' }] },
        canary: { show: ['crowd', 'old', 'fresh', 'hurt'], focus: ['crowd', 'old', 'fresh', 'hurt'], set: { hurt: { color: 'teal', bars: people(15, 'emerald') } }, wires: { toOld: { label: '95%' }, toNew: { label: '5%' } }, hud: [{ label: 'เครื่องเพิ่ม', value: '1', tone: 'good' }] },
        blueGreen: { show: ['crowd', 'old', 'fresh', 'hurt'], focus: ['crowd', 'old', 'fresh', 'hurt'], set: { old: { dim: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], label: 'ชุดเดิม เปิดรอไว้' }, fresh: { cells: ten('v2'), label: 'ชุดใหม่ 10 เครื่อง' }, hurt: { bars: people(300, 'rose') } }, wires: { toNew: { label: '100%' } }, hud: [{ label: 'เครื่องเพิ่ม', value: '10 เกินงบ', tone: 'warn' }] },
      },
    },
  },
  {
    type: 'fix',
    id: 'p11-key-in-commit',
    titleTh: 'คีย์แผนที่หลุดขึ้นไปกับโค้ด',
    hookTh: 'เพิ่งรู้ว่าคีย์อยู่ในโปรเจกต์สาธารณะมาสองชั่วโมง ทำอะไรก่อน',
    minutes: 3,
    takeawayTh: 'คีย์ที่หลุดแล้วต้องทำให้ใช้ไม่ได้ การซ่อนหรือลบไม่ได้เรียกมันกลับมา',
    promptTh: 'พีทส่งโค้ดแอปหาที่จอดรถขึ้นที่สาธารณะ แล้วเห็นว่ามีคีย์แผนที่ติดไปด้วย ตอนนี้มีคนใช้คีย์นี้จากที่อื่นแล้ว 900 ครั้ง ควรทำอะไรเป็นอย่างแรก',
    story: {
      cast: {
        maps: { kind: 'server', at: [360, 170], color: 'violet', label: 'บริการแผนที่', sub: 'รับคีย์เดิมอยู่', what: 'บริการที่คิดเงินตามจำนวนครั้งที่คีย์ถูกใช้' },
        app: { kind: 'phone', at: [130, 180], color: 'blue', label: 'แอปของพีท', what: 'แอปที่ใช้คีย์นี้อย่างถูกต้อง' },
        other: { kind: 'person', at: [590, 180], color: 'rose', label: 'คนอื่น', what: 'คนที่ได้คีย์ไปจากโค้ดสาธารณะ' },
        log: { kind: 'table', at: [360, 450], color: 'slate', title: 'สถานะตอนนี้', cols: ['เรื่อง', 'เป็นอย่างไร'], rows: [['คีย์ในไฟล์ล่าสุด', 'เห็นได้'], ['คีย์ในคอมมิตเก่า', 'เห็นได้'], ['คนอื่นใช้คีย์ได้ไหม', 'ได้']], bad: [2], w: 460, what: 'สามเรื่องที่ต้องดูพร้อมกัน' },
      },
      steps: {
        start: { focus: ['maps', 'app', 'other', 'log'], wires: { a: { from: 'app', to: 'maps', color: 'blue' }, b: { from: 'other', to: 'maps', color: 'rose' } }, hud: [{ label: 'คนอื่นใช้ไป', value: '900 ครั้ง', tone: 'bad' }] },
        remove: { focus: ['maps', 'app', 'other', 'log'], set: { log: { rows: [['คีย์ในไฟล์ล่าสุด', 'ลบแล้ว'], ['คีย์ในคอมมิตเก่า', 'เห็นได้'], ['คนอื่นใช้คีย์ได้ไหม', 'ได้']], bad: [1, 2] } }, wires: { a: { from: 'app', to: 'maps', color: 'blue' }, b: { from: 'other', to: 'maps', color: 'rose' } }, hud: [{ label: 'คนอื่นใช้ไป', value: '2,400 ครั้ง', tone: 'bad' }] },
        hide: { focus: ['maps', 'app', 'other', 'log'], set: { log: { rows: [['คีย์ในไฟล์ล่าสุด', 'คนใหม่ไม่เห็น'], ['คีย์ในคอมมิตเก่า', 'คนใหม่ไม่เห็น'], ['คนอื่นใช้คีย์ได้ไหม', 'ได้ ถ้าเคยคัดลอกไว้']], bad: [2] } }, wires: { a: { from: 'app', to: 'maps', color: 'blue' }, b: { from: 'other', to: 'maps', color: 'rose' } }, hud: [{ label: 'คนอื่นใช้ไป', value: '1,700 ครั้ง', tone: 'warn' }] },
        revoke: { focus: ['maps', 'app', 'other', 'log'], set: { maps: { sub: 'ไม่รับคีย์เดิมแล้ว' }, app: { sub: 'รอคีย์ใหม่' }, log: { color: 'teal', rows: [['คีย์ในไฟล์ล่าสุด', 'เห็นได้ แต่ใช้ไม่ได้'], ['คีย์ในคอมมิตเก่า', 'เห็นได้ แต่ใช้ไม่ได้'], ['คนอื่นใช้คีย์ได้ไหม', 'ไม่ได้']], bad: [], ok: [2] } }, wires: { b: { from: 'other', to: 'maps', color: 'rose', bad: true } }, hud: [{ label: 'คนอื่นใช้ไป', value: 'หยุดที่ 900', tone: 'good' }] },
      },
    },
    start: 'start',
    options: [
      { textTh: 'ลบคีย์ออกจากไฟล์ แล้วส่งโค้ดใหม่', step: 'remove', result: 'worse', titleTh: 'คอมมิตเก่ายังมีคีย์อยู่', whyTh: 'หน้าไฟล์ล่าสุดดูสะอาด แต่ย้อนดูคอมมิตเก่าก็ยังเห็น และคีย์ยังใช้ได้เหมือนเดิม ยอดจึงเพิ่มต่อ', link: { lesson: 'p11-config-and-secrets', step: 'history' } },
      { textTh: 'เปลี่ยนโปรเจกต์เป็นส่วนตัว', step: 'hide', result: 'partial', titleTh: 'คนใหม่ไม่เห็น แต่คนเก่ายังใช้ได้', whyTh: 'ช่วยไม่ให้มีคนได้คีย์เพิ่ม แต่คนที่คัดลอกไปแล้วยังใช้ต่อได้ ทำตามหลังได้ แต่ไม่ควรเป็นอย่างแรก', link: { lesson: 'p11-config-and-secrets', step: 'history' } },
      { textTh: 'ยกเลิกคีย์นี้ที่บริการแผนที่', step: 'revoke', result: 'solved', titleTh: 'คีย์ที่หลุดใช้ไม่ได้อีก', whyTh: 'แผนที่ในแอปจะหายไปสักพัก แต่ความเสียหายหยุดทันที จากนั้นออกคีย์ใหม่ เก็บไว้นอกโค้ด และจำกัดว่าใช้จากที่ไหนได้บ้าง', link: { lesson: 'p11-config-and-secrets', step: 'revoke' } },
    ],
  },
  {
    type: 'quiz',
    id: 'p11-first-week-on-server',
    titleTh: 'สัปดาห์แรกที่ดูแลเครื่องจริง',
    hookTh: 'แอปหายไปเอง สร้างอิมเมจช้า และเข้าเว็บไม่ได้ ห้าเรื่องที่เจอบ่อยหลังขึ้นเครื่องจริง',
    minutes: 4,
    takeawayTh: 'เริ่มจากอ่านสิ่งที่ระบบบอกเรา เช่น เลขตอนจบ พอร์ต และลำดับชั้นของอิมเมจ แล้วค่อยแก้ให้ตรงจุด',
    questions: [
      { askTh: 'แอปย่อรูปหยุดทำงานทุกครั้งที่มีคนส่งรูปขนาดใหญ่มาก และทิ้งเลข 137 ไว้ ควรตรวจอะไรก่อน', choices: ['รูปแบบไฟล์ภาพที่แอปรองรับได้', 'หน่วยความจำที่ใช้เทียบเพดาน', 'พอร์ตที่แอปรอรับอยู่', 'รหัสผ่านที่ใช้ต่อฐานข้อมูล'], answer: 1, whyTh: '137 คือ 128 บวก 9 แปลว่าโดน SIGKILL เมื่อเกิดพร้อมกับรูปใหญ่ จึงน่าสงสัยว่าใช้หน่วยความจำเกินเพดาน ส่วนข้อผิดพลาดในโค้ดมักจบด้วยเลขอื่น เช่น 1', link: { lesson: linux, step: 'exit-code' } },
      { askTh: 'แอป Python มี Dockerfile ที่ COPY . . แล้วค่อย pip install พอแก้ข้อความบนหน้าเว็บก็ต้องติดตั้งไลบรารีใหม่ ควรแก้อย่างไร', choices: ['รวมทุกคำสั่งไว้ในบรรทัดเดียวกัน', 'เปลี่ยนไปใช้เครื่องที่เร็วกว่าเดิม', 'ลบอิมเมจเก่าทิ้งก่อนสร้างทุกครั้ง', 'คัดลอก requirements.txt มาติดตั้งก่อนโค้ด'], answer: 3, whyTh: 'ชั้นติดตั้งจะทำใหม่เมื่อชั้นก่อนหน้าเปลี่ยน ถ้าก่อนหน้ามีแค่ requirements.txt การแก้หน้าเว็บก็ไม่กระทบ ส่วนการลบอิมเมจเก่าไม่ได้เปลี่ยนลำดับชั้น แก้โค้ดครั้งหน้าก็ยังต้องติดตั้งใหม่', link: { lesson: docker, step: 'cache-order' } },
      { askTh: 'แอปในคอนเทนเนอร์ขึ้นว่า listening on 127.0.0.1:5000 เปิดพอร์ตด้วย -p 5000:5000 แล้ว แต่เบราว์เซอร์เข้าไม่ได้ ควรแก้ตรงไหน', choices: ['ให้แอปฟังที่ 0.0.0.0', 'เปลี่ยนเป็นพอร์ต 8080', 'เริ่มคอนเทนเนอร์ใหม่'], answer: 0, whyTh: '-p พาคนจากข้างนอกมาถึงคอนเทนเนอร์แล้ว แต่แอปรับเฉพาะคนที่อยู่ข้างในด้วยกัน การเปลี่ยนเลขพอร์ตหรือเริ่มใหม่ไม่ได้เปลี่ยนเรื่องนี้', link: { lesson: linux, step: 'localhost' } },
      { askTh: 'v2 เลิกใช้คอลัมน์ fax แล้ว ทีมกำลังทยอยสลับจาก v1 เป็น v2 ทีละเครื่อง ควรลบคอลัมน์นี้เมื่อไร', choices: ['ก่อนเริ่มสลับเครื่องแรกเป็น v2', 'ทันทีที่สลับไปได้ครึ่งหนึ่งแล้ว', 'หลัง v1 หมดและไม่ต้องถอยกลับแล้ว'], answer: 2, whyTh: 'v1 ยังอ่านคอลัมน์ fax อยู่ ถ้าลบก่อน v1 หมด ลูกค้าที่ไปเจอ v1 จะเห็นหน้าผิดพลาด และถ้าลบแล้วก็ถอยกลับไป v1 ไม่ได้ด้วย', link: { lesson: release, step: 'contract' } },
      { askTh: 'ลองบนเครื่องทดลองผ่านหมด แต่บนเครื่องจริงพังเพราะได้ไลบรารีคนละเวอร์ชัน ทีมสร้างอิมเมจแยกกันสองรอบ ควรเปลี่ยนอะไร', choices: ['ทดสอบบนเครื่องทดลองให้นานขึ้น', 'ส่งอิมเมจที่ทดลองแล้วขึ้นเครื่องจริง', 'สร้างอิมเมจบนเครื่องจริงก่อนเสมอ', 'คัดลอกโค้ดขึ้นเครื่องจริงด้วยมือ'], answer: 1, whyTh: 'สร้างครั้งเดียวแล้วใช้ชิ้นเดิมทั้งสองที่ สิ่งที่ลองไปกับสิ่งที่ใช้จริงจึงมีไฟล์ชุดเดียวกัน ถ้าสร้างสองรอบ การทดลองนานขึ้นก็ยังไม่ได้ตรวจชิ้นที่ใช้จริง', link: { lesson: release, step: 'build-once' } },
    ],
  },
]);
