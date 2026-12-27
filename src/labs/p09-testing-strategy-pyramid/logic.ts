import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';

export type TestingMode = 'ice_cream' | 'over_mocked' | 'trophy_balance' | 'mutation_check';

export interface TestingSimParams {
  mode: TestingMode;
  sliderValue: number;
  toggleOn: boolean;
  stepIdx?: number;
}

export function simulateTesting({
  mode,
  sliderValue,
  toggleOn: testBehavior,
}: TestingSimParams): StudioSimOutput {
  const testCount = Math.max(50, Math.min(500, sliderValue || 200));

  switch (mode) {
    case 'ice_cream': {
      const ciMinutes = Math.round(testCount * 0.14);
      const flakyRate = testBehavior ? 18 : 29;
      return {
        scene: {
          viewBox: [38, 30, 730, 390],
          ariaLabel: 'แผนภาพ Ice-Cream Cone ที่อัด E2E เยอะเกินจน CI ช้าและพังสุ่มบ่อย',
          nodes: [
            {
              id: 'e2e',
              x: 155,
              y: 225,
              kind: 'laptop',
              color: 'rose',
              label: 'E2E ผ่านเบราว์เซอร์',
              sublabel: `${Math.round(testCount * 0.7)} เคส (70%)`,
              badge: `Flaky ${flakyRate}%`,
              badgeTone: 'fault',
              visible: true,
              fault: true,
            },
            {
              id: 'ci',
              x: 410,
              y: 225,
              kind: 'queue',
              color: 'amber',
              label: 'ท่อ CI ค้างยาว',
              sublabel: `รอผล ${ciMinutes} นาที`,
              badge: 'ช้าเกินรอ!',
              badgeTone: 'fault',
              metaSlots: ['E2E', 'WAIT', 'RETRY'],
              visible: true,
              fault: true,
            },
            {
              id: 'unit',
              x: 655,
              y: 225,
              kind: 'cpu',
              color: 'slate',
              label: 'Unit / Integration',
              sublabel: `${Math.round(testCount * 0.3)} เคส (30%)`,
              badge: 'น้อยเกินไป',
              badgeTone: 'neutral',
              metaSlots: ['LOW'],
              visible: true,
              dimmed: true,
            },
          ],
          links: [
            {
              id: 'e-to-ci',
              from: { x: 218, y: 225 },
              to: { x: 348, y: 225 },
              visible: true,
              color: 'rose',
              label: 'เปิดเบราว์เซอร์ทุกเคส',
              labelTone: 'fault',
              fault: true,
              packet: { mode: 'forward', outboundColor: '#fb7185' },
            },
            {
              id: 'ci-to-u',
              from: { x: 472, y: 225 },
              to: { x: 595, y: 225 },
              visible: true,
              color: 'slate',
              dashed: true,
              label: 'พังแล้วไม่รู้บรรทัดไหน',
              labelTone: 'neutral',
              dimmed: true,
              packet: { mode: 'none' },
            },
          ],
          annotations: [
            {
              id: 'ice-note',
              x: 410,
              y: 92,
              text: 'Ice-Cream Cone: อัด E2E เยอะเกินทำให้ CI ช้าและ Flaky จนทีมเลิกเชื่อผลเทส',
              tone: 'fault',
              visible: true,
            },
          ],
        },
        hud: [
          { label: 'เวลารัน CI', value: `${ciMinutes} นาที`, tone: 'fault' },
          { label: 'โอกาส Flaky', value: `${flakyRate}%`, tone: 'fault' },
          { label: 'จับบั๊กจริง', value: '68%', tone: 'warn' },
          { label: 'แก้โค้ดง่าย', value: testBehavior ? 'ปานกลาง' : 'เปราะมาก', tone: 'fault' },
        ],
        captionTh:
          'Ice-Cream Cone (เน้น E2E): เปิดเบราว์เซอร์รันหลายร้อยเคสทำให้ CI ช้าหลายสิบนาทีและพังสุ่มจาก Network/Timing จนทีมเริ่มกดข้ามเทส!',
        codeSnippet: {
          language: 'ts',
          caption: '❌ หลุมพราง: ใช้ E2E ผ่านหน้าเว็บไปเทสกฎคำนวณส่วนลดที่ควรเป็น Unit Test',
          code: `// ❌ เปิดเบราว์เซอร์ + ล็อกอิน + กดตะกร้า เพียงเพื่อเช็กสูตรลด 10%
test('apply 10% coupon via full UI', async ({ page }) => {
  await page.goto('/login'); // ช้าและ Flaky จาก UI/Network
  // ควรแยกกฎคำนวณเป็น Pure Function แล้วเทสใน 1ms!
});`,
        },
      };
    }

    case 'over_mocked': {
      const ciSec = Math.max(4, Math.round(testCount * 0.04));
      return {
        scene: {
          viewBox: [38, 30, 730, 390],
          ariaLabel: 'แผนภาพการ Mock เกินจริงที่ Coverage 100% แต่บั๊ก SQL และ Contract หลุดขึ้น Production',
          nodes: [
            {
              id: 'unit',
              x: 150,
              y: 225,
              kind: 'cpu',
              color: 'amber',
              label: 'Unit Test (Mock หมด)',
              sublabel: 'Coverage 100% เขียว!',
              badge: `${ciSec} วินาที`,
              badgeTone: 'amber',
              metaSlots: ['MOCK', '100%'],
              visible: true,
            },
            {
              id: 'mock',
              x: 410,
              y: 225,
              kind: 'doc',
              color: 'rose',
              label: 'Mock DB ปลอม',
              sublabel: 'คืนค่าตามที่เราสั่งไว้',
              badge: 'ไม่เคยรัน SQL จริง',
              badgeTone: 'fault',
              metaSlots: ['FAKE', 'RETURN'],
              visible: true,
              fault: true,
            },
            {
              id: 'prod',
              x: 660,
              y: 225,
              kind: 'database',
              color: 'rose',
              label: 'Production DB',
              sublabel: 'Query พัง / Schema เพี้ยน!',
              badge: 'บั๊กหลุดขึ้นจริง!',
              badgeTone: 'fault',
              visible: true,
              fault: true,
            },
          ],
          links: [
            {
              id: 'u-to-m',
              from: { x: 212, y: 225 },
              to: { x: 348, y: 225 },
              visible: true,
              color: 'amber',
              label: testBehavior ? 'เช็กผลจาก Mock' : 'เช็กแค่ toHaveBeenCalled',
              labelTone: 'amber',
              packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#fbbf24' },
            },
            {
              id: 'm-to-p',
              from: { x: 472, y: 225 },
              to: { x: 598, y: 225 },
              visible: true,
              color: 'rose',
              dashed: true,
              label: 'ช่องว่างที่ไม่เคยเทส',
              labelTone: 'fault',
              fault: true,
              packet: { mode: 'none' },
            },
          ],
          annotations: [
            {
              id: 'mock-note',
              x: 410,
              y: 92,
              text: testBehavior
                ? 'Mock มากเกินไป = เทสแค่ว่าโค้ดคุยกับของปลอม ไม่รู้เลยว่า SQL/API จริงพังไหม'
                : 'เทสไส้ใน (toHaveBeenCalled): Refactor โค้ดนิดเดียวเทสแดงทั้งแถว ทั้งที่ฟีเจอร์ยังถูก!',
              tone: 'fault',
              visible: true,
            },
          ],
        },
        hud: [
          { label: 'Coverage', value: '100%', tone: 'warn' },
          { label: 'เวลารัน CI', value: `${ciSec} วินาที`, tone: 'hit' },
          { label: 'จับบั๊ก DB', value: '12%', tone: 'fault' },
          { label: 'Refactor ได้', value: testBehavior ? 'พอได้' : 'พังง่าย!', tone: 'fault' },
        ],
        captionTh:
          'กับดัก 100% Coverage: Mock ทุกอย่างจนไม่เคยรัน SQL หรือ HTTP จริง เทสเขียวไวมากแต่พอขึ้นเว็บจริง Query ผิดคอลัมน์พังทันที!',
        codeSnippet: {
          language: 'ts',
          caption: '❌ Over-Mocked: เทสเขียว 100% แต่ไม่ได้พิสูจน์เลยว่า SQL ทำงานถูกต้อง',
          code: `vi.spyOn(db, 'query').mockResolvedValue({ rows: [{ id: 1 }] });
const user = await getUser(1);
// ❌ ต่อให้เขียน SQL ผิดเป็น "SELCT * FORM users" เทสนี้ก็ยังเขียว!
expect(db.query).toHaveBeenCalledTimes(1);`,
        },
      };
    }

    case 'trophy_balance': {
      const ciSec = Math.max(25, Math.round(testCount * 0.22));
      const bugCatch = testBehavior ? 91 : 74;
      return {
        scene: {
          viewBox: [38, 30, 730, 390],
          ariaLabel: 'แผนภาพ Testing Trophy ที่สมดุลระหว่าง Unit, Integration กับ DB จริง และ E2E เส้นทางหลัก',
          nodes: [
            {
              id: 'unit',
              x: 145,
              y: 225,
              kind: 'cpu',
              color: 'blue',
              label: 'Unit (Pure Logic)',
              sublabel: 'สูตรคำนวณ/Edge Case',
              badge: '35% · <1วิ',
              badgeTone: 'teal',
              metaSlots: ['PURE', 'FAST'],
              visible: true,
            },
            {
              id: 'integration',
              x: 405,
              y: 225,
              kind: 'database',
              color: 'teal',
              label: 'Integration (DB จริง)',
              sublabel: 'API + SQL + AuthZ ครบ',
              badge: '55% · แกนหลัก!',
              badgeTone: 'teal',
              visible: true,
              highlight: true,
            },
            {
              id: 'e2e',
              x: 660,
              y: 225,
              kind: 'laptop',
              color: 'emerald',
              label: 'E2E (เส้นทางทำเงิน)',
              sublabel: 'Login → Checkout',
              badge: '10% · คัดเน้นๆ',
              badgeTone: 'teal',
              visible: true,
            },
          ],
          links: [
            {
              id: 'u-to-i',
              from: { x: 208, y: 225 },
              to: { x: 342, y: 225 },
              visible: true,
              color: 'blue',
              label: 'Types + Unit ไวมาก',
              labelTone: 'teal',
              packet: { mode: 'forward', outboundColor: '#38bdf8' },
            },
            {
              id: 'i-to-e',
              from: { x: 468, y: 225 },
              to: { x: 598, y: 225 },
              visible: true,
              color: 'teal',
              label: 'ต่อของจริง + คัด E2E',
              labelTone: 'teal',
              packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399' },
            },
          ],
          annotations: [
            {
              id: 'trophy-note',
              x: 405,
              y: 92,
              text: testBehavior
                ? 'Testing Trophy: เน้น Integration กับ DB จริง + เทสพฤติกรรม (Input → Output) ที่ไม่พังตอน Refactor'
                : 'ลองกดสลับสวิตช์ "เทสพฤติกรรม" ด้านล่าง จะเห็นว่าความทนทานตอน Refactor เพิ่มขึ้นทันที!',
              tone: testBehavior ? 'teal' : 'amber',
              visible: true,
            },
          ],
        },
        hud: [
          { label: 'เวลารัน CI', value: `${ciSec} วินาที`, tone: 'hit' },
          { label: 'จับบั๊กจริง', value: `${bugCatch}%`, tone: testBehavior ? 'hit' : 'warn' },
          { label: 'โอกาส Flaky', value: '2%', tone: 'hit' },
          { label: 'Refactor ได้', value: testBehavior ? 'มั่นใจสูง!' : 'เปราะง่าย', tone: testBehavior ? 'hit' : 'warn' },
        ],
        captionTh:
          'Testing Trophy สมดุลที่สุด: Static Types กันพิมพ์ผิด, Unit เทสสูตรคำนวณล้วน, Integration รันกับ DB/API จริงเป็นแกนหลัก และ E2E เฉพาะเส้นทางสำคัญ!',
        codeSnippet: {
          language: 'ts',
          caption: '✅ Integration Test: ยิง HTTP เข้า Handler จริง + ตรวจผลใน Test DB จริง',
          code: `test('POST /orders creates order and deducts stock', async () => {
  const res = await app.request('/orders', {
    method: 'POST',
    body: JSON.stringify({ itemId: 'sku-1', qty: 2 }),
  });
  expect(res.status).toBe(201);
  // ตรวจผลลัพธ์จริงใน Test Database แทนการ Mock
  const stock = await testDb.getStock('sku-1');
  expect(stock).toBe(8);
});`,
        },
      };
    }

    case 'mutation_check': {
      const mutationScore = testBehavior ? 88 : 42;
      return {
        scene: {
          viewBox: [38, 30, 730, 390],
          ariaLabel: 'แผนภาพ Mutation Testing แกล้งแก้โค้ดให้มีบั๊กเพื่อวัดว่าชุดเทสจับได้จริงไหม',
          nodes: [
            {
              id: 'mutant',
              x: 150,
              y: 225,
              kind: 'doc',
              color: 'violet',
              label: 'แกล้งใส่บั๊ก (Mutant)',
              sublabel: 'แก้ >= เป็น > หรือลบ if',
              badge: 'จำลองบั๊กจริง',
              badgeTone: 'violet',
              metaSlots: ['a >= b', '→ a > b'],
              visible: true,
            },
            {
              id: 'suite',
              x: 410,
              y: 225,
              kind: 'shield',
              color: testBehavior ? 'teal' : 'amber',
              label: 'ชุดเทสของเรา',
              sublabel: testBehavior ? 'Assert เงื่อนไขขอบครบ' : 'Assert หลวมเกินไป',
              badge: `ฆ่า Mutant ${mutationScore}%`,
              badgeTone: testBehavior ? 'teal' : 'amber',
              visible: true,
              highlight: testBehavior,
            },
            {
              id: 'verdict',
              x: 660,
              y: 225,
              kind: 'server',
              color: testBehavior ? 'emerald' : 'rose',
              label: testBehavior ? 'Mutant ถูกฆ่า!' : 'Mutant รอดชีวิต!',
              sublabel: testBehavior ? 'เทสแดงทันทีที่โค้ดเพี้ยน' : 'Coverage 100% แต่เทสยังเขียว!',
              badge: testBehavior ? 'เทสมีคุณภาพ' : 'จุดบอดของเทส',
              badgeTone: testBehavior ? 'teal' : 'fault',
              visible: true,
              fault: !testBehavior,
            },
          ],
          links: [
            {
              id: 'm-to-s',
              from: { x: 212, y: 225 },
              to: { x: 348, y: 225 },
              visible: true,
              color: 'violet',
              label: 'ฉีดบั๊กทีละจุด',
              labelTone: 'violet',
              packet: { mode: 'forward', outboundColor: '#a78bfa' },
            },
            {
              id: 's-to-v',
              from: { x: 472, y: 225 },
              to: { x: 598, y: 225 },
              visible: true,
              color: testBehavior ? 'teal' : 'rose',
              label: testBehavior ? 'จับได้ (Killed)' : 'หลุดรอด (Survived)',
              labelTone: testBehavior ? 'teal' : 'fault',
              fault: !testBehavior,
              packet: { mode: 'forward', outboundColor: testBehavior ? '#2dd4bf' : '#fb7185' },
            },
          ],
          annotations: [
            {
              id: 'mut-note',
              x: 410,
              y: 92,
              text: 'Line Coverage แค่บอกว่า "รันผ่านบรรทัดนั้น" แต่ Mutation Score บอกว่า "เทสจับบั๊กได้จริงไหม"',
              tone: 'violet',
              visible: true,
            },
          ],
        },
        hud: [
          { label: 'Coverage', value: '100%', tone: 'flow' },
          { label: 'Mutation', value: `${mutationScore}%`, tone: testBehavior ? 'hit' : 'fault' },
          { label: 'Mutant หลุด', value: `${100 - mutationScore}%`, tone: testBehavior ? 'hit' : 'fault' },
          { label: 'ความมั่นใจ', value: testBehavior ? 'เชื่อถือได้' : 'หลอกตา!', tone: testBehavior ? 'hit' : 'fault' },
        ],
        captionTh:
          'Mutation Testing: เครื่องมือจะแกล้งเปลี่ยนโค้ด (เช่น >= เป็น >) ถ้าชุดเทสเรายังเขียวแปลว่า Assertion อ่อนเกินไป แม้ Line Coverage จะ 100% ก็ตาม!',
        codeSnippet: {
          language: 'ts',
          caption: '✅ ตัวอย่าง Boundary Test ที่ฆ่า Mutant (age >= 18 → age > 18) ได้จริง',
          code: `// ถ้าเทสแค่ age=25 (Coverage 100%) Mutant "age > 18" จะรอด!
expect(canVote(17)).toBe(false);
expect(canVote(18)).toBe(true); // ← บรรทัดนี้ฆ่า Mutant ">= → >" ได้ทันที!`,
        },
      };
    }
  }
}
