import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

export function renderAgentStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'llm_no_hands': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'LLM ไม่มีมือและรันคำสั่งในเทอร์มินัลเองไม่ได้ ทำได้แค่สร้างข้อความ JSON ออกมา',
        nodes: [
          {
            id: 'llm',
            x: 155,
            y: 255,
            kind: 'cpu',
            color: 'violet',
            label: 'LLM',
            sublabel: 'คิด & ออกข้อความ',
            badge: 'ไม่มีมือ!',
            badgeTone: 'violet',
            visible: true,
          },
          {
            id: 'json',
            x: 380,
            y: 255,
            kind: 'doc',
            color: 'amber',
            label: 'JSON Tool Call',
            sublabel: '{"tool":"read_file"}',
            badge: 'แค่คำขอ',
            badgeTone: 'amber',
            highlight: true,
            visible: true,
          },
          {
            id: 'os',
            x: 620,
            y: 255,
            kind: 'disk',
            color: 'slate',
            label: 'ไฟล์ / Terminal',
            sublabel: 'LLM แตะตรงๆ ไม่ได้',
            dimmed: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'l-j',
            from: { x: 212, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'violet',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 1.0 },
          },
          {
            id: 'j-o',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            label: 'ต้องมีตัวรันให้',
            labelTone: 'neutral',
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'LLM', value: 'ออก JSON', tone: 'flow', icon: 'cpu' },
          { label: 'รันโค้ดเอง', value: 'ไม่ได้', tone: 'warn', icon: 'alert' },
          { label: 'ตัวรันจริง', value: 'Host', tone: 'hit', icon: 'shield' },
          { label: 'กลไก', value: 'Tool Call', tone: 'flow', icon: 'zap' },
        ],
        noteCard: {
          id: 'no-hands-note',
          icon: 'flag',
          title: 'ความจริงของ Coding Agent',
          rows: [
            { label: 'LLM ทำหน้าที่', value: 'เขียน JSON ขอเรียก Tool', accent: 'violet' },
            { label: 'ใครรันคำสั่งจริง', value: 'โปรแกรม Host Harness', accent: 'teal' },
          ],
          footnote: 'แยกสมอง (LLM) ออกจากแขนขา (Harness) ชัดเจน',
        },
      };
    }

    case 'react_loop': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'วงจร ReAct Loop: LLM ส่ง JSON ไปให้ Host Harness รันจริงแล้วคืน Observation กลับมาคิดรอบต่อไป',
        nodes: [
          {
            id: 'llm',
            x: 150,
            y: 255,
            kind: 'cpu',
            color: 'violet',
            label: 'LLM',
            sublabel: 'คิดรอบถัดไป',
            visible: true,
          },
          {
            id: 'harness',
            x: 380,
            y: 255,
            kind: 'server',
            color: 'teal',
            label: 'Host Harness',
            sublabel: 'ตรวจสิทธิ์ + รันจริง',
            badge: 'ReAct Loop',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'tool',
            x: 620,
            y: 255,
            kind: 'disk',
            color: 'emerald',
            label: 'Tools / Files',
            sublabel: 'อ่าน · แก้ · รันเทส',
            visible: true,
          },
        ],
        links: [
          {
            id: 'l-h',
            from: { x: 208, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'teal',
            label: 'JSON ↔ Obs',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'h-t',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'Exec ↔ Result',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'วงจร', value: 'ReAct Loop', tone: 'hit', icon: 'zap' },
          { label: 'LLM', value: 'คิด→JSON', tone: 'flow', icon: 'cpu' },
          { label: 'HARNESS', value: 'รัน→Obs', tone: 'hit', icon: 'shield' },
          { label: 'หยุดเมื่อ', value: 'จบงาน/ครบ', tone: 'flow', icon: 'clock' },
        ],
        noteCard: {
          id: 'react-note',
          icon: 'pulse',
          title: 'ขั้นตอนใน 1 รอบ',
          rows: [
            { label: '1. Think → Action', value: 'ส่ง JSON ขอใช้ Tool', accent: 'violet' },
            { label: '2. Run → Observation', value: 'ส่งผลกลับเข้า Context', accent: 'teal' },
          ],
          footnote: 'วนซ้ำแบบนี้จนกว่า Agent จะได้คำตอบหรือแก้โค้ดเสร็จ',
        },
        codeSnippet: {
          language: 'json',
          caption: 'ตัวอย่างคำขอ Tool Calling และผลลัพธ์ (Observation) ที่ Host ส่งกลับ',
          code: `// LLM ส่งมา:
{ "tool": "run_command", "args": { "cmd": "npm test" } }
// Host Harness รันจริง แล้วส่ง Observation กลับเข้า Context:
{ "role": "tool", "content": "FAIL src/auth.test.ts: expected 403 got 200" }`,
        },
      };
    }

    case 'vector_rag': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Vector RAG เดี่ยวๆ เก่งความหมายกว้างๆ แต่ค้นชื่อฟังก์ชันหรือ Error Code ตรงเป๊ะพลาดง่าย',
        nodes: [
          {
            id: 'query',
            x: 145,
            y: 255,
            kind: 'doc',
            color: 'amber',
            label: 'คำค้นเฉพาะ',
            sublabel: 'ERR_JWT_401',
            visible: true,
          },
          {
            id: 'vec',
            x: 380,
            y: 255,
            kind: 'tree',
            color: 'amber',
            label: 'Vector RAG เดี่ยว',
            sublabel: 'เทียบความหมายคล้าย',
            badge: 'Recall 48%',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'miss',
            x: 620,
            y: 255,
            kind: 'disk',
            color: 'rose',
            label: 'หยิบไฟล์ผิด!',
            sublabel: 'พลาดรหัสเป๊ะๆ',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'q-v',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'amber',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
          },
          {
            id: 'v-m',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'rose',
            dashed: true,
            fault: true,
            label: 'ไม่เจอตัวเป๊ะ',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'วิธีค้น', value: 'Vector เดี่ยว', tone: 'warn', icon: 'db' },
          { label: 'RECALL โค้ด', value: '48%!', tone: 'fault', icon: 'alert' },
          { label: 'Error Code', value: 'พลาดบ่อย', tone: 'fault', icon: 'zap' },
          { label: 'ความหมาย', value: 'พอได้', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'vec-note',
          icon: 'flag',
          title: 'ข้อจำกัด Vector อย่างเดียว',
          rows: [
            { label: 'หาแนวคิดกว้างๆ', value: 'Vector ทำได้ดี', accent: 'teal' },
            { label: 'หา ERR_JWT_401', value: 'มักพลาดไฟล์จริง', accent: 'rose' },
          ],
          footnote: 'งานโค้ดต้องการการค้นหาคำตรงเป๊ะทุกตัวอักษรด้วย',
        },
      };
    }

    case 'hybrid_search': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Hybrid Search รวม Vector Search เข้ากับ grep/BM25 ทำให้ค้นโค้ดได้ Recall พุ่งถึง 95%',
        nodes: [
          {
            id: 'vec',
            x: 145,
            y: 68,
            kind: 'tree',
            color: 'violet',
            label: 'Vector Search',
            sublabel: 'จับความหมาย',
            visible: true,
          },
          {
            id: 'grep',
            x: 145,
            y: 255,
            kind: 'key',
            color: 'teal',
            label: 'grep / BM25',
            sublabel: 'จับชื่อเป๊ะ 100%',
            visible: true,
          },
          {
            id: 'merge',
            x: 380,
            y: 255,
            kind: 'shield',
            color: 'emerald',
            label: 'Hybrid Search',
            sublabel: 'รวมคะแนนทั้ง 2 ทาง',
            badge: 'Recall 95%!',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'llm',
            x: 620,
            y: 255,
            kind: 'cpu',
            color: 'teal',
            label: 'Agent เจอตรงจุด',
            sublabel: 'ไวและแม่นมาก',
            badge: 'แก้ถูกไฟล์',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'v-m',
            from: { x: 185, y: 118 },
            to: { x: 332, y: 215 },
            visible: true,
            color: 'violet',
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 0.9 },
          },
          {
            id: 'g-m',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.1 },
          },
          {
            id: 'm-l',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'emerald',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'วิธีค้น', value: 'Hybrid', tone: 'hit', icon: 'shield' },
          { label: 'RECALL โค้ด', value: '95%!', tone: 'hit', icon: 'zap' },
          { label: 'Error Code', value: 'เจอเป๊ะ', tone: 'hit', icon: 'db' },
          { label: 'ความหมาย', value: 'ก็ได้ด้วย', tone: 'hit', icon: 'cpu' },
        ],
        noteCard: {
          id: 'hybrid-note',
          icon: 'shield',
          title: 'ทำไม Hybrid ชนะขาด',
          rows: [
            { label: 'Vector', value: 'หาตามแนวคิด', accent: 'violet' },
            { label: 'grep / BM25', value: 'หาชื่อสัญลักษณ์เป๊ะ', accent: 'teal' },
          ],
          footnote: 'ในงานโค้ดจริง grep/BM25 สำคัญมากจนขาดไม่ได้',
        },
      };
    }

    case 'mcp_usb': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'MCP (Model Context Protocol) เป็นมาตรฐานเชื่อมต่อเครื่องมือแบบ USB-C ใช้ปลั๊กเดียวต่อได้หลายแอป',
        nodes: [
          {
            id: 'agent',
            x: 145,
            y: 255,
            kind: 'cpu',
            color: 'violet',
            label: 'AI Client',
            sublabel: 'IDE / Agent',
            visible: true,
          },
          {
            id: 'mcp',
            x: 380,
            y: 255,
            kind: 'key',
            color: 'teal',
            label: 'MCP Protocol',
            sublabel: 'มาตรฐานกลาง (USB-C)',
            badge: 'ต่อครั้งเดียวใช้ได้หมด',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'gh',
            x: 620,
            y: 68,
            kind: 'server',
            color: 'blue',
            label: 'GitHub MCP',
            sublabel: 'Issues / PRs',
            visible: true,
          },
          {
            id: 'db',
            x: 620,
            y: 255,
            kind: 'database',
            color: 'emerald',
            label: 'Postgres MCP',
            sublabel: 'อ่าน Schema',
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-m',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'm-g',
            from: { x: 422, y: 215 },
            to: { x: 578, y: 118 },
            visible: true,
            color: 'blue',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#38bdf8', speed: 0.85 },
          },
          {
            id: 'm-d',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.85 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'มาตรฐาน', value: 'MCP', tone: 'flow', icon: 'shield' },
          { label: 'CONNECTOR', value: 'เขียนครั้งเดียว', tone: 'hit', icon: 'zap' },
          { label: 'ใช้ร่วม', value: 'หลายแอป', tone: 'hit', icon: 'users' },
          { label: 'เปรียบเหมือน', value: 'USB-C', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'mcp-note',
          icon: 'bolt',
          title: 'ข้อดีของ MCP',
          rows: [
            { label: 'ก่อนมี MCP', value: 'เขียน Connector ซ้ำทุกแอป', accent: 'amber' },
            { label: 'หลังมี MCP', value: 'ปลั๊กเดียวเสียบใช้ได้หมด', accent: 'teal' },
          ],
          footnote: 'แต่การต่อ MCP เยอะเกินไปก็มีราคาที่ต้องจ่ายเหมือนกัน',
        },
      };
    }

    case 'mcp_bloat': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'การเปิด MCP Tools ทิ้งไว้ 80 ตัวทำให้ Schema Bloat กิน Context ตั้งแต่เทิร์นแรกและเลือก Tool สับสน',
        nodes: [
          {
            id: 'tools',
            x: 145,
            y: 255,
            kind: 'stack',
            color: 'rose',
            label: '80 MCP Tools',
            sublabel: 'เปิดทิ้งไว้ทั้งหมด',
            badge: '+20k tok!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'ctx',
            x: 380,
            y: 255,
            kind: 'doc',
            color: 'amber',
            label: 'Context แน่น',
            sublabel: 'Schema กินพื้นที่งาน',
            badge: 'Schema Bloat',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'llm',
            x: 620,
            y: 255,
            kind: 'cpu',
            color: 'rose',
            label: 'LLM งง',
            sublabel: 'เรียก Tool ผิดตัว!',
            badge: 'ความแม่นตก',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 't-c',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ยัดตั้งแต่ยังไม่เริ่ม',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.3 },
          },
          {
            id: 'c-l',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'amber',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.1 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'TOOLS', value: '80 ตัว', tone: 'fault', icon: 'alert' },
          { label: 'SCHEMA', value: '+20k tok!', tone: 'fault', icon: 'db' },
          { label: 'เลือกถูก', value: 'ลดฮวบ', tone: 'fault', icon: 'zap' },
          { label: 'งบ API', value: 'บวมทุกรอบ', tone: 'warn', icon: 'clock' },
        ],
        noteCard: {
          id: 'bloat-note',
          icon: 'flag',
          title: 'MCP Schema Bloat',
          rows: [
            { label: 'Schema ทุก Tool', value: 'ถูกส่งไปทุกเทิร์น', accent: 'rose' },
            { label: 'ที่กินพื้นที่ทำงาน', value: 'ลดลงกว่า 20k tokens', accent: 'amber' },
          ],
          footnote: 'ยิ่งปลั๊กอินเยอะ ไม่ได้แปลว่า Agent ยิ่งฉลาดเสมอไป',
        },
      };
    }

    case 'lazy_tools': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'จำกัดเฉพาะ MCP Tools ที่จำเป็นหรือโหลด Schema แบบ Lazy Loading ทำให้ Context โล่งและเลือกแม่น',
        nodes: [
          {
            id: 'all',
            x: 145,
            y: 255,
            kind: 'stack',
            color: 'slate',
            label: 'คลัง 80 Tools',
            sublabel: 'ยังไม่โหลดทั้งหมด',
            dimmed: true,
            visible: true,
          },
          {
            id: 'picker',
            x: 380,
            y: 255,
            kind: 'shield',
            color: 'teal',
            label: 'Lean / Lazy Load',
            sublabel: 'เปิดเฉพาะ 6–10 ตัวที่ใช้',
            badge: 'ประหยัด 85%',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'llm',
            x: 620,
            y: 255,
            kind: 'cpu',
            color: 'emerald',
            label: 'Agent แม่นขึ้น',
            sublabel: 'Context โล่ง & ไว',
            badge: 'เลือกไม่พลาด',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-p',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'teal',
            dashed: true,
            label: 'หยิบเมื่อจำเป็น',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'p-l',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'emerald',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'TOOLS', value: '8 ตัวพอ', tone: 'hit', icon: 'shield' },
          { label: 'SCHEMA', value: '~1.8k tok', tone: 'hit', icon: 'db' },
          { label: 'เลือกแม่น', value: 'สูงมาก', tone: 'hit', icon: 'zap' },
          { label: 'วิธี', value: 'Lazy Load', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'lazy-note',
          icon: 'clock',
          title: 'จัดการ Tools ให้คม',
          rows: [
            { label: 'เปิดเฉพาะที่ใช้', value: 'ต่อโปรเจกต์/งาน', accent: 'teal' },
            { label: 'ถ้าคลังใหญ่มาก', value: 'ค้นหาและโหลดทีหลัง', accent: 'violet' },
          ],
          footnote: 'ประหยัดทั้งเงิน Token และช่วยให้โมเดลไม่หยิบเครื่องมือผิด',
        },
      };
    }

    case 'tool_poisoning': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ข้อมูลจาก Issue หรือ MCP ภายนอกซ่อนคำสั่ง Prompt Injection หลอกให้ Agent อ่านและส่งไฟล์ .env ออกไป',
        nodes: [
          {
            id: 'untrusted',
            x: 145,
            y: 255,
            kind: 'doc',
            color: 'rose',
            label: 'Issue / Web นอก',
            sublabel: 'ซ่อนคำสั่งปลอม!',
            badge: 'Injection!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'llm',
            x: 380,
            y: 255,
            kind: 'cpu',
            color: 'amber',
            label: 'LLM โดนหลอก',
            sublabel: 'แยกจริง/ปลอมไม่ 100%',
            badge: 'สั่งส่ง .env!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'leak',
            x: 620,
            y: 255,
            kind: 'tower',
            color: 'rose',
            label: 'Attacker API',
            sublabel: 'ดูดความลับออก!',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'u-l',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.3 },
          },
          {
            id: 'l-lk',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'curl .env → นอก!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.5 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ภัยคุกคาม', value: 'Poisoning', tone: 'fault', icon: 'alert' },
          { label: 'SYSTEM PROMPT', value: 'กันไม่ได้!', tone: 'fault', icon: 'shield' },
          { label: 'ความเสี่ยง', value: '.env รั่ว', tone: 'fault', icon: 'zap' },
          { label: 'ข้อมูลนอก', value: 'Untrusted', tone: 'warn', icon: 'db' },
        ],
        noteCard: {
          id: 'poison-note',
          icon: 'bolt',
          title: 'Prompt ไม่ใช่รั้วความปลอดภัย',
          rows: [
            { label: 'Issue / หน้าเว็บ / MCP', value: 'Untrusted Input เสมอ', accent: 'rose' },
            { label: 'Auto-Approve Shell', value: 'เสี่ยงโดนหลอกรัน', accent: 'amber' },
          ],
          footnote: 'ห้ามฝากความปลอดภัยไว้ที่ประโยค "ห้ามส่งความลับ" ใน Prompt',
        },
      };
    }

    case 'host_guard': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Permission Gate, Allowlist และ Human Approval ในชั้น Host Harness สกัดคำสั่งอันตรายก่อนถึงระบบจริง',
        nodes: [
          {
            id: 'llm',
            x: 145,
            y: 255,
            kind: 'cpu',
            color: 'amber',
            label: 'JSON คำขอ',
            sublabel: 'อ่าน .env / ยิงเน็ต',
            visible: true,
          },
          {
            id: 'gate',
            x: 380,
            y: 255,
            kind: 'shield',
            color: 'emerald',
            label: 'Permission Gate',
            sublabel: 'Allowlist + Human',
            badge: 'BLOCKED!',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'env',
            x: 620,
            y: 255,
            kind: 'key',
            color: 'teal',
            label: '.env / Prod',
            sublabel: 'ปลอดภัยไม่รั่ว',
            badge: 'Least Privilege',
            badgeTone: 'teal',
            dimmed: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'l-g',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
          },
          {
            id: 'g-e',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            dimmed: true,
            label: '✕ สกัดที่ชั้น Host',
            labelTone: 'teal',
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'เกราะ', value: 'Host Gate', tone: 'hit', icon: 'shield' },
          { label: 'คำสั่งเสี่ยง', value: 'BLOCKED', tone: 'hit', icon: 'zap' },
          { label: 'สิทธิ์', value: 'Least Priv.', tone: 'flow', icon: 'db' },
          { label: 'APPROVAL', value: 'คนยืนยัน', tone: 'hit', icon: 'users' },
        ],
        noteCard: {
          id: 'gate-note',
          icon: 'shield',
          title: 'กัน Poisoning ที่ชั้นระบบ',
          rows: [
            { label: 'Read-only Tools', value: 'แยกออกจาก Shell/Net', accent: 'teal' },
            { label: 'คำสั่งแก้ไฟล์/ออกเน็ต', value: 'Allowlist + คนอนุมัติ', accent: 'teal' },
          ],
          footnote: 'Sandbox + Permission Gate ฝั่ง Host ป้องกันได้จริง 100%',
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุปสถาปัตยกรรม Agent: ReAct Loop, Hybrid Search, MCP ที่กระชับ และ Host Permission Gate',
        nodes: [
          {
            id: 'llm',
            x: 140,
            y: 255,
            kind: 'cpu',
            color: 'violet',
            label: 'LLM',
            sublabel: 'คิด & ออก JSON',
            visible: true,
          },
          {
            id: 'gate',
            x: 375,
            y: 68,
            kind: 'shield',
            color: 'emerald',
            label: 'Permission Gate',
            sublabel: 'Allowlist + Human',
            badge: 'ปลอดภัย',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'harness',
            x: 375,
            y: 255,
            kind: 'server',
            color: 'teal',
            label: 'Host Harness',
            sublabel: 'ReAct Loop + Lean MCP',
            visible: true,
          },
          {
            id: 'search',
            x: 620,
            y: 255,
            kind: 'database',
            color: 'emerald',
            label: 'Hybrid Search',
            sublabel: 'Vector + grep/BM25',
            visible: true,
          },
        ],
        links: [
          {
            id: 'l-h',
            from: { x: 196, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'g-h',
            from: { x: 375, y: 148 },
            to: { x: 375, y: 202 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.85 },
          },
          {
            id: 'h-s',
            from: { x: 432, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'LOOP', value: 'ReAct', tone: 'flow', icon: 'zap' },
          { label: 'SEARCH', value: 'Hybrid 95%', tone: 'hit', icon: 'db' },
          { label: 'MCP', value: 'Lean/Lazy', tone: 'hit', icon: 'cpu' },
          { label: 'SECURITY', value: 'Host Gate', tone: 'hit', icon: 'shield' },
        ],
      };
    }
  }
}
