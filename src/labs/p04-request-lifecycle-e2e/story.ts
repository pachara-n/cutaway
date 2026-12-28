import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';

const VB: [number, number, number, number] = [0, -38, 780, 480];

export function renderRequestLifecycleStory(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'enter_url':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'ผู้ใช้พิมพ์ชื่อเว็บ shop.example แล้วกด Enter',
          nodes: [
            { id: 'browser', x: 185, y: 240, kind: 'laptop', color: 'teal', label: 'Browser', sublabel: 'shop.example', badge: 'กด Enter!', badgeTone: 'teal', highlight: true, visible: true },
            { id: 'server', x: 525, y: 240, kind: 'server', color: 'slate', label: 'Web Server', sublabel: 'ยังไม่รู้ที่อยู่', dimmed: true, visible: true },
          ],
          links: [],
        },
        hud: [
          { label: 'เวลารวม', value: '0 ms', tone: 'flow', icon: 'clock' },
          { label: 'สถานะ', value: 'เพิ่งกด Enter', tone: 'flow', icon: 'zap' },
        ],
        noteCard: {
          id: 'rl-url',
          icon: 'flag',
          title: 'แยกส่วนประกอบ URL',
          rows: [
            { label: 'https://', value: 'แบบเข้ารหัส', accent: 'teal' },
            { label: 'shop.example', value: 'ชื่อร้าน (Domain)', accent: 'amber' },
            { label: '/products', value: 'หน้าที่ต้องการ', accent: 'teal' },
          ],
        },
      };

    case 'dns_lookup':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'เบราว์เซอร์ถาม DNS เพื่อแปลงชื่อเว็บเป็นเลข IP Address',
          nodes: [
            { id: 'browser', x: 140, y: 245, kind: 'laptop', color: 'blue', label: 'Browser', sublabel: 'ถามหา IP', visible: true },
            { id: 'dns', x: 390, y: 78, kind: 'doc', color: 'amber', label: 'DNS Server', sublabel: 'สมุดโทรศัพท์', badge: '203.0.113.42', badgeTone: 'amber', highlight: true, visible: true },
            { id: 'server', x: 615, y: 245, kind: 'server', color: 'slate', label: 'Web Server', dimmed: true, visible: true },
          ],
          links: [
            { id: 'b-d', from: { x: 195, y: 210 }, to: { x: 332, y: 112 }, visible: true, color: 'amber', label: 'อยู่เครื่องไหน?', labelTone: 'amber', packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf' } },
          ],
        },
        hud: [
          { label: 'เวลารวม', value: '18 ms', tone: 'warn', icon: 'clock' },
          { label: 'สถานี', value: 'DNS', tone: 'warn', icon: 'db' },
        ],
        noteCard: {
          id: 'rl-dns',
          icon: 'flag',
          title: 'ทำไมต้องถาม DNS',
          rows: [
            { label: 'ชื่อคนอ่าน', value: 'shop.example' },
            { label: 'เลขเครื่องจริง', value: '203.0.113.42', accent: 'amber' },
          ],
          footnote: 'ถ้าจำไว้ใน Cache แล้ว ขั้นนี้ใช้ 0 ms',
        },
      };

    case 'dns_cache':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'เบราว์เซอร์จำเลข IP ไว้ใน Cache ไม่ต้องถาม DNS ซ้ำทุกคลิก',
          nodes: [
            { id: 'browser', x: 140, y: 245, kind: 'laptop', color: 'teal', label: 'Browser', sublabel: 'จำ IP ไว้ 5 นาที', badge: 'Cache Hit!', badgeTone: 'teal', highlight: true, visible: true },
            { id: 'dns', x: 390, y: 78, kind: 'doc', color: 'slate', label: 'DNS Server', sublabel: 'ไม่ต้องถามซ้ำ', dimmed: true, visible: true },
            { id: 'server', x: 615, y: 245, kind: 'server', color: 'blue', label: 'Web Server', sublabel: '203.0.113.42', visible: true },
          ],
          links: [
            { id: 'b-d', from: { x: 195, y: 210 }, to: { x: 332, y: 112 }, visible: true, color: 'slate', dashed: true, dimmed: true, packet: { mode: 'none' } },
          ],
        },
        hud: [
          { label: 'เวลารวม', value: '18 ms', tone: 'hit', icon: 'clock' },
          { label: 'ครั้งถัดไป', value: '0 ms (จำไว้)', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'rl-dns-cache',
          icon: 'bolt',
          title: 'ทำไมเข้าครั้งที่ 2 เร็วกว่า',
          rows: [
            { label: 'ครั้งแรก', value: '~18 ms', accent: 'amber' },
            { label: 'ครั้งต่อไป (TTL 5m)', value: '0 ms', accent: 'teal' },
          ],
        },
      };

    case 'tcp_handshake':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'เบราว์เซอร์ส่งสัญญาณทักทาย TCP 3 จังหวะเพื่อเปิดสายกับ Web Server',
          nodes: [
            { id: 'browser', x: 155, y: 240, kind: 'laptop', color: 'blue', label: 'Browser', visible: true },
            { id: 'server', x: 545, y: 240, kind: 'server', color: 'blue', label: 'Web Server', sublabel: '203.0.113.42', badge: 'พร้อมคุย!', badgeTone: 'teal', highlight: true, visible: true },
          ],
          links: [
            { id: 'b-s', from: { x: 218, y: 240 }, to: { x: 482, y: 240 }, visible: true, color: 'blue', label: 'ทักทาย 3 จังหวะ (TCP)', labelTone: 'neutral', packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf' } },
          ],
        },
        hud: [
          { label: 'เวลารวม', value: '38 ms', tone: 'flow', icon: 'clock' },
          { label: 'TCP', value: 'เปิดสายแล้ว', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'rl-tcp',
          icon: 'pulse',
          title: '3 จังหวะเปิดสาย',
          rows: [
            { label: '1. SYN', value: 'พร้อมคุยไหม?' },
            { label: '2. SYN-ACK', value: 'พร้อมแล้ว!' },
            { label: '3. ACK', value: 'งั้นเริ่มส่งของ', accent: 'teal' },
          ],
          footnote: 'ยิ่งเซิร์ฟเวอร์อยู่ไกล (คนละทวีป) ยิ่งเสียเวลารอจังหวะนี้',
        },
      };

    case 'https_tls':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'ตกลงกุญแจเข้ารหัส HTTPS / TLS เพื่อป้องกันคนดักอ่านข้อมูล',
          nodes: [
            { id: 'browser', x: 155, y: 240, kind: 'laptop', color: 'teal', label: 'Browser', badge: 'ตรวจใบรับรองผ่าน', badgeTone: 'teal', visible: true },
            { id: 'lock', x: 350, y: 98, kind: 'shield', color: 'emerald', label: 'TLS / HTTPS', sublabel: 'ล็อกกุญแจเข้ารหัส', highlight: true, visible: true },
            { id: 'server', x: 545, y: 240, kind: 'server', color: 'teal', label: 'Web Server', visible: true },
          ],
          links: [
            { id: 'b-s', from: { x: 218, y: 240 }, to: { x: 482, y: 240 }, visible: true, color: 'emerald', label: 'ท่อข้อมูลเข้ารหัสแล้ว', labelTone: 'teal', packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399' } },
          ],
        },
        hud: [
          { label: 'เวลารวม', value: '68 ms', tone: 'hit', icon: 'clock' },
          { label: 'ความปลอดภัย', value: 'HTTPS ล็อกแล้ว', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'rl-tls',
          icon: 'shield',
          title: 'กันอะไรได้บ้าง',
          rows: [
            { label: 'คนดัก Wi-Fi', value: 'อ่านไม่ออก', accent: 'teal' },
            { label: 'เว็บปลอม', value: 'จับได้จาก Cert', accent: 'teal' },
          ],
          footnote: 'ถ้าใบรับรองหมดอายุ เบราว์เซอร์จะขึ้นหน้าแดงเตือนทันที',
        },
      };

    case 'send_request':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'เบราว์เซอร์ส่งคำขอ GET /products แล้ว Web Server ไปค้นจาก Database',
          nodes: [
            { id: 'browser', x: 120, y: 245, kind: 'laptop', color: 'blue', label: 'Browser', visible: true },
            { id: 'server', x: 370, y: 245, kind: 'server', color: 'teal', label: 'Web Server', sublabel: 'รับ GET /products', highlight: true, visible: true },
            { id: 'db', x: 625, y: 245, kind: 'database', color: 'amber', label: 'Database', sublabel: 'ค้นหาสินค้า...', badge: '~32 ms', badgeTone: 'amber', visible: true },
          ],
          links: [
            { id: 'b-s', from: { x: 180, y: 245 }, to: { x: 310, y: 245 }, visible: true, color: 'teal', label: 'GET /products', labelTone: 'teal', packet: { mode: 'forward', outboundColor: '#f59e0b' } },
            { id: 's-d', from: { x: 430, y: 245 }, to: { x: 565, y: 245 }, visible: true, color: 'amber', label: 'SELECT สินค้า', labelTone: 'amber', packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#34d399' } },
          ],
        },
        hud: [
          { label: 'เวลารวม', value: '114 ms', tone: 'warn', icon: 'clock' },
          { label: 'กำลังทำ', value: 'ดึง Database', tone: 'warn', icon: 'db' },
        ],
        noteCard: {
          id: 'rl-fetch',
          icon: 'pulse',
          title: 'เวลาหายไปไหน',
          rows: [
            { label: 'DNS + TCP + TLS', value: '68 ms', accent: 'teal' },
            { label: 'App + Database', value: '46 ms', accent: 'amber' },
          ],
          footnote: 'เวลาเว็บช้า บ่อยครั้งเป็นที่คิวรี Database ช้า ไม่ใช่เน็ต',
        },
      };

    case 'render_page':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'Server ตอบ 200 OK กลับมาให้เบราว์เซอร์วาดหน้าร้านบนหน้าจอ',
          nodes: [
            { id: 'browser', x: 120, y: 245, kind: 'laptop', color: 'emerald', label: 'Browser', sublabel: 'วาดหน้าเว็บเสร็จ!', badge: '200 OK', badgeTone: 'teal', highlight: true, visible: true },
            { id: 'server', x: 370, y: 245, kind: 'server', color: 'teal', label: 'Web Server', visible: true },
            { id: 'db', x: 625, y: 245, kind: 'database', color: 'emerald', label: 'Database', dimmed: true, visible: true },
          ],
          links: [
            { id: 's-b', from: { x: 310, y: 245 }, to: { x: 180, y: 245 }, visible: true, color: 'emerald', label: 'ส่ง HTML / JSON กลับ', labelTone: 'teal', packet: { mode: 'forward', outboundColor: '#34d399' } },
          ],
        },
        hud: [
          { label: 'เวลารวม', value: '142 ms', tone: 'hit', icon: 'clock' },
          { label: 'STATUS', value: '200 OK', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'rl-done',
          icon: 'flag',
          title: 'ทั้งหมดใช้เวลาแค่',
          rows: [
            { label: 'ไป-กลับจนขึ้นหน้า', value: '142 ms', accent: 'teal' },
            { label: 'เทียบกับกะพริบตา', value: 'ไวกว่า 2 เท่า!', accent: 'teal' },
          ],
        },
      };

    case 'err_dns_502':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'จุดพังที่ 1: DNS หาไม่เจอ (NXDOMAIN) หรือ Web Server ตาย (502)',
          nodes: [
            { id: 'browser', x: 135, y: 245, kind: 'laptop', color: 'amber', label: 'Browser', badge: 'ขึ้น 502!', badgeTone: 'fault', visible: true },
            { id: 'dns', x: 390, y: 78, kind: 'doc', color: 'emerald', label: 'DNS ผ่านแล้ว', dimmed: true, visible: true },
            { id: 'server', x: 525, y: 245, kind: 'server', color: 'rose', label: 'App Server', sublabel: 'แครช / ปิดอยู่!', badge: '502 Bad Gateway', badgeTone: 'fault', fault: true, visible: true },
          ],
          links: [
            { id: 'b-s', from: { x: 198, y: 245 }, to: { x: 462, y: 245 }, visible: true, color: 'rose', fault: true, label: 'ต่อไม่ติด!', labelTone: 'fault', packet: { mode: 'forward', outboundColor: '#fb7185' } },
          ],
        },
        hud: [
          { label: 'NXDOMAIN', value: 'DNS พัง', tone: 'warn', icon: 'alert' },
          { label: '502', value: 'Server ตาย', tone: 'fault', icon: 'alert' },
        ],
        noteCard: {
          id: 'rl-502',
          icon: 'bolt',
          title: 'เช็กตรงไหนดี',
          rows: [
            { label: 'หาเว็บไม่เจอ', value: 'เช็ก DNS / โดเมน', accent: 'amber' },
            { label: '502 Bad Gateway', value: 'เช็กแอปแครช/ปิด', accent: 'rose' },
          ],
        },
      };

    case 'err_504':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'จุดพังที่ 2: Web Server ยังเปิดอยู่ แต่รอ Database นานเกินจนขึ้น 504',
          nodes: [
            { id: 'browser', x: 120, y: 245, kind: 'laptop', color: 'amber', label: 'Browser', badge: 'ขึ้น 504!', badgeTone: 'fault', visible: true },
            { id: 'server', x: 370, y: 245, kind: 'server', color: 'amber', label: 'Web Server', sublabel: 'ยังเปิดอยู่!', badge: 'รอเกิน 30 วิ', badgeTone: 'amber', visible: true },
            { id: 'db', x: 625, y: 245, kind: 'database', color: 'rose', label: 'Database', sublabel: 'คิวรีช้า/ค้าง!', badge: '504 Timeout', badgeTone: 'fault', fault: true, visible: true },
          ],
          links: [
            { id: 'b-s', from: { x: 180, y: 245 }, to: { x: 310, y: 245 }, visible: true, color: 'amber', packet: { mode: 'forward', outboundColor: '#fbbf24' } },
            { id: 's-d', from: { x: 430, y: 245 }, to: { x: 565, y: 245 }, visible: true, color: 'rose', fault: true, label: 'รอจนตัดสาย!', labelTone: 'fault', packet: { mode: 'forward', outboundColor: '#fb7185' } },
          ],
        },
        hud: [
          { label: '504', value: 'รอ DB หมดเวลา', tone: 'fault', icon: 'clock' },
          { label: 'จุดเช็กแรก', value: 'Slow Query', tone: 'warn', icon: 'db' },
        ],
        noteCard: {
          id: 'rl-504',
          icon: 'clock',
          title: '502 vs 504 จำให้แม่น',
          rows: [
            { label: '502', value: 'แอปไม่ตอบ/ดับ', accent: 'rose' },
            { label: '504', value: 'แอปตอบ แต่รอ DB ช้า', accent: 'amber' },
          ],
        },
      };

    default:
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'สรุป 4 ด่านของเส้นทางคำขอเว็บ',
          nodes: [
            { id: 'b', x: 120, y: 245, kind: 'laptop', color: 'blue', label: 'Browser', visible: true },
            { id: 'd', x: 370, y: 78, kind: 'doc', color: 'amber', label: 'DNS', sublabel: 'หา IP', visible: true },
            { id: 's', x: 370, y: 245, kind: 'server', color: 'teal', label: 'Web Server', sublabel: 'HTTPS + ลอจิก', highlight: true, visible: true },
            { id: 'db', x: 625, y: 245, kind: 'database', color: 'emerald', label: 'Database', sublabel: 'ดึงข้อมูล', visible: true },
          ],
          links: [
            { id: 'b-s', from: { x: 180, y: 245 }, to: { x: 310, y: 245 }, visible: true, color: 'teal', packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#2dd4bf' } },
            { id: 's-d', from: { x: 430, y: 245 }, to: { x: 565, y: 245 }, visible: true, color: 'emerald', packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#34d399' } },
            { id: 'b-dns', from: { x: 170, y: 205 }, to: { x: 318, y: 112 }, visible: true, color: 'amber', dashed: true, packet: { mode: 'none' } },
          ],
        },
        hud: [
          { label: 'เวลาปกติ', value: '~142 ms', tone: 'hit', icon: 'clock' },
          { label: 'FOUNDATIONS', value: '1 / 3 บท', tone: 'hit', icon: 'shield' },
        ],
      };
  }
}
