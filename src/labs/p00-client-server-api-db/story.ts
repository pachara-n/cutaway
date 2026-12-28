import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';

const VB: [number, number, number, number] = [0, -38, 780, 480];

export function renderClientServerStory(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'big_picture':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'ภาพรวม 4 ชิ้นหลักของเว็บแอป: Client, Server, API และ Database',
          nodes: [
            { id: 'client', x: 120, y: 245, kind: 'laptop', color: 'blue', label: 'Client', sublabel: 'มือถือ / เบราว์เซอร์', visible: true },
            { id: 'server', x: 375, y: 245, kind: 'server', color: 'teal', label: 'Server', sublabel: 'ตัวคิดลอจิก', visible: true },
            { id: 'db', x: 635, y: 245, kind: 'database', color: 'emerald', label: 'Database', sublabel: 'ที่เก็บข้อมูลถาวร', visible: true },
          ],
          links: [
            { id: 'c-s', from: { x: 180, y: 245 }, to: { x: 315, y: 245 }, visible: true, color: 'blue', label: 'API (คำขอ/คำตอบ)', labelTone: 'neutral', packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf' } },
            { id: 's-d', from: { x: 435, y: 245 }, to: { x: 575, y: 245 }, visible: true, color: 'emerald', label: 'SQL', labelTone: 'teal', packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#34d399' } },
          ],
        },
        hud: [
          { label: 'บทบาทหลัก', value: '3 ชั้น', tone: 'flow', icon: 'db' },
          { label: 'ภาษาคุยกัน', value: 'HTTP + JSON', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'cs-overview',
          icon: 'flag',
          title: 'ร้านอาหารเปรียบเทียบ',
          rows: [
            { label: 'Client', value: 'ลูกค้าดูเมนู', accent: 'teal' },
            { label: 'Server / API', value: 'พนักงาน+ครัว', accent: 'amber' },
            { label: 'Database', value: 'ตู้แช่เก็บของ', accent: 'teal' },
          ],
          footnote: 'เกือบทุกเว็บแอปในโลกมีโครง 3 ชั้นนี้เหมือนกัน',
        },
      };

    case 'client_role':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'Client คือหน้าจอที่ผู้ใช้กดและมองเห็น ไม่ควรเก็บความลับ',
          nodes: [
            { id: 'client', x: 165, y: 235, kind: 'laptop', color: 'teal', label: 'Client (หน้าบ้าน)', sublabel: 'HTML / CSS / JS', badge: 'ใครก็เปิดดูโค้ดได้!', badgeTone: 'amber', highlight: true, visible: true },
            { id: 'server', x: 455, y: 235, kind: 'server', color: 'slate', label: 'Server', dimmed: true, visible: true },
            { id: 'db', x: 645, y: 235, kind: 'database', color: 'slate', label: 'Database', dimmed: true, visible: true },
          ],
          links: [
            { id: 'c-s', from: { x: 228, y: 235 }, to: { x: 392, y: 235 }, visible: true, color: 'slate', dashed: true, dimmed: true, packet: { mode: 'none' } },
          ],
        },
        hud: [
          { label: 'รันที่ไหน', value: 'เครื่องผู้ใช้', tone: 'flow', icon: 'users' },
          { label: 'ความปลอดภัย', value: 'ห้ามเก็บคีย์ลับ', tone: 'warn', icon: 'shield' },
        ],
        noteCard: {
          id: 'cs-client',
          icon: 'flag',
          title: 'หน้าที่ของ Client',
          rows: [
            { label: 'แสดงผลหน้าจอ', value: 'UI / ปุ่ม / ฟอร์ม', accent: 'teal' },
            { label: 'เก็บความลับ', value: 'ห้ามเด็ดขาด!', accent: 'rose' },
          ],
          footnote: 'เปิด DevTools (F12) เมื่อไรก็เห็นโค้ดหน้าบ้านทั้งหมด',
        },
      };

    case 'server_role':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'Server คือคอมพิวเตอร์หลังบ้านที่เปิดรอ 24 ชั่วโมงและตรวจกฎทั้งหมด',
          nodes: [
            { id: 'client', x: 135, y: 235, kind: 'laptop', color: 'slate', label: 'Client', dimmed: true, visible: true },
            { id: 'server', x: 385, y: 235, kind: 'server', color: 'teal', label: 'Server (หลังบ้าน)', sublabel: 'เปิด 24 ชม.', badge: 'ตรวจสิทธิ์ + คิดเงิน', badgeTone: 'teal', highlight: true, visible: true },
            { id: 'db', x: 635, y: 235, kind: 'database', color: 'slate', label: 'Database', dimmed: true, visible: true },
          ],
          links: [
            { id: 'c-s', from: { x: 195, y: 235 }, to: { x: 322, y: 235 }, visible: true, color: 'teal', label: 'คำขอ', labelTone: 'teal', packet: { mode: 'forward', outboundColor: '#f59e0b' } },
          ],
        },
        hud: [
          { label: 'รันที่ไหน', value: 'คลาวด์ / ตู้เซิร์ฟ', tone: 'hit', icon: 'cpu' },
          { label: 'เชื่อถือได้ไหม', value: 'Trusted 100%', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'cs-server',
          icon: 'shield',
          title: 'ทำไมต้องเช็กที่ Server',
          rows: [
            { label: 'ราคาสินค้า', value: 'คำนวณหลังบ้าน', accent: 'teal' },
            { label: 'สิทธิ์เข้าถึง', value: 'ตรวจทุกคำขอ', accent: 'teal' },
          ],
          footnote: 'ผู้ใช้แก้ข้อมูลฝั่ง Client ได้เสมอ แต่แก้ Server ไม่ได้',
        },
      };

    case 'api_contract':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'API คือข้อตกลงกลางว่า Client จะสั่งอะไรได้บ้างและ Server จะตอบหน้าตาแบบไหน',
          nodes: [
            { id: 'client', x: 135, y: 235, kind: 'laptop', color: 'blue', label: 'Client', visible: true },
            { id: 'api', x: 380, y: 235, kind: 'doc', color: 'amber', label: 'API Contract', sublabel: 'POST /orders', badge: 'ส่ง/รับ JSON', badgeTone: 'amber', highlight: true, visible: true },
            { id: 'server', x: 625, y: 235, kind: 'server', color: 'teal', label: 'Server', visible: true },
          ],
          links: [
            { id: 'c-a', from: { x: 195, y: 235 }, to: { x: 320, y: 235 }, visible: true, color: 'amber', label: 'Request', labelTone: 'amber', packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf' } },
            { id: 'a-s', from: { x: 440, y: 235 }, to: { x: 565, y: 235 }, visible: true, color: 'teal', label: 'Response', labelTone: 'teal', packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399' } },
          ],
        },
        hud: [
          { label: 'รูปแบบข้อมูล', value: 'JSON', tone: 'warn', icon: 'zap' },
          { label: 'แยกหน้า-หลัง', value: 'อิสระต่อกัน', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'cs-api',
          icon: 'bolt',
          title: 'Request หน้าตาประมาณนี้',
          rows: [
            { label: 'POST /orders', value: 'สร้างออเดอร์', accent: 'amber' },
            { label: 'GET /orders/42', value: 'ดูรายละเอียด', accent: 'teal' },
          ],
          footnote: 'แอปมือถือ เว็บ หรือบอท เรียก API เส้นเดียวกันได้หมด',
        },
        codeSnippet: {
          language: 'http',
          caption: 'ตัวอย่าง Request & Response แบบ JSON',
          code: `GET /products/42 HTTP/1.1
Host: shop.example

HTTP/1.1 200 OK
Content-Type: application/json

{ "id": 42, "name": "คีย์บอร์ด", "price": 1990 }`,
        },
      };

    case 'http_verbs':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'HTTP Methods บอกเจตนา: GET อ่าน, POST สร้าง, PATCH แก้, DELETE ลบ',
          nodes: [
            { id: 'client', x: 135, y: 235, kind: 'laptop', color: 'blue', label: 'Client', badge: 'GET / POST / PATCH / DELETE', badgeTone: 'neutral', visible: true },
            { id: 'server', x: 465, y: 235, kind: 'server', color: 'teal', label: 'REST API', sublabel: '/products', highlight: true, visible: true },
          ],
          links: [
            { id: 'c-s', from: { x: 198, y: 235 }, to: { x: 400, y: 235 }, visible: true, color: 'teal', label: 'บอกเจตนาชัด', labelTone: 'teal', packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf' } },
          ],
        },
        hud: [
          { label: 'GET', value: 'อ่านอย่างเดียว', tone: 'flow', icon: 'db' },
          { label: 'POST', value: 'สร้างใหม่', tone: 'warn', icon: 'zap' },
        ],
        noteCard: {
          id: 'cs-verbs',
          icon: 'pulse',
          title: '4 คำสั่งที่ใช้ทุกวัน',
          rows: [
            { label: 'GET', value: 'ดึงดูข้อมูล', accent: 'teal' },
            { label: 'POST', value: 'สร้างของใหม่', accent: 'amber' },
            { label: 'PATCH / PUT', value: 'แก้ไขข้อมูล', accent: 'amber' },
            { label: 'DELETE', value: 'ลบข้อมูล', accent: 'rose' },
          ],
        },
      };

    case 'status_codes':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'HTTP Status Code แบ่งเป็น 3 กลุ่มหลัก: 2xx ผ่าน, 4xx เราส่งพลาด, 5xx Server พัง',
          nodes: [
            { id: 'client', x: 135, y: 235, kind: 'laptop', color: 'blue', label: 'Client', badge: 'อ่านเลขตัวหน้าก็รู้!', badgeTone: 'neutral', visible: true },
            { id: 'server', x: 465, y: 235, kind: 'server', color: 'amber', label: 'API Server', sublabel: '2xx · 4xx · 5xx', highlight: true, visible: true },
          ],
          links: [
            { id: 'c-s', from: { x: 198, y: 235 }, to: { x: 400, y: 235 }, visible: true, color: 'amber', label: 'ตอบกลับด้วยรหัส 3 หลัก', labelTone: 'amber', packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf' } },
          ],
        },
        hud: [
          { label: '2xx', value: 'สำเร็จ', tone: 'hit', icon: 'shield' },
          { label: '4xx', value: 'คำขอผิด', tone: 'warn', icon: 'alert' },
          { label: '5xx', value: 'Server พัง', tone: 'fault', icon: 'alert' },
        ],
        noteCard: {
          id: 'cs-status',
          icon: 'flag',
          title: 'รหัสที่เจอบ่อยสุด',
          rows: [
            { label: '200 / 201', value: 'สำเร็จ / สร้างแล้ว', accent: 'teal' },
            { label: '401 / 403', value: 'ยังไม่ล็อกอิน / ไม่มีสิทธิ์', accent: 'amber' },
            { label: '404', value: 'หาของไม่เจอ', accent: 'amber' },
            { label: '500 / 502 / 504', value: 'หลังบ้านพังหรือช้า', accent: 'rose' },
          ],
        },
      };

    case 'db_role':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'Database เก็บข้อมูลลงดิสก์ให้ไม่หายแม้รีสตาร์ท Server',
          nodes: [
            { id: 'server', x: 190, y: 235, kind: 'server', color: 'blue', label: 'Server', sublabel: 'รีสตาร์ทได้', visible: true },
            { id: 'db', x: 510, y: 235, kind: 'database', color: 'emerald', label: 'Database', sublabel: 'เก็บลง Disk ถาวร', badge: 'ปิดเปิดใหม่ไม่หาย', badgeTone: 'teal', highlight: true, visible: true },
          ],
          links: [
            { id: 's-d', from: { x: 252, y: 235 }, to: { x: 448, y: 235 }, visible: true, color: 'emerald', label: 'อ่าน / เขียนข้อมูล', labelTone: 'teal', packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#34d399' } },
          ],
        },
        hud: [
          { label: 'RAM ในแอป', value: 'ปิดแล้วหาย', tone: 'warn', icon: 'cpu' },
          { label: 'Disk ใน DB', value: 'อยู่ถาวร', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'cs-db',
          icon: 'shield',
          title: 'ทำไมไม่เก็บในตัวแปร',
          rows: [
            { label: 'ตัวแปรใน Server', value: 'รีสตาร์ทแล้วหายหมด', accent: 'rose' },
            { label: 'Database', value: 'เก็บถาวร + ค้นไว', accent: 'teal' },
          ],
          footnote: 'นอกจากนี้หลาย Server ยังแชร์ Database ก้อนเดียวกันได้',
        },
      };

    case 'cache_layer':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'เพิ่ม Cache ใน RAM ไว้ช่วยจำของที่คนถามซ้ำบ่อยๆ',
          nodes: [
            { id: 'client', x: 120, y: 245, kind: 'laptop', color: 'blue', label: 'Client', visible: true },
            { id: 'server', x: 370, y: 245, kind: 'server', color: 'teal', label: 'Server', visible: true },
            { id: 'cache', x: 370, y: 68, kind: 'bucket', color: 'emerald', label: 'Cache (Redis)', sublabel: 'จำของฮิตใน RAM', badge: 'ไวกว่า 10x+', badgeTone: 'teal', highlight: true, visible: true },
            { id: 'db', x: 625, y: 245, kind: 'database', color: 'slate', label: 'Database', sublabel: 'เก็บจริงบน Disk', dimmed: true, visible: true },
          ],
          links: [
            { id: 'c-s', from: { x: 180, y: 245 }, to: { x: 310, y: 245 }, visible: true, color: 'teal', packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf' } },
            { id: 's-k', from: { x: 370, y: 198 }, to: { x: 370, y: 145 }, visible: true, color: 'emerald', label: 'ถามก่อน', labelTone: 'teal', packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399' } },
            { id: 's-d', from: { x: 430, y: 245 }, to: { x: 565, y: 245 }, visible: true, color: 'slate', dashed: true, dimmed: true, packet: { mode: 'none' } },
          ],
        },
        hud: [
          { label: 'Cache (RAM)', value: '~1–3 ms', tone: 'hit', icon: 'zap' },
          { label: 'DB (Disk)', value: '~20–80 ms', tone: 'warn', icon: 'db' },
        ],
        noteCard: {
          id: 'cs-cache',
          icon: 'bolt',
          title: 'ความต่าง RAM vs Disk',
          rows: [
            { label: 'Cache (Redis)', value: 'เร็วมาก แต่มีจำกัด', accent: 'teal' },
            { label: 'Database', value: 'ช้ากว่า แต่เก็บถาวร', accent: 'amber' },
          ],
          footnote: 'เราใช้คู่กัน: DB เก็บของจริง, Cache จำสำเนาของที่ใช้บ่อย',
        },
      };

    case 'why_separate':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'แยก Client, Server และ Database เพื่อขยาย เปลี่ยน และดูแลง่ายขึ้น',
          nodes: [
            { id: 'client', x: 120, y: 245, kind: 'laptop', color: 'blue', label: 'Web / App', sublabel: 'หลายจอ', visible: true },
            { id: 'server', x: 375, y: 245, kind: 'server', color: 'teal', label: 'Server (×N)', sublabel: 'เพิ่มเครื่องได้', highlight: true, visible: true },
            { id: 'db', x: 630, y: 245, kind: 'database', color: 'emerald', label: 'Database', sublabel: 'แหล่งข้อมูลหลัก', visible: true },
          ],
          links: [
            { id: 'c-s', from: { x: 180, y: 245 }, to: { x: 315, y: 245 }, visible: true, color: 'blue', packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf' } },
            { id: 's-d', from: { x: 435, y: 245 }, to: { x: 570, y: 245 }, visible: true, color: 'emerald', packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#34d399' } },
          ],
        },
        hud: [
          { label: 'แก้หน้าบ้าน', value: 'ไม่กระทบ DB', tone: 'hit', icon: 'shield' },
          { label: 'คนเข้าเยอะ', value: 'เพิ่ม Server ได้', tone: 'hit', icon: 'cpu' },
        ],
        noteCard: {
          id: 'cs-why',
          icon: 'flag',
          title: 'แยกชั้นแล้วได้อะไร',
          rows: [
            { label: 'ปลอดภัย', value: 'ความลับอยู่หลังบ้าน', accent: 'teal' },
            { label: 'ใช้ซ้ำ', value: 'เว็บ+มือถือใช้ API เดียว', accent: 'teal' },
            { label: 'ขยายง่าย', value: 'ขยายเฉพาะชั้นที่หนัก', accent: 'amber' },
          ],
        },
      };

    default:
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'สรุปภาพรวม Client, Server, API, Database และ Cache',
          nodes: [
            { id: 'client', x: 120, y: 245, kind: 'laptop', color: 'blue', label: 'Client', visible: true },
            { id: 'server', x: 370, y: 245, kind: 'server', color: 'teal', label: 'Server / API', highlight: true, visible: true },
            { id: 'cache', x: 370, y: 68, kind: 'bucket', color: 'emerald', label: 'Cache', sublabel: 'RAM', visible: true },
            { id: 'db', x: 625, y: 245, kind: 'database', color: 'emerald', label: 'Database', sublabel: 'Disk', visible: true },
          ],
          links: [
            { id: 'c-s', from: { x: 180, y: 245 }, to: { x: 310, y: 245 }, visible: true, color: 'teal', packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf' } },
            { id: 's-k', from: { x: 370, y: 198 }, to: { x: 370, y: 145 }, visible: true, color: 'emerald', packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399' } },
            { id: 's-d', from: { x: 430, y: 245 }, to: { x: 565, y: 245 }, visible: true, color: 'emerald', packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#34d399' } },
          ],
        },
        hud: [
          { label: 'สถานะ', value: 'พร้อมลุยบทถัดไป', tone: 'hit', icon: 'shield' },
        ],
      };
  }
}
