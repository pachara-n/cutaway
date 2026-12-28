import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';

const VB: [number, number, number, number] = [0, -38, 780, 480];

export function renderNapkinMathStory(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'question':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'โจทย์เริ่มต้น: ผู้ใช้ 100,000 คนต่อวัน เซิร์ฟเวอร์ 1 เครื่องรับไหวไหม',
          nodes: [
            { id: 'users', x: 180, y: 240, kind: 'laptop', color: 'blue', label: 'ผู้ใช้ 100,000/วัน', sublabel: 'คนละ ~20 ครั้ง/วัน', visible: true },
            { id: 'srv', x: 520, y: 240, kind: 'server', color: 'amber', label: '1 เครื่องพอไหม?', badge: 'ลองคิดเลขดู!', badgeTone: 'amber', highlight: true, visible: true },
          ],
          links: [
            { id: 'u-s', from: { x: 242, y: 240 }, to: { x: 458, y: 240 }, visible: true, color: 'amber', label: 'คำขอทั้งหมด', labelTone: 'amber', packet: { mode: 'forward', outboundColor: '#f59e0b' } },
          ],
        },
        hud: [
          { label: 'USERS / DAY', value: '100,000', tone: 'flow', icon: 'users' },
          { label: 'AVG REQ / S', value: '?', tone: 'warn', icon: 'zap' },
          { label: 'PEAK REQ / S', value: '?', tone: 'warn', icon: 'zap' },
          { label: 'SERVERS', value: '?', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'nm-brief',
          icon: 'flag',
          title: 'โจทย์จริง',
          rows: [
            { label: 'ผู้ใช้ต่อวัน (DAU)', value: '100,000 คน' },
            { label: 'เฉลี่ยคนละ', value: '20 req / วัน' },
            { label: 'อัปโหลดรูป', value: '10,000 รูป × 1 MB' },
          ],
          footnote: 'เราไม่ต้องคิดเป๊ะถึงทศนิยม แค่กะให้ถูกหลักก็พอ',
        },
      };

    case 'avg_rps':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'แปลงจำนวนคำขอต่อวันเป็นคำขอต่อวินาที',
          nodes: [
            { id: 'users', x: 180, y: 240, kind: 'laptop', color: 'blue', label: '2,000,000 req/วัน', sublabel: '100K × 20', visible: true },
            { id: 'srv', x: 520, y: 240, kind: 'server', color: 'teal', label: 'App Server', sublabel: 'เฉลี่ย ~23 req/s', badge: 'เบาหวิว!', badgeTone: 'teal', highlight: true, visible: true },
          ],
          links: [
            { id: 'u-s', from: { x: 242, y: 240 }, to: { x: 458, y: 240 }, visible: true, color: 'teal', label: '÷ 86,400 วิ/วัน', labelTone: 'teal', packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf' } },
          ],
        },
        hud: [
          { label: 'USERS / DAY', value: '100,000', tone: 'flow', icon: 'users' },
          { label: 'AVG REQ / S', value: '23', tone: 'hit', icon: 'zap' },
          { label: 'PEAK REQ / S', value: '?', tone: 'warn', icon: 'zap' },
          { label: 'SERVERS', value: '?', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'nm-rps',
          icon: 'clock',
          title: 'สูตรจำติดหัว',
          rows: [
            { label: '1 วันมีกี่วินาที?', value: '86,400 ≈ 100,000', accent: 'amber' },
            { label: '2,000,000 ÷ 86,400', value: '≈ 23 req/s', accent: 'teal' },
          ],
          footnote: 'หารด้วย 1 แสนในใจได้ไวมาก แค่นับตัดศูนย์ 5 ตัว',
        },
      };

    case 'peak_rps':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'ช่วงพีคโหลดจะพุ่งสูงกว่าค่าเฉลี่ยประมาณ 5 ถึง 10 เท่า',
          nodes: [
            { id: 'users', x: 180, y: 240, kind: 'laptop', color: 'amber', label: 'ช่วงเที่ยง / แคมเปญ', sublabel: 'คนแห่เข้าพร้อมกัน', visible: true },
            { id: 'srv', x: 520, y: 240, kind: 'server', color: 'amber', label: 'App Server', sublabel: 'พีค ~115–230 req/s', badge: 'เผื่อไว้ 5–10x', badgeTone: 'amber', highlight: true, visible: true },
          ],
          links: [
            { id: 'u-s', from: { x: 242, y: 240 }, to: { x: 458, y: 240 }, visible: true, color: 'amber', label: '×5 ถึง ×10 ช่วงพีค', labelTone: 'amber', packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.4 } },
          ],
        },
        hud: [
          { label: 'USERS / DAY', value: '100,000', tone: 'flow', icon: 'users' },
          { label: 'AVG REQ / S', value: '23', tone: 'hit', icon: 'zap' },
          { label: 'PEAK REQ / S', value: '230', tone: 'warn', icon: 'zap' },
          { label: 'SERVERS', value: '?', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'nm-peak',
          icon: 'pulse',
          title: 'ค่าเฉลี่ยหลอกตา',
          rows: [
            { label: 'เฉลี่ยทั้งวัน', value: '23 req/s', accent: 'teal' },
            { label: 'พีคตอนเที่ยง (5x)', value: '115 req/s', accent: 'amber' },
            { label: 'พีคจัดแคมเปญ (10x)', value: '230 req/s', accent: 'rose' },
          ],
          footnote: 'ระบบไม่ได้ล่มที่ค่าเฉลี่ย มันล่มตอนคนแห่เข้ามาพร้อมกัน',
        },
      };

    case 'servers':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'เซิร์ฟเวอร์ธรรมดา 1 เครื่องรับเว็บปกติได้หลายร้อยถึงพัน req/s แต่ใช้ 2 เครื่องกันเครื่องดับ',
          nodes: [
            { id: 'users', x: 140, y: 245, kind: 'laptop', color: 'blue', label: '230 req/s พีค', visible: true },
            { id: 's1', x: 410, y: 185, kind: 'server', color: 'emerald', label: 'Server A', sublabel: 'รับได้ ~1,000 req/s', visible: true },
            { id: 's2', x: 410, y: 310, kind: 'server', color: 'teal', label: 'Server B (สำรอง)', sublabel: 'กันเครื่องเดียวดับ', visible: true },
          ],
          links: [
            { id: 'u-s1', from: { x: 202, y: 235 }, to: { x: 350, y: 192 }, visible: true, color: 'emerald', packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#34d399' } },
            { id: 'u-s2', from: { x: 202, y: 255 }, to: { x: 350, y: 300 }, visible: true, color: 'teal', packet: { mode: 'bounce', outboundColor: '#38bdf8', returnColor: '#2dd4bf' } },
          ],
        },
        hud: [
          { label: 'USERS / DAY', value: '100,000', tone: 'flow', icon: 'users' },
          { label: 'AVG REQ / S', value: '23', tone: 'hit', icon: 'zap' },
          { label: 'PEAK REQ / S', value: '230', tone: 'hit', icon: 'zap' },
          { label: 'SERVERS', value: '2 เครื่อง', tone: 'hit', icon: 'cpu' },
        ],
        noteCard: {
          id: 'nm-srv',
          icon: 'shield',
          title: 'กฎทองเรื่องจำนวนเครื่อง',
          rows: [
            { label: '1 เครื่องทั่วไป', value: '~500–2,000 req/s', accent: 'teal' },
            { label: 'ทำไมยังต้องมี 2?', value: 'กันดับ/อัปเดตไม่ล่ม', accent: 'amber' },
          ],
          footnote: '100K ผู้ใช้/วัน ยังไม่จำเป็นต้องใช้ Kubernetes ซับซ้อนเลย',
        },
      };

    case 'latency_feel':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'เทียบความเร็วระดับมิลลิวินาทีให้รู้สึกได้จริง',
          nodes: [
            { id: 'ram', x: 165, y: 235, kind: 'bucket', color: 'emerald', label: 'RAM / Cache', sublabel: '1–3 ms', badge: 'พริบตาเดียว', badgeTone: 'teal', visible: true },
            { id: 'db', x: 390, y: 235, kind: 'database', color: 'blue', label: 'DB (มี Index)', sublabel: '5–20 ms', badge: 'ลื่นมาก', badgeTone: 'teal', visible: true },
            { id: 'slow', x: 615, y: 235, kind: 'disk', color: 'rose', label: 'DB ไม่มี Index', sublabel: '800–3,000 ms', badge: 'หมุนค้าง!', badgeTone: 'fault', fault: true, visible: true },
          ],
          links: [],
        },
        hud: [
          { label: 'RAM / CACHE', value: '~1 ms', tone: 'hit', icon: 'zap' },
          { label: 'DB (INDEX)', value: '~10 ms', tone: 'hit', icon: 'db' },
          { label: 'ข้ามทวีป', value: '~150 ms', tone: 'warn', icon: 'clock' },
          { label: 'คนรู้สึกช้า', value: '> 300 ms', tone: 'fault', icon: 'alert' },
        ],
        noteCard: {
          id: 'nm-ms',
          icon: 'clock',
          title: 'ความรู้สึกต่อเลข ms',
          rows: [
            { label: '1,000 ms', value: '= 1 วินาที', accent: 'amber' },
            { label: 'ต่ำกว่า 100 ms', value: 'รู้สึกลื่นทันที', accent: 'teal' },
            { label: 'เกิน 1,000 ms', value: 'เริ่มหงุดหงิดรอ', accent: 'rose' },
          ],
        },
      };

    case 'cpu_ram':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'วิธีอ่านค่า CPU% และ RAM บนเครื่องเซิร์ฟเวอร์',
          nodes: [
            { id: 'cpu', x: 245, y: 235, kind: 'cpu', color: 'amber', label: 'CPU 70%+', sublabel: 'คิวยาว เริ่มช้า', badge: 'กำลังคำนวณหนัก', badgeTone: 'amber', visible: true },
            { id: 'ram', x: 525, y: 235, kind: 'heap', color: 'rose', label: 'RAM 95%+', sublabel: 'เสี่ยง OOM ดับ!', badge: 'เต็มแล้วแครช', badgeTone: 'fault', fault: true, visible: true },
          ],
          links: [],
        },
        hud: [
          { label: 'CPU ปกติ', value: '20–60%', tone: 'hit', icon: 'cpu' },
          { label: 'CPU อันตราย', value: '> 85%', tone: 'fault', icon: 'cpu' },
          { label: 'RAM อันตราย', value: '> 90%', tone: 'fault', icon: 'alert' },
        ],
        noteCard: {
          id: 'nm-cpuram',
          icon: 'pulse',
          title: 'อาการต่างกันยังไง',
          rows: [
            { label: 'CPU เต็ม 100%', value: 'เว็บช้าลง ค้าง', accent: 'amber' },
            { label: 'RAM เต็ม 100%', value: 'แอปดับทันที (OOM)', accent: 'rose' },
          ],
          footnote: 'CPU เต็ม = แอปยังรอดแต่ช้า · RAM เต็ม = โดน OS สั่งปิดทิ้ง',
        },
      };

    case 'storage':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'คำนวณพื้นที่เก็บรูปภาพต่อวันและต่อปี',
          nodes: [
            { id: 'day', x: 185, y: 235, kind: 'doc', color: 'blue', label: '10,000 รูป/วัน', sublabel: 'รูปละ 1 MB', badge: '10 GB / วัน', badgeTone: 'neutral', visible: true },
            { id: 'year', x: 515, y: 235, kind: 'disk', color: 'emerald', label: 'พื้นที่ทั้งปี', sublabel: '10 GB × 365 วัน', badge: '3.65 TB / ปี', badgeTone: 'teal', highlight: true, visible: true },
          ],
          links: [
            { id: 'd-y', from: { x: 245, y: 235 }, to: { x: 455, y: 235 }, visible: true, color: 'emerald', label: '× 365 วัน', labelTone: 'teal', packet: { mode: 'forward', outboundColor: '#34d399' } },
          ],
        },
        hud: [
          { label: 'ต่อวัน', value: '10 GB', tone: 'flow', icon: 'db' },
          { label: 'ต่อเดือน', value: '300 GB', tone: 'warn', icon: 'db' },
          { label: 'ต่อปี', value: '3.65 TB', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'nm-storage',
          icon: 'flag',
          title: 'เก็บไฟล์ใหญ่ไว้ไหน',
          rows: [
            { label: 'ข้อความ / ออเดอร์', value: 'Database', accent: 'teal' },
            { label: 'รูป / วิดีโอ (TB)', value: 'Object Storage (S3)', accent: 'amber' },
          ],
          footnote: 'อย่าเอารูปเป็น TB ยัดลง Postgres — แพงและแบ็กอัปช้ามาก',
        },
      };

    case 'scale_tiers':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'เทียบขนาดระบบ 3 ระดับ: เล็ก, กลาง, และใหญ่ระดับล้าน',
          nodes: [
            { id: 's', x: 145, y: 240, kind: 'server', color: 'emerald', label: '1K–10K คน/วัน', sublabel: '1–2 เครื่องพอ', visible: true },
            { id: 'm', x: 385, y: 240, kind: 'server', color: 'amber', label: '100K–1M คน/วัน', sublabel: '+ Cache + Index', visible: true },
            { id: 'l', x: 625, y: 240, kind: 'tower', color: 'rose', label: '10M+ คน/วัน', sublabel: '+ LB + Queue + CDN', visible: true },
          ],
          links: [],
        },
        hud: [
          { label: 'เล็ก (<10K)', value: '< 5 req/s', tone: 'hit', icon: 'users' },
          { label: 'กลาง (100K)', value: '~230 req/s', tone: 'warn', icon: 'users' },
          { label: 'ใหญ่ (10M)', value: '~20K req/s', tone: 'fault', icon: 'users' },
        ],
        noteCard: {
          id: 'nm-tiers',
          icon: 'pulse',
          title: 'อย่า Over-engineer',
          rows: [
            { label: 'ผู้ใช้หลักพัน', value: 'App + DB ก็พอ', accent: 'teal' },
            { label: 'ผู้ใช้หลักแสน', value: 'เติม Index + Cache', accent: 'amber' },
            { label: 'ผู้ใช้หลักล้าน', value: 'กระจายหลายเครื่อง', accent: 'rose' },
          ],
          footnote: 'ใช้ของซับซ้อนเฉพาะตอนตัวเลขพิสูจน์แล้วว่าจำเป็นจริงๆ',
        },
      };

    case 'read_next':
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'พอรู้สเกลตัวเลขแล้ว จะอ่านบท Caching, LB และ DB ได้เข้าใจทันที',
          nodes: [
            { id: 'nm', x: 165, y: 235, kind: 'doc', color: 'teal', label: 'รู้ขนาดตัวเลขแล้ว', badge: 'พร้อมลุย!', badgeTone: 'teal', visible: true },
            { id: 'next', x: 505, y: 235, kind: 'server', color: 'blue', label: 'Caching · DB · LB', sublabel: 'อ่านแล้วอ๋อทันที', highlight: true, visible: true },
          ],
          links: [
            { id: 'n-x', from: { x: 228, y: 235 }, to: { x: 442, y: 235 }, visible: true, color: 'teal', label: 'ต่อยอดได้ครบ', labelTone: 'teal', packet: { mode: 'forward', outboundColor: '#2dd4bf' } },
          ],
        },
        hud: [
          { label: 'สถานะ', value: 'ครบปูพื้นแล้ว!', tone: 'hit', icon: 'shield' },
        ],
      };

    default:
      return {
        scene: {
          viewBox: VB,
          ariaLabel: 'สรุปตัวเลขสำคัญ Napkin Math สำหรับ Junior SWE',
          nodes: [
            { id: 'u', x: 145, y: 240, kind: 'laptop', color: 'blue', label: 'DAU → req/s', sublabel: '÷ 86,400', visible: true },
            { id: 's', x: 385, y: 240, kind: 'server', color: 'teal', label: 'ms · CPU · RAM', sublabel: 'อ่านอาการเป็น', highlight: true, visible: true },
            { id: 'd', x: 625, y: 240, kind: 'disk', color: 'emerald', label: 'GB / TB ต่อปี', sublabel: 'แยก DB vs S3', visible: true },
          ],
          links: [
            { id: '1', from: { x: 208, y: 240 }, to: { x: 322, y: 240 }, visible: true, color: 'teal', packet: { mode: 'forward', outboundColor: '#2dd4bf' } },
            { id: '2', from: { x: 448, y: 240 }, to: { x: 562, y: 240 }, visible: true, color: 'emerald', packet: { mode: 'forward', outboundColor: '#34d399' } },
          ],
        },
        hud: [
          { label: 'FOUNDATIONS', value: '3 / 3 บท', tone: 'hit', icon: 'shield' },
        ],
      };
  }
}
