import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

export function renderTreesStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'bst_intro': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Binary Search Tree วางค่าน้อยไว้ซ้าย ค่ามากไว้ขวา เพื่อตัดครึ่งทุกขั้น',
        nodes: [
          {
            id: 'root',
            x: 370,
            y: 68,
            kind: 'tree',
            color: 'amber',
            label: 'Root (50)',
            sublabel: 'น้อยไปซ้าย · มากไปขวา',
            badge: 'Binary (2 กิ่ง)',
            badgeTone: 'amber',
            highlight: true,
            metaSlots: ['50'],
            visible: true,
          },
          {
            id: 'left',
            x: 205,
            y: 255,
            kind: 'tree',
            color: 'blue',
            label: 'กิ่งซ้าย (25)',
            sublabel: 'ค่าน้อยกว่า 50',
            metaSlots: ['25'],
            visible: true,
          },
          {
            id: 'right',
            x: 535,
            y: 255,
            kind: 'tree',
            color: 'teal',
            label: 'กิ่งขวา (75)',
            sublabel: 'ค่ามากกว่า 50',
            metaSlots: ['75'],
            visible: true,
          },
        ],
        links: [
          {
            id: 'r-l',
            from: { x: 330, y: 148 },
            to: { x: 240, y: 202 },
            visible: true,
            color: 'blue',
            label: '< 50',
            packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 0.9 },
          },
          {
            id: 'r-r',
            from: { x: 410, y: 148 },
            to: { x: 500, y: 202 },
            visible: true,
            color: 'teal',
            label: '> 50',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'กิ่งต่อโหนด', value: '2 กิ่ง', tone: 'flow', icon: 'cpu' },
          { label: 'ค้นหาเฉลี่ย', value: 'O(log n)', tone: 'hit', icon: 'zap' },
          { label: 'เรียงลำดับ', value: 'ได้ในตัว', tone: 'hit', icon: 'db' },
          { label: 'ชนิดต้นไม้', value: 'BST', tone: 'flow', icon: 'shield' },
        ],
        noteCard: {
          id: 'bst-rule',
          icon: 'flag',
          title: 'กฎง่ายๆ ของ BST',
          rows: [
            { label: 'ค่าน้อยกว่าโหนดนี้', value: 'เดินลงซ้าย', accent: 'teal' },
            { label: 'ค่ามากกว่าโหนดนี้', value: 'เดินลงขวา', accent: 'amber' },
          ],
          footnote: 'ทุกก้าวที่เดินลง ตัดพื้นที่ค้นหาทิ้งครึ่งหนึ่ง',
        },
      };
    }

    case 'unbalanced_bst': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เมื่อใส่ข้อมูลเรียง 1, 2, 3 เข้า BST ธรรมดา ต้นไม้จะเอียงไปฝั่งเดียวจนพังเป็น O(n)',
        nodes: [
          {
            id: 'n1',
            x: 155,
            y: 255,
            kind: 'tree',
            color: 'rose',
            label: '1',
            sublabel: 'Root',
            fault: true,
            metaSlots: ['1'],
            visible: true,
          },
          {
            id: 'n2',
            x: 370,
            y: 255,
            kind: 'tree',
            color: 'rose',
            label: '2',
            sublabel: 'เอียงขวา',
            fault: true,
            metaSlots: ['2'],
            visible: true,
          },
          {
            id: 'n3',
            x: 590,
            y: 255,
            kind: 'tree',
            color: 'rose',
            label: '3 → ... → N',
            sublabel: 'สูงเท่ากับ N!',
            badge: 'พังเป็น O(n)!',
            badgeTone: 'fault',
            fault: true,
            metaSlots: ['...N'],
            visible: true,
          },
        ],
        links: [
          {
            id: 'l1',
            from: { x: 212, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ขวาอย่างเดียว',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.3 },
          },
          {
            id: 'l2',
            from: { x: 428, y: 255 },
            to: { x: 530, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'เหมือน Linked List',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.3 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ข้อมูลเข้า', value: 'เรียง 1..N', tone: 'warn', icon: 'db' },
          { label: 'ความสูง', value: 'N ชั้น!', tone: 'fault', icon: 'alert' },
          { label: 'ความเร็วค้น', value: 'O(n)', tone: 'fault', icon: 'clock' },
          { label: 'สถานะ', value: 'ต้นไม้ล้ม', tone: 'fault', icon: 'cpu' },
        ],
        noteCard: {
          id: 'skewed-bst',
          icon: 'flag',
          title: 'ทำไม BST ธรรมดาพัง',
          rows: [
            { label: 'ใส่ Auto-ID 1, 2, 3...', value: 'ต่อขวาฝั่งเดียว', accent: 'rose' },
            { label: '1,000,000 แถว', value: 'สูง 1,000,000 ชั้น', accent: 'rose' },
          ],
          footnote: 'ค้นหาช้าลงกลายเป็นไล่ทีละตัวเหมือน Linked List',
        },
      };
    }

    case 'balanced_bst': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Balanced BST อย่าง AVL หรือ Red-Black Tree หมุนกิ่งปรับสมดุลทำให้ 1 ล้านแถวสูงแค่ 20 ชั้น',
        nodes: [
          {
            id: 'root',
            x: 370,
            y: 68,
            kind: 'tree',
            color: 'emerald',
            label: 'Balanced Root',
            sublabel: 'หมุนกิ่งอัตโนมัติ',
            badge: 'สูง ~20 ชั้น',
            badgeTone: 'teal',
            highlight: true,
            metaSlots: ['50'],
            visible: true,
          },
          {
            id: 'left',
            x: 205,
            y: 255,
            kind: 'tree',
            color: 'teal',
            label: 'ซ้ายสมดุล',
            sublabel: 'TreeMap / std::map',
            metaSlots: ['25'],
            visible: true,
          },
          {
            id: 'right',
            x: 535,
            y: 255,
            kind: 'tree',
            color: 'teal',
            label: 'ขวาสมดุล',
            sublabel: 'สูงเท่ากัน ±1',
            metaSlots: ['75'],
            visible: true,
          },
        ],
        links: [
          {
            id: 'r-l',
            from: { x: 330, y: 148 },
            to: { x: 240, y: 202 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'r-r',
            from: { x: 410, y: 148 },
            to: { x: 500, y: 202 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ข้อมูลทั้งหมด', value: '1,000,000', tone: 'flow', icon: 'db' },
          { label: 'ความสูง', value: '20 ชั้น', tone: 'hit', icon: 'cpu' },
          { label: 'ค้นใน RAM', value: 'ไวมาก', tone: 'hit', icon: 'zap' },
          { label: 'ตัวอย่าง', value: 'AVL / RB', tone: 'flow', icon: 'shield' },
        ],
        noteCard: {
          id: 'rb-tree',
          icon: 'shield',
          title: 'Balanced BST (ใน RAM)',
          rows: [
            { label: 'AVL / Red-Black Tree', value: 'Rotate อัตโนมัติ', accent: 'teal' },
            { label: 'log₂(1,000,000)', value: '≈ 20 ชั้น', accent: 'teal' },
          ],
          footnote: 'ใน RAM ยอดเยี่ยม แต่บนดิสก์ 20 ชั้นยังช้าเกินไป',
        },
      };
    }

    case 'disk_bottleneck': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'บนดิสก์การอ่าน 20 รอบของ Balanced BST ช้ากว่าใน RAM หลายพันเท่า จึงต้องลดความสูงของต้นไม้',
        nodes: [
          {
            id: 'db',
            x: 145,
            y: 255,
            kind: 'database',
            color: 'amber',
            label: 'Database Engine',
            sublabel: 'อ่านทีละ Page 4–16KB',
            visible: true,
          },
          {
            id: 'disk',
            x: 425,
            y: 255,
            kind: 'disk',
            color: 'rose',
            label: 'Disk Storage',
            sublabel: '20 ชั้น = 20 Disk I/O!',
            badge: 'ช้าเกินไป!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'db-disk',
            from: { x: 205, y: 255 },
            to: { x: 365, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: '20 รอบอ่านดิสก์',
            labelTone: 'fault',
            packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#fbbf24', speed: 0.7 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'รอบอ่านดิสก์', value: '20 รอบ', tone: 'fault', icon: 'alert' },
          { label: 'DISK PAGE', value: '4–16 KB', tone: 'flow', icon: 'db' },
          { label: 'ต้นทุน I/O', value: 'แพงมาก', tone: 'fault', icon: 'clock' },
          { label: 'เป้าหมาย', value: '≤ 3–4 ชั้น', tone: 'warn', icon: 'shield' },
        ],
        noteCard: {
          id: 'disk-page-note',
          icon: 'clock',
          title: 'ทำไม DB ไม่ใช้ BST',
          rows: [
            { label: 'BST แตกแค่ 2 กิ่ง', value: '20 ชั้น = 20 I/O', accent: 'rose' },
            { label: 'ดิสก์อ่านทีละ Page', value: 'ใส่ได้หลายร้อยคีย์', accent: 'teal' },
          ],
          footnote: 'เราควรขยายความกว้างต่อโหนด เพื่อให้ต้นไม้เตี้ยลง',
        },
      };
    }

    case 'btree_fanout': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'B+Tree ใส่ป้ายบอกทางได้หลายร้อยกิ่งต่อ 1 หน้าดิสก์ ทำให้ข้อมูล 1 ล้านแถวสูงแค่ 3 ชั้น',
        nodes: [
          {
            id: 'root',
            x: 370,
            y: 68,
            kind: 'tree',
            color: 'emerald',
            label: 'B+Tree Root',
            sublabel: '~500 กิ่ง / หน้าดิสก์',
            badge: 'สูงแค่ 3 ชั้น!',
            badgeTone: 'teal',
            highlight: true,
            metaSlots: ['100', '500', '900'],
            visible: true,
          },
          {
            id: 'internal',
            x: 370,
            y: 255,
            kind: 'bucket',
            color: 'teal',
            label: 'Internal Page',
            sublabel: 'High Fan-out',
            badge: 'อ่านดิสก์ 3 รอบ',
            badgeTone: 'teal',
            highlight: true,
            metaSlots: ['501..700', '701..900'],
            visible: true,
          },
        ],
        links: [
          {
            id: 'r-i',
            from: { x: 370, y: 148 },
            to: { x: 370, y: 202 },
            visible: true,
            color: 'emerald',
            label: '500³ = 125M แถว!',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ข้อมูลทั้งหมด', value: '1,000,000', tone: 'flow', icon: 'db' },
          { label: 'FAN-OUT', value: '~500 กิ่ง', tone: 'hit', icon: 'cpu' },
          { label: 'ความสูง', value: '3 ชั้น', tone: 'hit', icon: 'zap' },
          { label: 'อ่านดิสก์', value: '3 รอบ', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'fanout-math',
          icon: 'bolt',
          title: 'พลัง High Fan-out',
          rows: [
            { label: 'Balanced BST', value: '20 ชั้น (20 I/O)', accent: 'amber' },
            { label: 'B+Tree (500 กิ่ง)', value: '3 ชั้น (3 I/O)', accent: 'teal' },
          ],
          footnote: '3 ชั้นจุได้ถึง 500 × 500 × 500 = 125 ล้านแถว!',
        },
      };
    }

    case 'btree_leaves': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'โหนดใบ (Leaf Pages) ของ B+Tree เชื่อมต่อกันเป็นแถว ทำให้กวาดช่วงข้อมูล BETWEEN และ ORDER BY ได้ทันที',
        nodes: [
          {
            id: 'root',
            x: 370,
            y: 68,
            kind: 'tree',
            color: 'teal',
            label: 'B+Tree Root / Internal',
            sublabel: 'ชี้ไปใบเริ่มต้น',
            metaSlots: ['100', '500', '900'],
            visible: true,
          },
          {
            id: 'leaf1',
            x: 175,
            y: 255,
            kind: 'bucket',
            color: 'emerald',
            label: 'Leaf Page 1',
            sublabel: 'ข้อมูลเรียงอยู่จริง',
            badge: 'เริ่มเจอที่ 510',
            badgeTone: 'teal',
            highlight: true,
            metaSlots: ['*510', '511', '512'],
            visible: true,
          },
          {
            id: 'leaf2',
            x: 425,
            y: 255,
            kind: 'bucket',
            color: 'blue',
            label: 'Leaf Page 2',
            sublabel: 'กวาดต่อเนื่อง!',
            badge: 'BETWEEN',
            badgeTone: 'neutral',
            metaSlots: ['513', '514', '515'],
            visible: true,
          },
        ],
        links: [
          {
            id: 'r-l1',
            from: { x: 330, y: 148 },
            to: { x: 215, y: 202 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'l1-l2',
            from: { x: 235, y: 255 },
            to: { x: 365, y: 255 },
            visible: true,
            color: 'blue',
            dashed: true,
            label: 'Linked Leaf →',
            packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'BETWEEN', value: 'ไวมาก', tone: 'hit', icon: 'zap' },
          { label: 'ORDER BY', value: 'ไม่ต้องเรียงใหม่', tone: 'hit', icon: 'db' },
          { label: 'อ่านดิสก์', value: '3 รอบ + กวาด', tone: 'hit', icon: 'clock' },
          { label: 'ใช้งานจริง', value: 'PG / MySQL', tone: 'flow', icon: 'shield' },
        ],
        noteCard: {
          id: 'range-scan',
          icon: 'pulse',
          title: 'จุดเด่นของ Linked Leaves',
          rows: [
            { label: 'หาจุดเริ่มต้น', value: 'ลงมาที่ Leaf แค่ 3 รอบ', accent: 'teal' },
            { label: 'ดึงช่วงวันที่/ราคา', value: 'วิ่งขวาต่อเนื่องได้เลย', accent: 'teal' },
          ],
          footnote: 'ไม่ต้องปีนกลับขึ้นไป Root ใหม่ทุกแถว',
        },
        codeSnippet: {
          language: 'sql',
          caption: 'คำสั่งค้นหาช่วงและเรียงลำดับใช้ B+Tree Linked Leaves ได้เต็มประสิทธิภาพ',
          code: `SELECT id, created_at, total
FROM orders
WHERE created_at BETWEEN '2026-01-01' AND '2026-01-31'
ORDER BY created_at ASC;`,
        },
      };
    }

    case 'trie_intro': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Trie แตกกิ่งตามทีละตัวอักษรเพื่อค้นคำนำหน้า Autocomplete ใน O(ความยาวคำ)',
        nodes: [
          {
            id: 'root',
            x: 135,
            y: 255,
            kind: 'tree',
            color: 'violet',
            label: 'Root ("")',
            sublabel: 'เริ่มต้นคำ',
            metaSlots: ['a', 'c', 's'],
            visible: true,
          },
          {
            id: 'mid',
            x: 370,
            y: 255,
            kind: 'tree',
            color: 'violet',
            label: '"s" → "sh" → "sho"',
            sublabel: 'เดินทีละตัวอักษร',
            badge: 'O(L) = 3 ก้าว',
            badgeTone: 'violet',
            highlight: true,
            metaSlots: ['s', 'h', 'o'],
            visible: true,
          },
          {
            id: 'leaf',
            x: 625,
            y: 255,
            kind: 'doc',
            color: 'teal',
            label: 'คำแนะนำ',
            sublabel: 'shop · shoe · short',
            badge: 'Autocomplete',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'r-m',
            from: { x: 192, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'violet',
            label: 'พิมพ์ "sho"',
            labelTone: 'violet',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 1.0 },
          },
          {
            id: 'm-l',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'teal',
            label: 'ดึงคำลูกทั้งหมด',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ความเร็วค้น', value: 'O(L)', tone: 'hit', icon: 'zap' },
          { label: 'L = ยาวคำ', value: '3 ตัวอักษร', tone: 'flow', icon: 'cpu' },
          { label: 'คำศัพท์ในคลัง', value: '10M คำ', tone: 'flow', icon: 'db' },
          { label: 'ใช้งานจริง', value: 'Search Box', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'trie-prefix',
          icon: 'bolt',
          title: 'จุดเด่นของ Trie',
          rows: [
            { label: 'เดินตามตัวอักษร', value: 's → h → o', accent: 'violet' },
            { label: 'เวลาค้นหา', value: 'ขึ้นกับ L ไม่สนคลังใหญ่', accent: 'teal' },
          ],
          footnote: 'พิมพ์ 5 ตัว ก็เดินแค่ 5 ก้าวแม้มี 10 ล้านคำ',
        },
      };
    }

    case 'like_trap': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'การใช้ LIKE ที่มี % นำหน้าทำให้ฐานข้อมูลใช้ B+Tree Index ไม่ได้และต้องสแกนทั้งตาราง',
        nodes: [
          {
            id: 'query',
            x: 155,
            y: 255,
            kind: 'doc',
            color: 'rose',
            label: "LIKE '%shoe%'",
            sublabel: 'มี % นำหน้าคำ!',
            badge: 'พัง Index!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'db',
            x: 425,
            y: 255,
            kind: 'database',
            color: 'rose',
            label: 'Seq Scan ทั้งตาราง',
            sublabel: 'อ่านครบ 1M แถว',
            badge: 'ช้า O(n)!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'q-db',
            from: { x: 215, y: 255 },
            to: { x: 365, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ข้าม B+Tree Index!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: "LIKE '%word%'", value: 'Seq Scan', tone: 'fault', icon: 'alert' },
          { label: "LIKE 'word%'", value: 'ใช้ Index', tone: 'hit', icon: 'zap' },
          { label: 'ทางเลือก', value: 'Trie / FTS', tone: 'flow', icon: 'shield' },
          { label: 'ความเสี่ยง', value: 'CPU 100%', tone: 'fault', icon: 'cpu' },
        ],
        noteCard: {
          id: 'like-warning',
          icon: 'flag',
          title: 'กับดัก Autocomplete',
          rows: [
            { label: "LIKE '%sho%'", value: 'ไม่ใช้ B+Tree Index', accent: 'rose' },
            { label: "LIKE 'sho%' หรือ Trie", value: 'ค้นคำนำหน้าได้ไว', accent: 'teal' },
          ],
          footnote: 'ถ้าต้องค้นกลางคำ ให้ใช้ Full-Text Search / Trigram',
        },
      };
    }

    case 'choose_tree': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุปการเลือกต้นไม้ให้ถูกกับแต่ละโจทย์: Balanced BST ใน RAM, B+Tree บนดิสก์, Trie สำหรับคำนำหน้า',
        nodes: [
          {
            id: 'bst',
            x: 130,
            y: 255,
            kind: 'tree',
            color: 'blue',
            label: 'Balanced BST',
            sublabel: 'เรียงใน RAM',
            badge: '~20 ชั้น',
            badgeTone: 'neutral',
            visible: true,
          },
          {
            id: 'btree',
            x: 370,
            y: 255,
            kind: 'database',
            color: 'emerald',
            label: 'B+Tree',
            sublabel: 'Index บนดิสก์',
            badge: '3 ชั้น + ช่วง',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'trie',
            x: 625,
            y: 255,
            kind: 'doc',
            color: 'violet',
            label: 'Trie',
            sublabel: 'Autocomplete',
            badge: 'O(L) ตัวอักษร',
            badgeTone: 'violet',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'l1',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'l2',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'IN RAM', value: 'RB / AVL', tone: 'flow', icon: 'cpu' },
          { label: 'DATABASE', value: 'B+Tree', tone: 'hit', icon: 'db' },
          { label: 'PREFIX', value: 'Trie', tone: 'hit', icon: 'zap' },
          { label: 'เกณฑ์เลือก', value: 'คอขวดงาน', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'tree-matrix',
          icon: 'shield',
          title: 'เลือกตัวไหนเมื่อไร',
          rows: [
            { label: 'ใน RAM + เรียงลำดับ', value: 'Balanced BST', accent: 'teal' },
            { label: 'บนดิสก์ + Range Scan', value: 'B+Tree', accent: 'teal' },
            { label: 'ค้นคำนำหน้า', value: 'Trie', accent: 'violet' },
          ],
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุป BST, B+Tree และ Trie ในหน้าเดียว',
        nodes: [
          {
            id: 'bst',
            x: 130,
            y: 255,
            kind: 'tree',
            color: 'blue',
            label: 'Balanced BST',
            sublabel: '20 ชั้น (RAM)',
            visible: true,
          },
          {
            id: 'btree',
            x: 370,
            y: 255,
            kind: 'database',
            color: 'emerald',
            label: 'B+Tree',
            sublabel: '3 ชั้น (Disk)',
            badge: 'DB Index',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'trie',
            x: 625,
            y: 255,
            kind: 'doc',
            color: 'violet',
            label: 'Trie',
            sublabel: 'O(L) Prefix',
            badge: 'Autocomplete',
            badgeTone: 'violet',
            visible: true,
          },
        ],
        links: [
          {
            id: 'l1',
            from: { x: 185, y: 255 },
            to: { x: 312, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'l2',
            from: { x: 428, y: 255 },
            to: { x: 565, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'RAM TREE', value: '20 ชั้น', tone: 'flow', icon: 'cpu' },
          { label: 'B+TREE', value: '3 ชั้น', tone: 'hit', icon: 'db' },
          { label: 'TRIE', value: 'O(L)', tone: 'hit', icon: 'zap' },
          { label: 'สถานะ', value: 'พร้อมสอบ', tone: 'hit', icon: 'shield' },
        ],
      };
    }
  }
}
