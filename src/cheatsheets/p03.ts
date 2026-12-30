import { defineSheet } from './types';

export default defineSheet({
  introTh: 'สามวิธีแรกคล้ายกันตรงที่รู้ว่าส่วนไหนข้ามได้ เลยไม่ต้องลองให้ครบทุกแบบ ส่วน Recursion ใช้กับของที่ซ้อนกันเป็นชั้น',
  picks: [
    { whenTh: 'ข้อมูลเรียงแล้ว และหาสองค่าที่รวมกันได้ตามเป้า', useTh: 'Two Pointers', link: { lesson: 'p03-two-pointers', step: 'two-ends' } },
    { whenTh: 'รวมสองรายการที่เรียงแล้วให้เป็นรายการเดียว', useTh: 'ตัวชี้ฝั่งละตัว', link: { lesson: 'p03-two-pointers', step: 'merge' } },
    { whenTh: 'หาช่วงติดกันที่มีความยาวคงที่', useTh: 'Sliding Window ลบตัวออก บวกตัวเข้า', link: { lesson: 'p03-sliding-window', step: 'slide' } },
    { whenTh: 'หาช่วงติดกันที่ยาวที่สุดโดยไม่เกินงบ และไม่มีเลขติดลบ', useTh: 'ยืดทางขวา หดทางซ้าย', link: { lesson: 'p03-sliding-window', step: 'shrink' } },
    { whenTh: 'หาช่วงที่รวมได้พอดี และมีเลขติดลบ', useTh: 'ผลรวมสะสม (prefix sum)', link: { lesson: 'p03-sliding-window', step: 'prefix' } },
    { whenTh: 'หาจุดแรกที่คำตอบเปลี่ยนจากไม่เป็นใช่', useTh: 'Binary Search', link: { lesson: 'p03-binary-search-and-answer', step: 'yes-no' } },
    { whenTh: 'หาค่าที่น้อยที่สุดที่ยังใช้งานได้', useTh: 'เดาค่ากลาง แล้วลองว่าพอไหม', link: { lesson: 'p03-binary-search-and-answer', step: 'tray-search' } },
    { whenTh: 'ของที่ซ้อนกันโดยไม่รู้ว่ากี่ชั้น', useTh: 'Recursion ถามคำถามเดิมกับชิ้นข้างใน', link: { lesson: 'p03-recursion', step: 'same-question' } },
    { whenTh: 'Recursion ถามเรื่องเดิมซ้ำจนช้า', useTh: 'จดคำตอบที่เคยได้ไว้ แล้วเปิดดูก่อนคิดใหม่', link: { lesson: 'p03-recursion', step: 'asked-again' } },
  ],
  flow: {
    titleTh: 'ถามตัวเองตามลำดับนี้',
    items: [
      { nameTh: 'หาอะไร', noteTh: 'คู่ ช่วงติดกัน หรือจุดเปลี่ยน' },
      { nameTh: 'เรียงไหม', noteTh: 'Two Pointers แบบเริ่มจากสองปลาย ต้องเรียงข้อมูลก่อน' },
      { nameTh: 'ทิ้งอะไรได้', noteTh: 'บอกเหตุผลให้ได้ก่อนขยับตัวชี้' },
      { nameTh: 'ลองช่วงเล็กสุด', noteTh: 'คิดตอนเหลือสองช่อง ว่าลูปจบไหม' },
    ],
  },
  tables: [
    {
      titleTh: 'เทียบสามวิธี',
      cols: ['วิธี', 'ต้องมีอะไรก่อน', 'แต่ละรอบทำอะไร', 'จำนวนก้าว'],
      rows: [
        ['Two Pointers', 'ข้อมูลเรียงแล้ว', 'ทิ้งหนึ่งตัว', 'ไม่เกิน n'],
        ['Sliding Window', 'คำถามเรื่องช่วงติดกัน', 'เข้าหนึ่ง ออกเท่าที่จำเป็น', 'ไม่เกิน 2n'],
        ['Binary Search', 'คำตอบเปลี่ยนแค่ครั้งเดียว', 'ทิ้งราวครึ่งหนึ่ง', '1,000 ค่า ราว 10 ครั้ง'],
      ],
      noteTh: 'n คือจำนวนข้อมูล ยังไม่นับเวลาที่ใช้เรียงข้อมูล',
    },
    {
      titleTh: 'ขยับตัวไหนดี',
      cols: ['สถานการณ์', 'ขยับ', 'เพราะ'],
      rows: [
        ['ผลรวมสองปลายน้อยไป', 'left++', 'ตัวซ้ายจับกับตัวใหญ่สุดแล้ว'],
        ['ผลรวมสองปลายมากไป', 'right--', 'ตัวขวาจับกับตัวเล็กสุดแล้ว'],
        ['ช่วงรวมเกินงบ', 'start++', 'ต้องเอาตัวซ้ายออก'],
        ['ช่องกลางตอบว่าไม่', 'lo = mid + 1', 'mid ไม่ใช่คำตอบ'],
        ['ช่องกลางตอบว่าใช่', 'hi = mid', 'mid อาจเป็นตัวแรก'],
      ],
    },
  ],
  cards: [
    {
      titleTh: 'Two Pointers',
      points: ['เริ่มที่ค่าน้อยสุดและมากสุด', 'น้อยไปทิ้งซ้าย มากไปทิ้งขวา', 'หยุดเมื่อเจอ หรือเมื่อสองตัวเจอกัน'],
      code: 'const sum = a[left] + a[right]\nif (sum === target) return [left, right]\nif (sum < target) left++\nelse right--',
      watchTh: 'ใน JavaScript ต้องเรียงตัวเลขด้วย (a, b) => a - b',
      link: { lesson: 'p03-two-pointers', step: 'drop-left' },
    },
    {
      titleTh: 'Sliding Window',
      points: ['ยืดปลายขวาทีละตัว', 'ถ้าเกิน ให้หดปลายซ้ายจนพอ', 'จำค่าที่ดีที่สุดไว้ระหว่างทาง'],
      code: 'sum += a[end]\nwhile (sum > limit) {\n  sum -= a[start]\n  start++\n}\nbest = Math.max(best, end - start + 1)',
      watchTh: 'ถ้ามีเลขติดลบ การหดอาจทำให้ผลรวมเพิ่ม',
      link: { lesson: 'p03-sliding-window', step: 'over' },
    },
    {
      titleTh: 'ผลรวมสะสม (Prefix Sum)',
      points: ['จดยอดรวมตั้งแต่ต้นจนจบแต่ละช่อง', 'ยอดของช่วง = ยอดตอนจบ - ยอดก่อนเริ่ม', 'ใช้กับคำถามผลรวมพอดี แม้มีเลขติดลบ'],
      watchTh: 'อย่าลืมยอด 0 ก่อนเริ่ม ไม่อย่างนั้นจะพลาดช่วงที่เริ่มจากตัวแรก',
      link: { lesson: 'p03-sliding-window', step: 'prefix' },
    },
    {
      titleTh: 'Binary Search',
      points: ['ตั้งคำถามที่ตอบแค่ใช่หรือไม่', 'คำตอบต้องเป็นไม่ก่อน แล้วใช่ทั้งหมด', 'หยุดเมื่อ lo กับ hi เจอกัน'],
      code: 'while (lo < hi) {\n  const mid = Math.floor((lo + hi) / 2)\n  if (ok(mid)) hi = mid\n  else lo = mid + 1\n}',
      watchTh: 'เขียน lo = mid แล้วลูปอาจไม่จบ',
      link: { lesson: 'p03-binary-search-and-answer', step: 'ask-middle' },
    },
    {
      titleTh: 'Recursion',
      points: ['ต้องมีจุดที่ตอบได้เลย', 'ทุกครั้งที่เรียก ชิ้นงานต้องเล็กลง', 'เชื่อคำตอบของชั้นล่าง แล้วดูว่ารวมถูกไหม'],
      watchTh: 'ถ้าข้อมูลวนกลับมาที่เดิมได้ ให้จดว่าเคยไปที่ไหนแล้ว',
      link: { lesson: 'p03-recursion', step: 'up' },
    },
  ],
});
