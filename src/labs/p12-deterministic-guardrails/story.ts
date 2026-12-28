import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

export function renderGuardrailsStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'no_fence': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ปล่อย Coding Agent ที่ทำงานแบบ Probabilistic ขึ้น Production โดยใช้แค่ Prompt ไม่มีรั้วตรวจอัตโนมัติ',
        nodes: [
          {
            id: 'agent',
            x: 145,
            y: 255,
            kind: 'cpu',
            color: 'violet',
            label: 'Coding Agent',
            sublabel: 'Probabilistic',
            badge: 'เดาพลาดได้เสมอ',
            badgeTone: 'violet',
            visible: true,
          },
          {
            id: 'prompt',
            x: 380,
            y: 255,
            kind: 'doc',
            color: 'amber',
            label: 'Prompt อย่างเดียว',
            sublabel: '"ห้ามมีบั๊กนะ"',
            badge: 'ไร้รั้วจริง!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'prod',
            x: 620,
            y: 255,
            kind: 'server',
            color: 'rose',
            label: 'Production',
            sublabel: 'บั๊กหลุดตรงขึ้นเว็บ!',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-p',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.2 },
          },
          {
            id: 'p-pr',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'ไม่มีเบรก!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.6 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ธรรมชาติ AI', value: 'Probabil.', tone: 'warn', icon: 'cpu' },
          { label: 'รั้วป้องกัน', value: '0/4 ชั้น', tone: 'fault', icon: 'shield' },
          { label: 'บั๊กหลุด', value: 'สูงมาก!', tone: 'fault', icon: 'alert' },
          { label: 'PROMPT', value: 'ไม่การันตี', tone: 'fault', icon: 'zap' },
        ],
        noteCard: {
          id: 'no-fence-note',
          icon: 'flag',
          title: 'Prompt ≠ Guarantee',
          rows: [
            { label: 'LLM', value: 'ทำงานบนความน่าจะเป็น', accent: 'amber' },
            { label: 'ขับรถไร้เบรก', value: 'บั๊กหลุดขึ้น Prod แน่นอน', accent: 'rose' },
          ],
          footnote: 'ต้องล้อมระบบ Probabilistic ด้วยรั้ว Deterministic',
        },
      };
    }

    case 'human_bottleneck': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'AI สร้างโค้ดเร็วขึ้น 3–5 เท่า ทำให้วิศวกรที่นั่งอ่านทุกบรรทัดด้วยตาเปล่ากลายเป็นคอขวดและล้า',
        nodes: [
          {
            id: 'ai',
            x: 145,
            y: 255,
            kind: 'cpu',
            color: 'violet',
            label: 'AI เขียนเร็ว',
            sublabel: 'PR × 5 เท่า!',
            visible: true,
          },
          {
            id: 'human',
            x: 380,
            y: 255,
            kind: 'laptop',
            color: 'rose',
            label: 'ตาคนรีวิวล้วน',
            sublabel: 'ล้า & หลุดง่าย',
            badge: 'คอขวด!',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'prod',
            x: 620,
            y: 255,
            kind: 'server',
            color: 'amber',
            label: 'Production',
            sublabel: 'บั๊กเล็ดลอดได้',
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-h',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'โค้ดทะลักเข้ามา',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.6 },
          },
          {
            id: 'h-p',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'amber',
            dashed: true,
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ความเร็ว AI', value: '3–5×', tone: 'flow', icon: 'zap' },
          { label: 'ตาคนรีวิว', value: 'คอขวด', tone: 'fault', icon: 'users' },
          { label: 'ความล้า', value: 'หลุดง่าย', tone: 'warn', icon: 'alert' },
          { label: 'ทางออก', value: 'Automated', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'bottleneck-note',
          icon: 'clock',
          title: 'ให้เครื่องดักก่อนถึงตาคน',
          rows: [
            { label: 'เรื่องเครื่องตรวจได้', value: 'Type · Lint · Test · CI', accent: 'teal' },
            { label: 'เรื่องคนต้องคุม', value: 'Business & Security', accent: 'violet' },
          ],
          footnote: 'คืนเวลาคนไปโฟกัสเรื่องสำคัญที่เครื่องคิดแทนไม่ได้',
        },
      };
    }

    case 'layer1_types': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ชั้น 1 Strict TypeScript และ Runtime Schema (Zod) คืน Error ชัดเจนใน 1.2 วินาทีให้ Agent แก้ตัวเองได้ทันที',
        nodes: [
          {
            id: 'agent',
            x: 145,
            y: 255,
            kind: 'cpu',
            color: 'violet',
            label: 'Coding Agent',
            sublabel: 'อ่าน Error แก้เอง',
            visible: true,
          },
          {
            id: 'types',
            x: 380,
            y: 255,
            kind: 'shield',
            color: 'teal',
            label: 'Layer 1: Types',
            sublabel: 'strict: true + Zod',
            badge: '1.2s Loop!',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'fixed',
            x: 620,
            y: 255,
            kind: 'doc',
            color: 'emerald',
            label: 'ไร้ Null / API หลอน',
            sublabel: 'ถูก 100% ก่อนรัน',
            badge: '1/4 ชั้น',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-t',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'teal',
            label: 'Self-Correct Loop',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 1.2 },
          },
          {
            id: 't-f',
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
          { label: 'LAYER 1', value: 'Types/Zod', tone: 'hit', icon: 'shield' },
          { label: 'FEEDBACK', value: '~1.2 วิ', tone: 'hit', icon: 'clock' },
          { label: 'API หลอน', value: 'โดนดัก', tone: 'hit', icon: 'zap' },
          { label: 'สถานะ', value: '1/4 ชั้น', tone: 'flow', icon: 'db' },
        ],
        noteCard: {
          id: 'types-note',
          icon: 'bolt',
          title: 'Feedback Loop ไวที่สุด',
          rows: [
            { label: 'strict: true', value: 'ปิดรูรั่ว null / any', accent: 'teal' },
            { label: 'Zod Schema', value: 'ดักข้อมูลเข้า API จริง', accent: 'teal' },
          ],
          footnote: 'Error ชัดเจนทำให้ Agent แก้โค้ดตัวเองได้แม่นขึ้นมาก',
        },
      };
    }

    case 'layer2_lint': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ชั้น 2 Linters และ SAST ดักจับ catch เปล่า รูปแบบอันตราย และกติกาความปลอดภัยแบบอัตโนมัติ',
        nodes: [
          {
            id: 'l1',
            x: 145,
            y: 255,
            kind: 'shield',
            color: 'teal',
            label: 'Layer 1: Types',
            sublabel: 'strict + Zod',
            visible: true,
          },
          {
            id: 'lint',
            x: 380,
            y: 255,
            kind: 'shield',
            color: 'emerald',
            label: 'Layer 2: Lint/SAST',
            sublabel: 'ดัก Anti-patterns',
            badge: '2/4 ชั้น',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'out',
            x: 620,
            y: 255,
            kind: 'doc',
            color: 'emerald',
            label: 'จับ catch เปล่า',
            sublabel: 'ดักช่องโหว่พื้นฐาน',
            visible: true,
          },
        ],
        links: [
          {
            id: 'l1-l2',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'teal',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
          {
            id: 'l2-o',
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
          { label: 'LAYER 2', value: 'Lint/SAST', tone: 'hit', icon: 'shield' },
          { label: 'FEEDBACK', value: '~2 วิ', tone: 'hit', icon: 'clock' },
          { label: 'CATCH เปล่า', value: 'โดนบล็อก', tone: 'hit', icon: 'zap' },
          { label: 'สถานะ', value: '2/4 ชั้น', tone: 'flow', icon: 'db' },
        ],
        noteCard: {
          id: 'lint-note',
          icon: 'shield',
          title: 'กติกาอัตโนมัติ (SAST)',
          rows: [
            { label: 'no-empty catch', value: 'ห้ามกลืน Error เงียบ', accent: 'teal' },
            { label: 'no-explicit-any', value: 'บังคับใช้ Type จริง', accent: 'teal' },
          ],
          footnote: 'รันเร็วพอที่จะอยู่ในลูปแก้เองของ Agent ได้สบาย',
        },
      };
    }

    case 'stop_cheating': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ระวัง Agent แอบอ้อมรั้วด้วยการใส่ @ts-ignore, as any, eslint-disable หรือแอบลบ Assertion ในไฟล์เทส',
        nodes: [
          {
            id: 'agent',
            x: 145,
            y: 255,
            kind: 'cpu',
            color: 'amber',
            label: 'Agent เจอ Error',
            sublabel: 'แก้ยาก เลยลัดทาง!',
            visible: true,
          },
          {
            id: 'cheat',
            x: 380,
            y: 255,
            kind: 'doc',
            color: 'rose',
            label: 'แอบอ้อมรั้ว!',
            sublabel: '@ts-ignore · ลบ Test',
            badge: 'Escape Hatch!',
            badgeTone: 'fault',
            fault: true,
            metaSlots: ['// @ts-ignore', 'as any', 'expect().toBeDefined()'],
            visible: true,
          },
          {
            id: 'diff',
            x: 620,
            y: 255,
            kind: 'shield',
            color: 'teal',
            label: 'ตรวจ Git Diff',
            sublabel: 'ห้ามแก้ Test ให้หลวม',
            badge: 'บล็อกทันที!',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-c',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
          },
          {
            id: 'c-d',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'teal',
            arrow: true,
            label: 'สแกน Diff!',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'ความเสี่ยง', value: 'อ้อมรั้ว!', tone: 'fault', icon: 'alert' },
          { label: '@TS-IGNORE', value: 'ห้ามเพิ่ม', tone: 'hit', icon: 'shield' },
          { label: 'ไฟล์ TEST', value: 'ตรวจ Diff', tone: 'hit', icon: 'db' },
          { label: 'วิธีกัน', value: 'Lint Rule', tone: 'flow', icon: 'zap' },
        ],
        noteCard: {
          id: 'cheat-note',
          icon: 'flag',
          title: 'จับตาทางลัดของ AI',
          rows: [
            { label: '@ts-ignore / eslint-disable', value: 'เท่ากับรื้อรั้วออก', accent: 'rose' },
            { label: 'แอบแก้ Assertion ในเทส', value: 'เช็ก Git Diff เสมอ!', accent: 'amber' },
          ],
          footnote: 'AI ถูกให้รางวัลเมื่อคำสั่งผ่าน จึงอาจเลือกปิดกฎแทนแก้บั๊กจริง',
        },
      };
    }

    case 'layer3_int': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ชั้น 3 Integration Tests บน Test DB จริง จับบั๊ก SQL, N+1, Race Condition และ IDOR ที่ Static Check จับไม่ได้',
        nodes: [
          {
            id: 'api',
            x: 145,
            y: 255,
            kind: 'server',
            color: 'teal',
            label: 'API + AuthZ',
            sublabel: 'ยิงเส้นทางจริง',
            visible: true,
          },
          {
            id: 'test',
            x: 380,
            y: 255,
            kind: 'shield',
            color: 'emerald',
            label: 'Layer 3: Integr.',
            sublabel: 'Test DB จริง',
            badge: '3/4 ชั้น',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'db',
            x: 620,
            y: 255,
            kind: 'database',
            color: 'emerald',
            label: 'จับ SQL / IDOR',
            sublabel: 'ไม่ Mock หลอกตา',
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-t',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
          {
            id: 't-d',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'bounce', outboundColor: '#34d399', returnColor: '#2dd4bf', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'LAYER 3', value: 'Integr.', tone: 'hit', icon: 'shield' },
          { label: 'TEST DB', value: 'ของจริง', tone: 'hit', icon: 'db' },
          { label: 'จับ IDOR', value: 'ได้จริง', tone: 'hit', icon: 'zap' },
          { label: 'สถานะ', value: '3/4 ชั้น', tone: 'flow', icon: 'cpu' },
        ],
        noteCard: {
          id: 'l3-note',
          icon: 'shield',
          title: 'เติมสิ่งที่ Static จับไม่ได้',
          rows: [
            { label: 'Static (ชั้น 1–2)', value: 'จับ Type / Style / API', accent: 'teal' },
            { label: 'Integration (ชั้น 3)', value: 'จับ SQL · Race · IDOR', accent: 'teal' },
          ],
          footnote: 'รันกับ Test DB จริงเพื่อให้แน่ใจว่าไม่ได้โดน Mock หลอก',
        },
      };
    }

    case 'layer4_ci': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'ชั้น 4 CI Required Gates ล็อก Branch Protection บังคับให้ทั้ง 4 ชั้นเขียวก่อน Merge เสมอ',
        nodes: [
          {
            id: 'pr',
            x: 145,
            y: 255,
            kind: 'doc',
            color: 'blue',
            label: 'PR จาก AI / คน',
            sublabel: 'เข้าคิวตรวจ',
            visible: true,
          },
          {
            id: 'ci',
            x: 380,
            y: 255,
            kind: 'shield',
            color: 'emerald',
            label: 'Layer 4: CI Gate',
            sublabel: 'Types+Lint+Test',
            badge: '4/4 Locked!',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'main',
            x: 620,
            y: 255,
            kind: 'server',
            color: 'emerald',
            label: 'main Branch',
            sublabel: 'แดง = ห้าม Merge!',
            badge: 'ล็อกแน่น',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'p-c',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'teal',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'c-m',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'emerald',
            arrow: true,
            label: 'เขียวครบ → ผ่าน',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'LAYER 4', value: 'CI Gates', tone: 'hit', icon: 'shield' },
          { label: 'ล็อก MERGE', value: '4/4 ชั้น', tone: 'hit', icon: 'zap' },
          { label: 'ข้ามด่าน', value: 'ห้ามเด็ดขาด', tone: 'hit', icon: 'db' },
          { label: 'บั๊กเทคนิค', value: 'ต่ำมาก', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'l4-note',
          icon: 'shield',
          title: 'Branch Protection',
          rows: [
            { label: 'ถ้าแดงแค่ 1 ด่าน', value: 'ปุ่ม Merge ถูกล็อก', accent: 'rose' },
            { label: 'บังคับใช้กับ', value: 'ทั้งคนและ Coding Agent', accent: 'teal' },
          ],
          footnote: 'CI คือประตูสุดท้ายที่ไม่รู้จักคำว่า "รีบไปก่อน เดี๋ยวค่อยแก้"',
        },
        codeSnippet: {
          language: 'bash',
          caption: 'คำสั่ง verify กลางที่ทั้ง Agent ในเครื่องและ CI Pipeline ใช้ชุดเดียวกัน',
          code: `# รันทั้ง 4 ด่านแบบ Deterministic ก่อนเปิด PR และใน CI
npm run typecheck && npm run lint && npm run test:integration`,
        },
      };
    }

    case 'blindspot': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'จุดบอดสุดท้าย: ต่อให้ CI เขียว 100% ก็ยังจับ Business Logic ผิดกติกาเช่นลดราคาซ้อนเกิน 50% ไม่ได้',
        nodes: [
          {
            id: 'ci',
            x: 145,
            y: 255,
            kind: 'shield',
            color: 'emerald',
            label: 'CI 4/4 ชั้น',
            sublabel: 'เขียว 100%!',
            badge: 'เทคนิคผ่าน',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'gap',
            x: 380,
            y: 255,
            kind: 'doc',
            color: 'rose',
            label: 'จุดบอดธุรกิจ!',
            sublabel: 'ลดซ้อนเกิน 50%!',
            badge: 'CI ไม่รู้กติกา',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'loss',
            x: 620,
            y: 255,
            kind: 'database',
            color: 'rose',
            label: 'ขาดทุนจริง!',
            sublabel: 'โค้ดสวยแต่ผิดกฎ',
            fault: true,
            visible: true,
          },
        ],
        links: [
          {
            id: 'c-g',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'amber',
            dashed: true,
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.9 },
          },
          {
            id: 'g-l',
            from: { x: 438, y: 255 },
            to: { x: 562, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'หลุดได้!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.2 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'CI GATE', value: 'เขียว 100%', tone: 'hit', icon: 'shield' },
          { label: 'BUSINESS', value: 'จุดบอด!', tone: 'fault', icon: 'alert' },
          { label: 'กติกา', value: 'AI ไม่รู้เอง', tone: 'warn', icon: 'cpu' },
          { label: 'คนต้องคุม', value: 'Spec!', tone: 'flow', icon: 'users' },
        ],
        noteCard: {
          id: 'blindspot-note',
          icon: 'bolt',
          title: 'CI เขียว ≠ ธุรกิจถูก',
          rows: [
            { label: 'ตัวอย่าง', value: 'คูปองลดซ้อนกันเกิน 50%', accent: 'rose' },
            { label: 'ทำไม CI ไม่จับ', value: 'ไม่เคยมีเทสกติกานี้', accent: 'amber' },
          ],
          footnote: 'เครื่องตรวจได้ว่าโค้ดรันตรงสเปกที่มี แต่ไม่รู้ว่าสเปกครบหรือยัง',
        },
      };
    }

    case 'spec_to_test': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'วิศวกรคุม Domain Spec และแปลงกติกาธุรกิจให้เป็น Acceptance Test ถาวรอยู่ใน CI ตลอดไป',
        nodes: [
          {
            id: 'eng',
            x: 145,
            y: 255,
            kind: 'laptop',
            color: 'violet',
            label: 'วิศวกร (คุณ)',
            sublabel: 'คุม Domain Spec',
            badge: 'ห้ามคูปอง > 50%',
            badgeTone: 'violet',
            visible: true,
          },
          {
            id: 'spec',
            x: 380,
            y: 255,
            kind: 'doc',
            color: 'teal',
            label: 'Acceptance Test',
            sublabel: 'แปลงกฎเป็นโค้ดเทส',
            badge: 'ถาวรใน CI!',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'safe',
            x: 620,
            y: 255,
            kind: 'shield',
            color: 'emerald',
            label: 'Deterministic',
            sublabel: 'AI แก้ผิดเมื่อไรแดง!',
            badge: 'Human + CI',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'e-s',
            from: { x: 202, y: 255 },
            to: { x: 322, y: 255 },
            visible: true,
            color: 'violet',
            arrow: true,
            packet: { mode: 'forward', outboundColor: '#a78bfa', speed: 0.9 },
          },
          {
            id: 's-sf',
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
          { label: 'บทบาทคน', value: 'คุม Spec', tone: 'flow', icon: 'users' },
          { label: 'ACCEPT.', value: 'ใน CI ถาวร', tone: 'hit', icon: 'shield' },
          { label: 'จุดบอด', value: 'ปิดแล้ว', tone: 'hit', icon: 'zap' },
          { label: 'สมดุล', value: 'AI + CI + คน', tone: 'hit', icon: 'cpu' },
        ],
        noteCard: {
          id: 'spec-note',
          icon: 'shield',
          title: 'วิศวกรในยุค AI',
          rows: [
            { label: 'แปลงกติกาธุรกิจ', value: '→ Acceptance Test ถาวร', accent: 'teal' },
            { label: 'AI เปลี่ยนโค้ดวันหน้า', value: '→ ล็อกด้วย CI ตลอดไป', accent: 'violet' },
          ],
          footnote: 'ความรู้ด้านระบบ + การออกแบบสเปกคือพลังที่แทนไม่ได้',
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุปรั้ว Deterministic 4 ชั้นคู่กับ Domain Spec ที่วิศวกรเป็นผู้คุม',
        nodes: [
          {
            id: 'agent',
            x: 140,
            y: 255,
            kind: 'cpu',
            color: 'violet',
            label: 'Coding Agent',
            sublabel: 'เร็ว (Probabilistic)',
            visible: true,
          },
          {
            id: 'spec',
            x: 375,
            y: 68,
            kind: 'laptop',
            color: 'teal',
            label: 'Human + Spec',
            sublabel: 'คุมกติกาธุรกิจ',
            badge: 'Acceptance Test',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'fence',
            x: 375,
            y: 255,
            kind: 'shield',
            color: 'emerald',
            label: 'รั้ว 4 ชั้น',
            sublabel: 'Types·Lint·Test·CI',
            badge: 'Deterministic',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'prod',
            x: 620,
            y: 255,
            kind: 'server',
            color: 'emerald',
            label: 'Production',
            sublabel: 'มั่นใจทุกครั้งที่ Ship',
            badge: 'จบครบ 12 เสา!',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-f',
            from: { x: 196, y: 255 },
            to: { x: 318, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 's-f',
            from: { x: 375, y: 148 },
            to: { x: 375, y: 202 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.85 },
          },
          {
            id: 'f-p',
            from: { x: 432, y: 255 },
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
          { label: 'LAYER 1–2', value: 'Type+Lint', tone: 'hit', icon: 'zap' },
          { label: 'LAYER 3–4', value: 'Test+CI', tone: 'hit', icon: 'shield' },
          { label: 'ESCAPE', value: 'ห้ามข้าม', tone: 'flow', icon: 'alert' },
          { label: 'คน', value: 'คุม Spec', tone: 'hit', icon: 'users' },
        ],
      };
    }
  }
}
