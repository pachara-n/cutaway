import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

export function renderQueryPlansStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'explain_guess': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'EXPLAIN เฉยๆ แค่เดาจากสถิติ ไม่ได้รันคิวรีจริงบนฐานข้อมูล',
        nodes: [
          {
            id: 'sql',
            x: 140,
            y: 250,
            kind: 'doc',
            color: 'blue',
            label: 'EXPLAIN SELECT ...',
            sublabel: 'ไม่รันคิวรีจริง',
            visible: true,
          },
          {
            id: 'planner',
            x: 385,
            y: 250,
            kind: 'cpu',
            color: 'amber',
            label: 'Query Planner',
            sublabel: 'เดาจากสมุดจดสถิติ',
            badge: 'แค่คาดการณ์!',
            badgeTone: 'amber',
            highlight: true,
            visible: true,
          },
          {
            id: 'db',
            x: 625,
            y: 250,
            kind: 'disk',
            color: 'slate',
            label: 'ดิสก์จริง',
            sublabel: 'ไม่ได้แตะเลย',
            dimmed: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 's-p',
            from: { x: 196, y: 250 },
            to: { x: 326, y: 250 },
            visible: true,
            color: 'amber',
            label: 'cost=12.4?',
            labelTone: 'amber',
            packet: { mode: 'bounce', outboundColor: '#f59e0b', returnColor: '#fbbf24', speed: 0.9 },
          },
          {
            id: 'p-d',
            from: { x: 444, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'โหมด', value: 'EXPLAIN เฉยๆ', tone: 'warn', icon: 'alert' },
          { label: 'เวลาจริง', value: 'ไม่รู้', tone: 'warn', icon: 'clock' },
          { label: 'แถวที่อ่าน', value: 'แค่เดา', tone: 'warn', icon: 'db' },
          { label: 'BUFFERS', value: 'ไม่แสดง', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'guess-only',
          icon: 'flag',
          title: 'EXPLAIN เฉยๆ พอไหม?',
          rows: [
            { label: 'ข้อดี', value: 'ปลอดภัย ไม่รันจริง', accent: 'teal' },
            { label: 'จุดบอด', value: 'ถ้าสถิติเก่าก็เดาผิด!', accent: 'rose' },
          ],
          footnote: 'อยากเห็นความจริงต้องเติม (ANALYZE, BUFFERS)',
        },
      };
    }

    case 'explain_analyze': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'EXPLAIN (ANALYZE, BUFFERS) รันจริงและโชว์เวลาจริง แถวที่อ่านจริง และภาระดิสก์',
        nodes: [
          {
            id: 'sql',
            x: 140,
            y: 250,
            kind: 'doc',
            color: 'teal',
            label: 'EXPLAIN (ANALYZE,',
            sublabel: 'BUFFERS) SELECT ...',
            visible: true,
          },
          {
            id: 'exec',
            x: 385,
            y: 250,
            kind: 'cpu',
            color: 'teal',
            label: 'Executor รันจริง',
            sublabel: 'จับเวลาทุกขั้นตอน',
            badge: 'ของจริง 100%',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'db',
            x: 625,
            y: 250,
            kind: 'disk',
            color: 'emerald',
            label: 'ดิสก์ & RAM',
            sublabel: 'hits vs reads ชัดเจน',
            badge: 'เห็นภาระ I/O',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 's-e',
            from: { x: 196, y: 250 },
            to: { x: 326, y: 250 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'e-d',
            from: { x: 444, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'emerald',
            label: 'actual time',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'โหมด', value: 'ANALYZE', tone: 'hit', icon: 'zap' },
          { label: 'เวลาจริง', value: 'เห็นชัด', tone: 'hit', icon: 'clock' },
          { label: 'BUFFERS', value: 'hit / read', tone: 'hit', icon: 'db' },
          { label: 'คำสั่งเขียน', value: 'ครอบ ROLLBACK', tone: 'warn', icon: 'shield' },
        ],
        noteCard: {
          id: 'analyze-safe',
          icon: 'shield',
          title: 'ข้อควรระวังสำคัญ',
          rows: [
            { label: 'SELECT', value: 'รันวิเคราะห์ได้', accent: 'teal' },
            { label: 'UPDATE / DELETE', value: 'BEGIN; ... ROLLBACK;', accent: 'rose' },
          ],
          footnote: 'MongoDB ใช้คำสั่ง .explain("executionStats")',
        },
        codeSnippet: {
          language: 'sql',
          caption: 'คำสั่งมาตรฐานสำหรับตรวจแผนรันจริงใน PostgreSQL',
          code: `EXPLAIN (ANALYZE, BUFFERS)
SELECT id, total FROM orders
WHERE user_id = 42 ORDER BY created_at DESC LIMIT 20;`,
        },
      };
    }

    case 'seq_scan_red': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สัญญาณแดงที่ 1 Seq Scan กวาด 500,000 แถวแล้วทิ้งไปเกือบหมดเพื่อเอาแค่ 20 แถว',
        nodes: [
          {
            id: 'disk',
            x: 140,
            y: 250,
            kind: 'disk',
            color: 'rose',
            label: 'Seq Scan',
            sublabel: 'อ่าน 500,000 แถว!',
            badge: 'สแกนทั้งตาราง',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'filter',
            x: 385,
            y: 250,
            kind: 'shield',
            color: 'rose',
            label: 'Filter ทิ้ง',
            sublabel: 'Removed: 499,980',
            badge: 'ทิ้ง 99.99%!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'out',
            x: 625,
            y: 250,
            kind: 'laptop',
            color: 'amber',
            label: 'คืนกลับ 20 แถว',
            sublabel: '480 ms',
            visible: true,
          },
        ],
        links: [
          {
            id: 'd-f',
            from: { x: 196, y: 250 },
            to: { x: 326, y: 250 },
            visible: true,
            color: 'rose',
            fault: true,
            label: '500k แถว',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.7 },
          },
          {
            id: 'f-o',
            from: { x: 444, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'amber',
            label: 'เหลือ 20',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.8 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'EXAMINED', value: '500,000', tone: 'fault', icon: 'db' },
          { label: 'RETURNED', value: '20 แถว', tone: 'flow', icon: 'zap' },
          { label: 'REMOVED', value: '499,980', tone: 'fault', icon: 'alert' },
          { label: 'เวลาจริง', value: '480 ms', tone: 'fault', icon: 'clock' },
        ],
        noteCard: {
          id: 'seq-scan-alert',
          icon: 'flag',
          title: 'สัญญาณแดงที่ 1',
          rows: [
            { label: 'Seq Scan / COLLSCAN', value: 'กวาดทั้งตาราง', accent: 'rose' },
            { label: 'Rows Removed by Filter', value: '499,980 แถว', accent: 'rose' },
          ],
          footnote: 'ถ้าเจอคำนี้คู่กับตารางใหญ่ แปลว่ายังขาด Index ที่ตรงจุด',
        },
      };
    }

    case 'examined_ratio': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เทียบสัดส่วนแถวที่เปิดอ่านจริง (Examined) ต่อแถวที่คืนกลับ (Returned)',
        nodes: [
          {
            id: 'bad',
            x: 205,
            y: 250,
            kind: 'database',
            color: 'rose',
            label: 'แบบไม่มี Index',
            sublabel: '500,000 → 20 แถว',
            badge: '25,000 : 1',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'good',
            x: 545,
            y: 250,
            kind: 'bucket',
            color: 'teal',
            label: 'แบบมี Index ตรงจุด',
            sublabel: '20 → 20 แถว',
            badge: '1 : 1 (สุดยอด)',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'top',
            x: 375,
            y: 68,
            kind: 'cpu',
            color: 'blue',
            label: 'Examined : Returned',
            sublabel: 'ตัวชี้วัดความคุ้มที่สุด',
            visible: true,
          },
        ],
        links: [
          {
            id: 't-b',
            from: { x: 320, y: 112 },
            to: { x: 225, y: 198 },
            visible: true,
            color: 'rose',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
          },
          {
            id: 't-g',
            from: { x: 430, y: 112 },
            to: { x: 525, y: 198 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'SEQ SCAN', value: '25,000 : 1', tone: 'fault', icon: 'alert' },
          { label: 'INDEX ตรง', value: '1 : 1', tone: 'hit', icon: 'shield' },
          { label: 'เป้าหมาย', value: 'ใกล้ 1:1', tone: 'hit', icon: 'zap' },
          { label: 'ลด I/O', value: '99.99%', tone: 'hit', icon: 'db' },
        ],
        noteCard: {
          id: 'ratio-rule',
          icon: 'pulse',
          title: 'หัวใจการอ่าน Query Plan',
          rows: [
            { label: 'Examined >> Returned', value: '→ อ่านทิ้งเยอะเกิน', accent: 'rose' },
            { label: 'Examined ≈ Returned', value: '→ ทำงานตรงเป้า', accent: 'teal' },
          ],
        },
      };
    }

    case 'index_only_win': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Index-Only Scan อ่านแค่ 20 แถวจากสารบัญโดยไม่ต้องลงไปเปิดดิสก์เลย',
        nodes: [
          {
            id: 'idx',
            x: 155,
            y: 250,
            kind: 'bucket',
            color: 'teal',
            label: 'Index-Only Scan',
            sublabel: 'อ่าน 20 แถว',
            badge: 'Heap Fetches: 0',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'heap',
            x: 385,
            y: 68,
            kind: 'disk',
            color: 'slate',
            label: 'ตารางจริง (Heap)',
            sublabel: 'ไม่แตะเลย',
            dimmed: true,
            visible: true,
          },
          {
            id: 'out',
            x: 545,
            y: 250,
            kind: 'laptop',
            color: 'emerald',
            label: 'คืนกลับ 20 แถว',
            sublabel: '0.8 ms!',
            badge: 'เร็วขึ้น 600x',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'i-o',
            from: { x: 214, y: 250 },
            to: { x: 486, y: 250 },
            visible: true,
            color: 'teal',
            label: '0.8 ms · shared hit=4',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.3 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'EXAMINED', value: '20 แถว', tone: 'hit', icon: 'db' },
          { label: 'RATIO', value: '1 : 1', tone: 'hit', icon: 'shield' },
          { label: 'HEAP FETCH', value: '0 ครั้ง', tone: 'hit', icon: 'zap' },
          { label: 'เวลาจริง', value: '0.8 ms', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'buffers-hit',
          icon: 'bolt',
          title: 'ดู BUFFERS ยืนยัน',
          rows: [
            { label: 'shared hit', value: 'หยิบจาก RAM (ดี)', accent: 'teal' },
            { label: 'shared read', value: 'อ่านจากดิสก์ (ช้า)', accent: 'amber' },
          ],
        },
      };
    }

    case 'disk_sort_red': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'มี Index Scan แต่ต้องเรียงข้อมูลจำนวนมากเกิน RAM จนเทลงดิสก์เป็น External Merge Sort',
        nodes: [
          {
            id: 'idx',
            x: 135,
            y: 250,
            kind: 'bucket',
            color: 'amber',
            label: 'Index Scan',
            sublabel: 'เจอแล้ว 80,000 แถว',
            badge: 'ยังไม่เรียง!',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'sort',
            x: 380,
            y: 250,
            kind: 'disk',
            color: 'rose',
            label: 'External Disk Sort',
            sublabel: 'เกิน work_mem → เทลงดิสก์',
            badge: 'Filesort ช้ามาก!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'out',
            x: 625,
            y: 250,
            kind: 'laptop',
            color: 'rose',
            label: 'หน่วง 290 ms',
            sublabel: 'ทั้งที่มี Index!',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'i-s',
            from: { x: 192, y: 250 },
            to: { x: 322, y: 250 },
            visible: true,
            color: 'rose',
            fault: true,
            label: '80k แถว',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
          {
            id: 's-o',
            from: { x: 438, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.1 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'สัญญาณแดง', value: 'Disk Sort', tone: 'fault', icon: 'alert' },
          { label: 'SORT METHOD', value: 'external merge', tone: 'fault', icon: 'db' },
          { label: 'MYSQL', value: 'Using filesort', tone: 'warn', icon: 'cpu' },
          { label: 'เวลาจริง', value: '290 ms', tone: 'fault', icon: 'clock' },
        ],
        noteCard: {
          id: 'disk-sort-note',
          icon: 'flag',
          title: 'สัญญาณแดงที่ 2',
          rows: [
            { label: 'Postgres', value: 'external merge Disk', accent: 'rose' },
            { label: 'MySQL', value: 'Using filesort', accent: 'amber' },
          ],
          footnote: 'ระวัง! การอัด work_mem สูงๆ อาจทำให้เซิร์ฟเวอร์ OOM',
        },
        codeSnippet: {
          language: 'sql',
          caption: 'หน้าตา External Merge Disk Sort ที่ซ่อนหลังคำว่า Index Scan',
          code: `Limit  (actual time=288.4..288.5 rows=20)
  -> Sort  (actual time=288.3..288.4 rows=20)
       Sort Method: external merge  Disk: 6424kB  -- ❌ เทลงดิสก์!
       -> Index Scan using idx_orders_user on orders`,
        },
      };
    }

    case 'fix_sort': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'เพิ่มคอลัมน์ ORDER BY ต่อท้ายใน Composite Index เพื่อตัดงาน Sort ทิ้งเหลือ 0',
        nodes: [
          {
            id: 'idx',
            x: 175,
            y: 250,
            kind: 'bucket',
            color: 'teal',
            label: 'Composite Index',
            sublabel: '(user_id, created_at DESC)',
            badge: 'เรียงรอไว้แล้ว!',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'sort',
            x: 385,
            y: 68,
            kind: 'cpu',
            color: 'slate',
            label: 'ขั้นตอน Sort',
            sublabel: 'หายไปเลย!',
            dimmed: true,
            visible: true,
          },
          {
            id: 'out',
            x: 545,
            y: 250,
            kind: 'laptop',
            color: 'emerald',
            label: 'LIMIT 20 จบ!',
            sublabel: '1.1 ms',
            badge: '0 Sort · 0 Disk',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'i-o',
            from: { x: 234, y: 250 },
            to: { x: 486, y: 250 },
            visible: true,
            color: 'teal',
            label: 'หยิบครบ 20 แถวหยุด',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.2 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'งาน SORT', value: '0 ครั้ง', tone: 'hit', icon: 'shield' },
          { label: 'DISK SPILL', value: '0 KB', tone: 'hit', icon: 'db' },
          { label: 'WORK_MEM', value: 'ไม่ต้องเพิ่ม', tone: 'hit', icon: 'cpu' },
          { label: 'เวลาจริง', value: '1.1 ms', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'fix-sort-card',
          icon: 'shield',
          title: 'แก้ตรงจุดกว่าเพิ่ม RAM',
          rows: [
            { label: 'ใส่ ORDER BY ใน Index', value: '→ ลบขั้น Sort ทิ้ง', accent: 'teal' },
            { label: 'อัด work_mem เพิ่ม', value: '→ เสี่ยง OOM', accent: 'rose' },
          ],
        },
      };
    }

    case 'stale_stats': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สถิติตารางเก่าทำให้ Planner เดาว่ามี 12 แถว แต่ของจริงมี 70,000 แถวจนเลือกแผนผิด',
        nodes: [
          {
            id: 'est',
            x: 155,
            y: 250,
            kind: 'doc',
            color: 'amber',
            label: 'สถิติเก่า (Est)',
            sublabel: 'rows=12',
            badge: 'เดาผิดมหาศาล!',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'act',
            x: 385,
            y: 250,
            kind: 'database',
            color: 'rose',
            label: 'ของจริง (Actual)',
            sublabel: 'rows=70,000!',
            badge: 'ต่างกัน 5,800 เท่า',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'out',
            x: 625,
            y: 250,
            kind: 'cpu',
            color: 'rose',
            label: 'เลือกแผนพัง',
            sublabel: 'Nested Loop ค้าง',
            badge: 'ช้าลง 80 เท่า',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'e-a',
            from: { x: 212, y: 250 },
            to: { x: 326, y: 250 },
            visible: true,
            color: 'rose',
            fault: true,
            label: '12 vs 70,000',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
          {
            id: 'a-o',
            from: { x: 444, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.3 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ESTIMATED', value: '12 แถว', tone: 'warn', icon: 'alert' },
          { label: 'ACTUAL', value: '70,000 แถว', tone: 'fault', icon: 'db' },
          { label: 'ต่างกัน', value: '5,800x', tone: 'fault', icon: 'cpu' },
          { label: 'มักเกิดหลัง', value: 'Bulk Import', tone: 'warn', icon: 'clock' },
        ],
        noteCard: {
          id: 'stale-stats-card',
          icon: 'flag',
          title: 'สัญญาณแดงที่ 3',
          rows: [
            { label: 'Est=12 vs Actual=70k', value: '→ สถิติเก่า', accent: 'rose' },
            { label: 'Planner เลยเลือก', value: 'แผนที่ช้าพังยับ', accent: 'rose' },
          ],
          footnote: 'ปัญหานี้ไม่ได้ขาด Index เลย อย่าเพิ่งรีบสร้างเพิ่ม!',
        },
      };
    }

    case 'run_analyze': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'รัน ANALYZE เพื่ออัปเดตสถิติตาราง ทำให้ Planner กลับมาเลือกแผนที่เร็วถูกต้อง',
        nodes: [
          {
            id: 'cmd',
            x: 155,
            y: 250,
            kind: 'server',
            color: 'teal',
            label: 'ANALYZE orders;',
            sublabel: 'อัปเดต Histogram',
            highlight: true,
            visible: true,
          },
          {
            id: 'planner',
            x: 385,
            y: 250,
            kind: 'cpu',
            color: 'emerald',
            label: 'Planner รู้ความจริง',
            sublabel: 'Est ≈ Actual = 70k',
            badge: 'สถิติสดใหม่',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'out',
            x: 625,
            y: 250,
            kind: 'laptop',
            color: 'emerald',
            label: 'เปลี่ยนเป็น Hash Join',
            sublabel: 'กลับมาเร็วปกติ!',
            badge: 'แก้จบ 1 บรรทัด',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-p',
            from: { x: 212, y: 250 },
            to: { x: 326, y: 250 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'p-o',
            from: { x: 444, y: 250 },
            to: { x: 568, y: 250 },
            visible: true,
            color: 'emerald',
            label: 'แผนใหม่เร็ว 80x',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.1 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'คำสั่งแก้', value: 'ANALYZE', tone: 'hit', icon: 'zap' },
          { label: 'EST VS ACTUAL', value: 'ตรงกันแล้ว', tone: 'hit', icon: 'shield' },
          { label: 'INDEX ใหม่', value: 'ไม่ต้องสร้าง', tone: 'hit', icon: 'db' },
          { label: 'ความเร็ว', value: 'ฟื้น 80x', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'analyze-fix',
          icon: 'bolt',
          title: 'หลังนำเข้าข้อมูลใหญ่',
          rows: [
            { label: 'Bulk Import เสร็จ', value: '→ รัน ANALYZE', accent: 'teal' },
            { label: 'Planner คำนวณใหม่', value: '→ เลือกแผนถูก', accent: 'teal' },
          ],
        },
        codeSnippet: {
          language: 'sql',
          caption: 'อัปเดตสถิติตารางหลัง Bulk Import ใน PostgreSQL',
          code: `-- อัปเดตสถิติให้ Query Planner เห็นจำนวนแถวจริง
ANALYZE orders;`,
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุป 4 สัญญาณสำคัญในการอ่าน Query Plan (EXPLAIN ANALYZE)',
        nodes: [
          {
            id: 'n1',
            x: 145,
            y: 250,
            kind: 'shield',
            color: 'rose',
            label: '1. Seq Scan',
            sublabel: 'Examined / Returned',
            visible: true,
          },
          {
            id: 'n2',
            x: 380,
            y: 250,
            kind: 'disk',
            color: 'amber',
            label: '2. Disk Sort',
            sublabel: 'external merge',
            visible: true,
          },
          {
            id: 'n3',
            x: 615,
            y: 250,
            kind: 'cpu',
            color: 'teal',
            label: '3. Est vs Actual',
            sublabel: 'ANALYZE แก้ได้',
            highlight: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'l1',
            from: { x: 202, y: 250 },
            to: { x: 322, y: 250 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
          },
          {
            id: 'l2',
            from: { x: 438, y: 250 },
            to: { x: 558, y: 250 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'เครื่องมือ', value: 'ANALYZE', tone: 'hit', icon: 'zap' },
          { label: 'สัญญาณ 1', value: 'Seq Scan', tone: 'fault', icon: 'db' },
          { label: 'สัญญาณ 2', value: 'Disk Sort', tone: 'warn', icon: 'cpu' },
          { label: 'สัญญาณ 3', value: 'Stale Stats', tone: 'flow', icon: 'shield' },
        ],
      };
    }
  }
}
