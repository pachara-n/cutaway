import { definePractice } from './types';

export default definePractice([
  {
    type: 'fix',
    id: 'p06-slow-loans',
    titleTh: 'ประวัติการยืมที่โหลดช้า',
    hookTh: 'ห้องสมุดขอแค่ 10 รายการล่าสุด แต่ต้องรอเกินครึ่งวินาที',
    minutes: 4,
    takeawayTh: 'Index ที่เรียงตามคนก่อนแล้วตามวันที่ ทำให้อ่านเฉพาะแถวที่จะแสดงจริง และไม่ต้องเรียงใหม่',
    story: {
      cast: {
        sql: { kind: 'code', at: [195, 190], color: 'amber', title: 'คำสั่งของหน้าประวัติ', lines: ['SELECT * FROM loans', 'WHERE member_id = 88', 'ORDER BY borrowed_at DESC', 'LIMIT 10'], w: 320, what: 'ขอรายการยืมล่าสุด 10 รายการของสมาชิกหมายเลข 88' },
        idx: { kind: 'table', at: [545, 190], color: 'blue', title: 'index ของตาราง loans', cols: ['คอลัมน์'], rows: [['id']], w: 290, what: 'รายการ index ที่ตารางนี้มีอยู่' },
        work: { kind: 'bars', at: [360, 450], color: 'slate', title: 'งานที่ฐานข้อมูลต้องทำ (แถว)', w: 640, max: 2000000, bars: [{ label: 'อ่าน', value: 2000000, text: '2,000,000', tone: 'rose' }, { label: 'เรียง', value: 4000, text: '4,000', tone: 'amber' }, { label: 'แสดง', value: 10, text: '10', tone: 'teal' }], what: 'จำนวนแถวที่อ่าน เรียง และแสดงผล' },
      },
      steps: {
        start: { show: ['sql', 'idx', 'work'], focus: ['sql', 'idx', 'work'], hud: [{ label: 'เวลา', value: '600 ms', tone: 'bad' }, { label: 'อ่าน', value: '2,000,000', tone: 'bad' }] },
        fewer: {
          like: 'start', set: { sql: { lines: ['SELECT * FROM loans', 'WHERE member_id = 88', 'ORDER BY borrowed_at DESC', 'LIMIT 5'], bad: [3] }, work: { bars: [{ label: 'อ่าน', value: 2000000, text: '2,000,000', tone: 'rose' }, { label: 'เรียง', value: 4000, text: '4,000', tone: 'amber' }, { label: 'แสดง', value: 5, text: '5', tone: 'teal' }] } },
          hud: [{ label: 'เวลา', value: '600 ms', tone: 'bad' }, { label: 'อ่าน', value: '2,000,000', tone: 'bad' }],
        },
        member: {
          like: 'start', set: { sql: { hot: [1] }, idx: { rows: [['id'], ['member_id']], hot: [1] }, work: { bars: [{ label: 'อ่าน', value: 4000, text: '4,000', tone: 'amber' }, { label: 'เรียง', value: 4000, text: '4,000', tone: 'amber' }, { label: 'แสดง', value: 10, text: '10', tone: 'teal' }] } },
          wires: { use: { from: 'sql.1', to: 'idx.1', color: 'teal' } },
          hud: [{ label: 'เวลา', value: '15 ms', tone: 'warn' }, { label: 'อ่าน', value: '4,000', tone: 'warn' }],
        },
        pair: {
          like: 'start', set: { sql: { hot: [1, 2] }, idx: { rows: [['id'], ['member_id, borrowed_at']], hot: [1] }, work: { bars: [{ label: 'อ่าน', value: 10, text: '10', tone: 'teal' }, { label: 'เรียง', value: 0, text: 'ไม่ต้อง', tone: 'teal' }, { label: 'แสดง', value: 10, text: '10', tone: 'teal' }] } },
          wires: { use: { from: 'sql.1', to: 'idx.1', color: 'teal' } },
          hud: [{ label: 'เวลา', value: '1 ms', tone: 'good' }, { label: 'อ่าน', value: '10', tone: 'good' }],
        },
        scatter: {
          like: 'start', set: { sql: { bad: [1] }, idx: { rows: [['id'], ['book_id'], ['branch'], ['returned_at']], bad: [1, 2, 3] } },
          hud: [{ label: 'เวลา', value: '600 ms', tone: 'bad' }, { label: 'บันทึก 1 ครั้ง', value: 'เขียน 5 ที่', tone: 'bad' }],
        },
      },
    },
    start: 'start',
    promptTh: 'ตาราง loans มี 2 ล้านแถว สมาชิก 88 เป็นโรงเรียนที่เคยยืม 4,000 ครั้ง คุณจะแก้อย่างไรให้หน้านี้เร็วขึ้น',
    options: [
      { textTh: 'ลดจาก LIMIT 10 เหลือ LIMIT 5', step: 'fewer', result: 'worse', titleTh: 'เวลาแทบไม่เปลี่ยน', whyTh: 'LIMIT ตัดแถวตอนท้าย ฐานข้อมูลยังต้องอ่านทั้งตารางเพื่อหาว่า 5 รายการล่าสุดคือรายการไหน', link: { lesson: 'p06-query-plans-explain', step: 'removed' } },
      { textTh: 'สร้าง index ที่ member_id', step: 'member', result: 'partial', titleTh: 'ดีขึ้นมาก แต่ยังอ่านเกิน', whyTh: 'ไปหาแถวของสมาชิก 88 ได้ตรงๆ แล้ว แต่ index ไม่ได้เรียงวันที่ไว้ จึงต้องหยิบมาครบ 4,000 แถวแล้วเรียงเพื่อเลือก 10', link: { lesson: 'p06-query-plans-explain', step: 'sort' } },
      { textTh: 'สร้าง index (member_id, borrowed_at)', step: 'pair', result: 'solved', titleTh: 'อ่านแค่ 10 แถว', whyTh: 'รายการของสมาชิก 88 อยู่ติดกันและเรียงวันที่แล้ว ฐานข้อมูลเริ่มจากรายการล่าสุด อ่านครบ 10 ก็หยุด', link: { lesson: 'p06-indexing-deep-dive', step: 'column-order' } },
      { textTh: 'สร้าง index ให้คอลัมน์อื่นอีกสามตัวเผื่อไว้', step: 'scatter', result: 'worse', titleTh: 'อ่านเท่าเดิม แต่บันทึกหนักขึ้น', whyTh: 'คำสั่งนี้ไม่ได้ค้นด้วยคอลัมน์เหล่านั้น จึงยังอ่านทั้งตาราง ส่วนการยืมใหม่ทุกครั้งต้องเขียน index เพิ่มอีกสามที่', link: { lesson: 'p06-indexing-deep-dive', step: 'write-cost' } },
    ],
  },
  {
    type: 'trace',
    id: 'p06-two-branches',
    titleTh: 'แต้มสะสมจากสองสาขา',
    hookTh: 'สองสาขาเพิ่มแต้มให้ลูกค้าคนเดียวกันพร้อมกัน แต้มสุดท้ายจะเป็นเท่าไร',
    minutes: 5,
    takeawayTh: 'ถ้าค่าใหม่คิดจากค่าเดิม ให้ฐานข้อมูลคิดในคำสั่ง UPDATE พร้อมเงื่อนไข แล้วดูจำนวนแถวที่ถูกแก้',
    link: { lesson: 'p06-acid-isolation-levels', step: 'atomic-update' },
    story: {
      cast: {
        time: { kind: 'lanes', at: [360, 190], color: 'slate', w: 660, span: 12, label: 'เวลาเดินจากซ้ายไปขวา', lanes: [], what: 'สองสาขาทำงานในช่วงเวลาเดียวกัน' },
        code: { kind: 'code', at: [205, 440], color: 'amber', title: 'โค้ดของแต่ละสาขา', lines: ['p = SELECT points …', 'p = p + แต้มใหม่', 'UPDATE … SET points = p'], w: 330, what: 'วิธีเพิ่มแต้มที่ทุกสาขาใช้เหมือนกัน' },
        row: { kind: 'table', at: [550, 440], color: 'slate', title: 'แต้มของลูกค้า', cols: ['ชื่อ', 'points'], rows: [['ฟ้า', '100']], w: 240, what: 'แถวเดียวที่สองสาขาแก้พร้อมกัน' },
      },
      steps: {
        r1: {
          show: ['time', 'code', 'row'], focus: ['time', 'code', 'row'],
          set: { time: { lanes: [{ name: 'สาขา A', items: [{ at: 0, len: 2.6, text: 'อ่าน 100', tone: 'blue' }, { at: 2.6, len: 2.8, text: 'เขียน 150', tone: 'amber' }] }, { name: 'สาขา B', items: [{ at: 5.4, len: 2.6, text: 'อ่าน ?', tone: 'violet' }] }] }, code: { hot: [0] }, row: { rows: [['ฟ้า', '?']] } },
          hud: [{ label: 'สาขา A', value: 'ยังไม่ COMMIT', tone: 'warn' }],
        },
        a1: { like: 'r1', set: { row: { rows: [['ฟ้า', '100']] }, time: { lanes: [{ name: 'สาขา A', items: [{ at: 0, len: 2.6, text: 'อ่าน 100', tone: 'blue' }, { at: 2.6, len: 2.8, text: 'เขียน 150', tone: 'amber' }] }, { name: 'สาขา B', items: [{ at: 5.4, len: 2.6, text: 'อ่าน 100', tone: 'blue' }] }] } } },
        r2: {
          like: 'a1', set: { time: { lanes: [{ name: 'สาขา A', items: [{ at: 0, len: 2.6, text: 'อ่าน 100', tone: 'blue' }, { at: 2.6, len: 2.8, text: 'เขียน 150', tone: 'amber' }, { at: 8, len: 1.8, text: 'COMMIT', tone: 'emerald' }] }, { name: 'สาขา B', items: [{ at: 5.4, len: 2.6, text: 'อ่าน 100', tone: 'blue' }, { at: 9.8, len: 2.2, text: 'เขียน ?', tone: 'violet' }] }] }, code: { hot: [1, 2] }, row: { rows: [['ฟ้า', '150']] } },
          hud: [{ label: 'A เพิ่ม', value: '50' }, { label: 'B เพิ่ม', value: '30' }],
        },
        a2: {
          like: 'r2', set: { time: { lanes: [{ name: 'สาขา A', items: [{ at: 0, len: 2.6, text: 'อ่าน 100', tone: 'blue' }, { at: 2.6, len: 2.8, text: 'เขียน 150', tone: 'amber' }, { at: 8, len: 1.8, text: 'COMMIT', tone: 'emerald' }] }, { name: 'สาขา B', items: [{ at: 5.4, len: 2.6, text: 'อ่าน 100', tone: 'blue' }, { at: 9.8, len: 2.2, text: 'เขียน 130', tone: 'rose' }] }] }, row: { rows: [['ฟ้า', '130']], bad: [0], color: 'rose' } },
          hud: [{ label: 'ควรได้', value: '180' }, { label: 'ได้จริง', value: '130', tone: 'bad' }],
        },
        r3: {
          like: 'r1', set: { time: { lanes: [{ name: 'สาขา A', items: [{ at: 0, len: 3, text: 'บวก 50', tone: 'teal' }, { at: 3, len: 2, text: 'COMMIT', tone: 'emerald' }] }, { name: 'สาขา B', items: [{ at: 1, len: 4, text: 'รอแถวเดียวกัน', tone: 'slate' }, { at: 5, len: 3, text: 'บวก 30', tone: 'violet' }] }] }, code: { color: 'teal', lines: ['UPDATE customers', 'SET points = points + 30', "WHERE name = 'ฟ้า'"], hot: [1] }, row: { rows: [['ฟ้า', '?']] } },
          hud: [{ label: 'เริ่มจาก', value: '100' }],
        },
        a3: { like: 'r3', set: { row: { rows: [['ฟ้า', '180']], hot: [0], color: 'teal' } }, hud: [{ label: 'ควรได้', value: '180' }, { label: 'ได้จริง', value: '180', tone: 'good' }] },
        r4: {
          like: 'r1', set: { time: { lanes: [{ name: 'สาขา A', items: [{ at: 0, len: 3, text: 'แลก 150', tone: 'teal' }, { at: 3, len: 2, text: 'COMMIT', tone: 'emerald' }] }, { name: 'สาขา B', items: [{ at: 1, len: 4, text: 'รอแถวเดียวกัน', tone: 'slate' }, { at: 5, len: 4, text: 'แลก 150 ?', tone: 'violet' }] }] }, code: { color: 'teal', lines: ['UPDATE customers', 'SET points = points - 150', "WHERE name = 'ฟ้า'", '  AND points >= 150'], hot: [3] }, row: { rows: [['ฟ้า', '180']] } },
          hud: [{ label: 'เริ่มจาก', value: '180' }],
        },
        a4: {
          like: 'r4', set: { time: { lanes: [{ name: 'สาขา A', items: [{ at: 0, len: 3, text: 'แลก 150', tone: 'teal' }, { at: 3, len: 2, text: 'COMMIT', tone: 'emerald' }] }, { name: 'สาขา B', items: [{ at: 1, len: 4, text: 'รอแถวเดียวกัน', tone: 'slate' }, { at: 5, len: 4, text: 'แก้ได้ 0 แถว', tone: 'amber' }] }] }, row: { rows: [['ฟ้า', '30']], hot: [0], color: 'teal' } },
          hud: [{ label: 'แลกได้', value: '1 ครั้ง', tone: 'good' }, { label: 'แต้มเหลือ', value: '30', tone: 'good' }],
        },
      },
    },
    rounds: [
      { step: 'r1', askTh: 'ฐานข้อมูลเป็น PostgreSQL ใช้ Read Committed สาขา A เขียน 150 แล้วแต่ยังไม่ COMMIT สาขา B อ่านได้เท่าไร', choices: ['150 เพราะ A เขียนไปแล้ว', '100 เพราะ A ยังไม่ COMMIT', 'อ่านไม่ได้ ต้องรอ A'], answer: 1, after: 'a1', whyTh: 'Read Committed เห็นเฉพาะค่าที่ COMMIT แล้ว และใน PostgreSQL การอ่านธรรมดาไม่ต้องรอคนเขียน B จึงได้ 100' },
      { step: 'r2', askTh: 'A COMMIT แล้ว จากนั้น B เอา 100 ที่อ่านไว้บวก 30 แล้วเขียนกลับ แต้มสุดท้ายเป็นเท่าไร', choices: ['180 รวมของทั้งสองสาขา', '150 ของสาขา A', '130 ของสาขา B'], answer: 2, after: 'a2', whyTh: 'B คิดจากค่าเก่า แล้วเขียน 130 ทับ 150 แต้มที่ A เพิ่มให้ 50 จึงหายไป' },
      { step: 'r3', askTh: 'เปลี่ยนให้ทุกสาขาบวกแต้มในคำสั่ง UPDATE เลย คราวนี้ได้เท่าไร', choices: ['180', '130', '150'], answer: 0, after: 'a3', whyTh: 'B รอให้ A จบก่อน แล้วบวกจากค่าปัจจุบันคือ 150 จึงได้ 180 ครบทั้งสองสาขา' },
      { step: 'r4', askTh: 'ฟ้ามี 180 แต้ม สองสาขากดแลก 150 แต้มพร้อมกัน คำสั่งของ B จะเป็นอย่างไร', choices: ['แต้มติดลบเหลือ -120', 'แก้ได้ 0 แถว', 'แลกได้ แต้มเหลือ 30'], answer: 1, after: 'a4', whyTh: 'พอถึงคิว B แต้มเหลือ 30 เงื่อนไข points >= 150 ไม่ผ่าน จึงไม่มีแถวถูกแก้ แอปต้องดูจำนวนแถวแล้วแจ้งว่าแต้มไม่พอ' },
    ],
  },
  {
    type: 'quiz',
    id: 'p06-quick-check',
    titleTh: 'เช็กความเข้าใจเรื่องฐานข้อมูล',
    hookTh: 'ห้าเหตุการณ์สั้นๆ จากงานจริง เลือกทางที่เหมาะที่สุด',
    minutes: 4,
    takeawayTh: 'ก่อนแก้ ให้ถามว่าแถวหายไปขั้นไหน อ่านเกินไปเท่าไร และใครกำลังถือสายอยู่',
    questions: [
      {
        askTh: 'คลินิกมีหมอ 12 คน อยากแสดงทุกคนพร้อมนัดของวันนี้ ใช้ LEFT JOIN แล้วใส่ WHERE a.day = วันนี้ แต่หมอที่ไม่มีนัดหายไป ควรแก้อย่างไร',
        choices: ['เปลี่ยน LEFT JOIN เป็น JOIN ธรรมดา', 'ย้ายเงื่อนไขวันที่ไปไว้ใน ON', 'เพิ่ม ORDER BY ชื่อหมอต่อท้าย'], answer: 1,
        whyTh: 'WHERE ตัดแถวที่ช่องวันนัดเป็น NULL ทิ้ง ถ้าย้ายไป ON จะใช้เงื่อนไขตอนจับคู่ หมอที่ไม่มีนัดจึงยังอยู่', link: { lesson: 'p06-sql-semantics-joins-windows', step: 'on-fix' },
      },
      {
        askTh: 'ฝ่ายบัญชีอยากเห็นใบเบิกทุกใบ พร้อมยอดรวมของแผนกอยู่ข้างแต่ละใบ ควรใช้อะไร',
        choices: ['SUM(...) OVER (PARTITION BY แผนก)', 'SUM(...) กับ GROUP BY แผนก', 'HAVING SUM(...) > 0 ต่อท้ายคำสั่ง'], answer: 0,
        whyTh: 'Window function คำนวณยอดรวมโดยเก็บทุกแถวไว้ ส่วน GROUP BY แผนก จะเหลือแผนกละหนึ่งแถว ใบเบิกแต่ละใบจึงหายไป', link: { lesson: 'p06-sql-semantics-joins-windows', step: 'window' },
      },
      {
        askTh: 'หน้าบล็อกแสดง 30 โพสต์พร้อมชื่อผู้เขียน เดิมถามชื่อทีละโพสต์ ถ้ารวมรหัสผู้เขียนไปถามด้วย IN จะเหลือกี่คำสั่ง',
        choices: ['31 คำสั่ง', '30 คำสั่ง', '2 คำสั่ง', '15 คำสั่ง'], answer: 2,
        whyTh: 'คำสั่งแรกดึงโพสต์ คำสั่งที่สองดึงผู้เขียนทั้งหมดพร้อมกัน จำนวนโพสต์จะเพิ่มเท่าไรก็ยังเป็น 2', link: { lesson: 'p06-n-plus-one-and-pooling', step: 'batch' },
      },
      {
        askTh: 'Pool มี 5 สาย ถูกยืมหมดตลอด แต่ฐานข้อมูลแทบไม่มีงาน ในโค้ดมีการสร้างไฟล์ PDF 4 วินาทีระหว่าง BEGIN กับ COMMIT ควรทำอะไรก่อน',
        choices: ['เพิ่มเครื่องฐานข้อมูลให้แรงขึ้น', 'สร้าง index เพิ่มในทุกตาราง', 'เปิดสายใหม่เองทุกครั้งที่มีคำขอ', 'ย้ายการสร้าง PDF ไปหลัง COMMIT'], answer: 3,
        whyTh: 'สายถูกจองไว้เฉยๆ ระหว่างสร้างไฟล์ ถ้าจบงานฐานข้อมูลและคืนสายก่อน คำขออื่นก็ใช้ต่อได้ทันที', link: { lesson: 'p06-n-plus-one-and-pooling', step: 'slow-hold' },
      },
      {
        askTh: 'ฟาร์มมีบันทึกจากเซนเซอร์ 80 ล้านแถว แถวละ 40 คอลัมน์ รายงานใช้แค่ค่าเฉลี่ยอุณหภูมิรายเดือน แบบไหนเข้ากับงานรายงานนี้ที่สุด',
        choices: ['ฐานข้อมูลแบบ key-value', 'ฐานข้อมูลแบบคอลัมน์', 'ฐานข้อมูลแบบเอกสาร'], answer: 1,
        whyTh: 'รายงานใช้ไม่กี่คอลัมน์จากแถวจำนวนมาก แบบคอลัมน์อ่านเฉพาะก้อนที่ใช้ได้ ส่วนอีกสองแบบเหมาะกับการหยิบทีละรายการ', link: { lesson: 'p06-db-paradigms-storage', step: 'column-layout' },
      },
    ],
  },
  {
    type: 'fix',
    id: 'p06-deleted-bookings',
    titleTh: 'ลบการจองคลาสขนมผิดปี',
    hookTh: 'ตั้งใจลบของปีก่อน แต่การจองปีนี้หายไป 640 รายการ จะเอาคืนอย่างไร',
    minutes: 4,
    takeawayTh: 'กู้ไว้ข้างๆ ให้ใกล้ตอนก่อนพลาดที่สุด แล้วคัดลอกเฉพาะส่วนที่หาย ของใหม่ที่เข้ามาหลังจากนั้นจะยังอยู่',
    story: {
      cast: {
        day: { kind: 'lanes', at: [360, 160], color: 'blue', w: 640, span: 12, lanes: [{ name: 'วันนี้', items: [{ at: 0, len: 2, text: 'สำรอง ตี 1', tone: 'teal' }, { at: 2, len: 5.5, text: 'จองเพิ่ม 30', tone: 'blue' }, { at: 7.5, len: 1.8, text: 'ลบผิด', tone: 'rose' }, { at: 9.3, len: 2.7, text: 'จองใหม่ 25', tone: 'blue' }] }], what: 'ลบผิดตอน 11:20 ตอนนี้ 11:45 และยังมีคนจองเข้ามาเรื่อยๆ' },
        have: { kind: 'bars', at: [360, 420], color: 'slate', title: 'การจองปีนี้ที่มีในระบบ', w: 600, max: 665, bars: [{ label: 'ควรมี', value: 665, text: '665', tone: 'slate' }, { label: 'มีตอนนี้', value: 25, text: '25', tone: 'rose' }], what: 'ก่อนลบมี 640 รายการ หลังลบมีเพิ่มอีก 25 รายการ' },
      },
      steps: {
        start: { show: ['day', 'have'], focus: ['day', 'have'], hud: [{ label: 'ขาด', value: '640', tone: 'bad' }] },
        standby: { like: 'start', hud: [{ label: 'ขาด', value: '640', tone: 'bad' }, { label: 'เครื่องที่ตามสด', value: 'ลบตามแล้ว', tone: 'bad' }] },
        over: { like: 'start', set: { have: { bars: [{ label: 'ควรมี', value: 665, text: '665', tone: 'slate' }, { label: 'มีตอนนี้', value: 610, text: '610', tone: 'amber' }] } }, hud: [{ label: 'ขาด', value: '55', tone: 'warn' }] },
        aside: { like: 'start', set: { have: { bars: [{ label: 'ควรมี', value: 665, text: '665', tone: 'slate' }, { label: 'มีตอนนี้', value: 665, text: '665', tone: 'teal' }] } }, hud: [{ label: 'ขาด', value: '0', tone: 'good' }] },
        ask: { like: 'start', set: { have: { bars: [{ label: 'ควรมี', value: 665, text: '665', tone: 'slate' }, { label: 'มีตอนนี้', value: 145, text: '145', tone: 'rose' }] } }, hud: [{ label: 'ขาด', value: '520', tone: 'bad' }] },
      },
    },
    start: 'start',
    promptTh: 'โรงเรียนสอนทำขนมมีไฟล์สำรองทุกตี 1 เก็บบันทึกการเปลี่ยนแปลงไว้ด้วย และมีเครื่องที่ตามเครื่องหลักแบบสด ก่อนลบมีการจอง 640 รายการ โดย 30 รายการเพิ่งจองเช้านี้ ควรกู้แบบไหน',
    options: [
      { textTh: 'สลับไปใช้เครื่องที่ตามสด', step: 'standby', result: 'worse', titleTh: 'เครื่องนั้นก็ลบไปแล้ว', whyTh: 'เครื่องที่ตามสดทำตามทุกคำสั่งในเวลาไม่นาน รวมถึงคำสั่งลบ มันช่วยตอนเครื่องหลักเสีย แต่ครั้งนี้คนสั่งผิด', link: { lesson: 'p06-backups-and-safe-changes', step: 'replica' } },
      { textTh: 'กู้ไฟล์ตี 1 ทับฐานข้อมูลจริง', step: 'over', result: 'partial', titleTh: 'ได้คืน 610 แต่หายไป 55', whyTh: 'ไฟล์ตี 1 ไม่มี 30 รายการที่จองเช้านี้ และการเขียนทับทำให้ 25 รายการที่เข้ามาหลังลบหายไปด้วย', link: { lesson: 'p06-backups-and-safe-changes', step: 'gap' } },
      { textTh: 'กู้ไว้ข้างๆ ถึง 11:19 แล้วคัดลอกที่หายกลับมา', step: 'aside', result: 'solved', titleTh: 'ครบทั้ง 665 รายการ', whyTh: 'ไฟล์ตี 1 ต่อด้วยบันทึกถึงก่อนลบ ทำให้ได้ครบ 640 พอคัดลอกเฉพาะที่หายกลับไป อีก 25 รายการที่จองใหม่ก็ยังอยู่', link: { lesson: 'p06-backups-and-safe-changes', step: 'side-by-side' } },
      { textTh: 'ส่งข้อความให้ลูกค้าจองเข้ามาใหม่', step: 'ask', result: 'worse', titleTh: 'กลับมาแค่บางคน', whyTh: 'ในตัวอย่างนี้มีคนจองใหม่ 120 คน ที่เหลือไม่เห็นข้อความหรือคิดว่าจองไว้แล้ว ทั้งที่ข้อมูลเดิมยังกู้ได้', link: { lesson: 'p06-backups-and-safe-changes', step: 'rewind' } },
    ],
  },
]);
