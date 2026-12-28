import type { StoryFrameOutput } from '@/components/diorama/GuidedStoryStudio';
import type { DioramaSceneSpec } from '@/components/diorama/types';

const VB: [number, number, number, number] = [0, -38, 780, 480];

export function renderDockerStoryStep(preset: string): StoryFrameOutput {
  switch (preset) {
    case 'vm_heavy': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'รันแอป 3 ตัวบน Virtual Machine แยกกัน กิน RAM หลาย GB และบูตช้า',
        nodes: [
          {
            id: 'vm1',
            x: 150,
            y: 255,
            kind: 'server',
            color: 'rose',
            label: 'VM 1 (App A)',
            sublabel: 'Guest OS + Kernel',
            badge: '~2 GB RAM',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'vm2',
            x: 375,
            y: 255,
            kind: 'server',
            color: 'rose',
            label: 'VM 2 (App B)',
            sublabel: 'Guest OS + Kernel',
            badge: '~2 GB RAM',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'vm3',
            x: 600,
            y: 255,
            kind: 'server',
            color: 'rose',
            label: 'VM 3 (App C)',
            sublabel: 'Guest OS + Kernel',
            badge: '~2 GB RAM',
            badgeTone: 'fault',
            fault: true,
            visible: true,
          },
          {
            id: 'hyp',
            x: 375,
            y: 68,
            kind: 'cpu',
            color: 'amber',
            label: 'Hypervisor + Host',
            sublabel: 'จำลองฮาร์ดแวร์ซ้ำ 3 ชุด',
            badge: 'บูต 45 วินาที',
            badgeTone: 'amber',
            visible: true,
          },
        ],
        links: [
          {
            id: 'h-2',
            from: { x: 375, y: 202 },
            to: { x: 375, y: 148 },
            visible: true,
            color: 'amber',
            packet: { mode: 'none' },
          },
          {
            id: 'v1-2',
            from: { x: 210, y: 255 },
            to: { x: 315, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'v2-3',
            from: { x: 435, y: 255 },
            to: { x: 540, y: 255 },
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
          { label: 'RAM รวม (3 แอป)', value: '6.0 GB', tone: 'fault', icon: 'cpu' },
          { label: 'เวลาบูต', value: '30–60 วิ', tone: 'fault', icon: 'clock' },
          { label: 'GUEST OS', value: 'แบกซ้ำ 3 ชุด', tone: 'warn', icon: 'db' },
          { label: 'การแยกขาด', value: 'สูงมาก', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'vm-note',
          icon: 'flag',
          title: 'ข้อดี-ข้อเสียของ VM',
          rows: [
            { label: 'จุดแข็ง', value: 'แยก OS/Kernel ขาดจริง', accent: 'teal' },
            { label: 'จุดอ่อน', value: 'เปลือง RAM และบูตช้า', accent: 'rose' },
          ],
          footnote: 'แอปเล็กๆ แค่ 50 MB แต่ต้องแบก OS เต็มตัวถึง ~2 GB',
        },
      };
    }

    case 'vm_overhead': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Guest OS และ Kernel ที่ซ้ำกันในทุก VM กินทรัพยากรมหาศาลก่อนเริ่มรันโค้ดแอป',
        nodes: [
          {
            id: 'app',
            x: 150,
            y: 255,
            kind: 'doc',
            color: 'teal',
            label: 'โค้ดแอปจริง',
            sublabel: 'ขนาดแค่ ~50 MB',
            badge: 'ของที่อยากรัน',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'os',
            x: 375,
            y: 255,
            kind: 'stack',
            color: 'rose',
            label: 'Guest OS + Kernel',
            sublabel: 'ซ้ำทุกตัว VM!',
            badge: 'หนัก ~2 GB',
            badgeTone: 'fault',
            fault: true,
            metaSlots: ['OS', 'KERNEL'],
            visible: true,
          },
          {
            id: 'host',
            x: 605,
            y: 255,
            kind: 'cpu',
            color: 'amber',
            label: 'Host Hardware',
            sublabel: 'Hypervisor แบ่งให้',
            badge: 'สูญเสีย Overhead',
            badgeTone: 'amber',
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-o',
            from: { x: 210, y: 255 },
            to: { x: 315, y: 255 },
            visible: true,
            color: 'rose',
            label: 'ต้องพกติดตัว',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.0 },
          },
          {
            id: 'o-h',
            from: { x: 435, y: 255 },
            to: { x: 545, y: 255 },
            visible: true,
            color: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.0 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'โค้ดแอป', value: '~50 MB', tone: 'hit', icon: 'zap' },
          { label: 'GUEST OS', value: '~2 GB / VM', tone: 'fault', icon: 'db' },
          { label: 'OVERHEAD', value: 'สูงมาก', tone: 'fault', icon: 'cpu' },
          { label: 'คำถาม', value: 'แชร์ Kernel ได้ไหม?', tone: 'flow', icon: 'clock' },
        ],
        noteCard: {
          id: 'why-container',
          icon: 'pulse',
          title: 'ไอเดียเปลี่ยนโลก',
          rows: [
            { label: 'บน Linux เดียวกัน', value: 'ไม่ต้องมี Kernel 3 ตัว', accent: 'teal' },
            { label: 'แชร์ Host Kernel', value: 'ประหยัด RAM มหาศาล', accent: 'teal' },
          ],
          footnote: 'นี่คือจุดกำเนิดของ Linux Containers (Docker)',
        },
      };
    }

    case 'container_shared': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Container 3 ตัวแชร์ Host Linux Kernel เดียวกัน จึงเบาและบูตในไม่ถึงวินาที',
        nodes: [
          {
            id: 'c1',
            x: 150,
            y: 255,
            kind: 'bucket',
            color: 'teal',
            label: 'Container A',
            sublabel: 'Process แยกตัว',
            badge: '120 MB',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'c2',
            x: 375,
            y: 255,
            kind: 'bucket',
            color: 'teal',
            label: 'Container B',
            sublabel: 'Process แยกตัว',
            badge: '120 MB',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'c3',
            x: 600,
            y: 255,
            kind: 'bucket',
            color: 'teal',
            label: 'Container C',
            sublabel: 'Process แยกตัว',
            badge: '120 MB',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'kern',
            x: 375,
            y: 68,
            kind: 'cpu',
            color: 'emerald',
            label: 'Host Linux Kernel',
            sublabel: 'ใช้ร่วมกันตัวเดียว!',
            badge: 'บูต 0.8 วินาที',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'k-2',
            from: { x: 375, y: 202 },
            to: { x: 375, y: 148 },
            visible: true,
            color: 'emerald',
            label: 'แชร์ Kernel ร่วมกัน',
            labelTone: 'teal',
            packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#34d399', speed: 0.9 },
          },
          {
            id: 'c1-2',
            from: { x: 210, y: 255 },
            to: { x: 315, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'c2-3',
            from: { x: 435, y: 255 },
            to: { x: 540, y: 255 },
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
          { label: 'RAM รวม (3 แอป)', value: '0.36 GB', tone: 'hit', icon: 'cpu' },
          { label: 'เวลาบูต', value: '0.8 วิ', tone: 'hit', icon: 'clock' },
          { label: 'KERNEL', value: 'แชร์ร่วมกัน', tone: 'flow', icon: 'db' },
          { label: 'สิทธิ์ ROOT', value: 'อันตรายมาก!', tone: 'warn', icon: 'shield' },
        ],
        noteCard: {
          id: 'container-truth',
          icon: 'bolt',
          title: 'Container ไม่ใช่ VM จิ๋ว',
          rows: [
            { label: 'แท้จริงคือ', value: 'Linux Process ปกติ', accent: 'teal' },
            { label: 'ข้อควรระวัง', value: 'แชร์ Kernel → อย่ารัน root', accent: 'amber' },
          ],
          footnote: 'ถ้าโดนเจาะ Kernel ใน Container อาจกระทบเครื่อง Host ได้',
        },
      };
    }

    case 'namespaces': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Linux Namespaces คุมสิ่งที่ Container มองเห็น เช่น PID, Network และ Mount Filesystem',
        nodes: [
          {
            id: 'c1',
            x: 150,
            y: 255,
            kind: 'bucket',
            color: 'blue',
            label: 'Container A',
            sublabel: 'เห็น PID 1 ของตัวเอง',
            badge: 'แยกมุมมอง',
            badgeTone: 'teal',
            visible: true,
          },
          {
            id: 'ns',
            x: 375,
            y: 255,
            kind: 'shield',
            color: 'violet',
            label: 'Namespaces',
            sublabel: 'PID · Net · Mount',
            badge: 'สิ่งที่มองเห็น',
            badgeTone: 'violet',
            highlight: true,
            visible: true,
          },
          {
            id: 'c2',
            x: 600,
            y: 255,
            kind: 'bucket',
            color: 'emerald',
            label: 'Container B',
            sublabel: 'เห็นพอร์ต/ไฟล์แยกกัน',
            badge: 'ไม่เห็น A เลย',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-n',
            from: { x: 210, y: 255 },
            to: { x: 315, y: 255 },
            visible: true,
            color: 'violet',
            dashed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'n-b',
            from: { x: 435, y: 255 },
            to: { x: 540, y: 255 },
            visible: true,
            color: 'violet',
            dashed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'NAMESPACES', value: 'สิ่งที่มองเห็น', tone: 'hit', icon: 'shield' },
          { label: 'PID / NET', value: 'แยกอิสระ', tone: 'flow', icon: 'cpu' },
          { label: 'MOUNT / FS', value: 'แยกโฟลเดอร์', tone: 'flow', icon: 'db' },
          { label: 'คู่หูอีกตัว', value: 'cgroups', tone: 'hit', icon: 'zap' },
        ],
        noteCard: {
          id: 'ns-card',
          icon: 'shield',
          title: 'Namespaces = กำแพงบังตา',
          rows: [
            { label: 'PID Namespace', value: 'เห็นเฉพาะโปรเซสตัวเอง', accent: 'violet' },
            { label: 'Net Namespace', value: 'IP/Port แยกกัน', accent: 'violet' },
          ],
          footnote: 'ทำให้แต่ละ Container นึกว่าตัวเองอยู่คนเดียวในเครื่อง',
        },
      };
    }

    case 'cgroups': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Linux cgroups คุมปริมาณ CPU และ RAM ที่แต่ละ Container ใช้ได้',
        nodes: [
          {
            id: 'c1',
            x: 150,
            y: 255,
            kind: 'bucket',
            color: 'amber',
            label: 'Container A',
            sublabel: 'Memory Leak!',
            badge: 'พยายามกิน 4 GB',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'cg',
            x: 375,
            y: 255,
            kind: 'shield',
            color: 'teal',
            label: 'cgroups (Limit)',
            sublabel: 'CPU 1 core · RAM 512 MB',
            badge: 'ตีกรอบโควตา!',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'c2',
            x: 600,
            y: 255,
            kind: 'bucket',
            color: 'emerald',
            label: 'Container B',
            sublabel: 'ไม่โดนแย่ง RAM',
            badge: 'ยังทำงานปกติ',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'a-c',
            from: { x: 210, y: 255 },
            to: { x: 315, y: 255 },
            visible: true,
            color: 'amber',
            label: 'ชนเพดาน 512 MB',
            labelTone: 'amber',
            packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 1.1 },
          },
          {
            id: 'c-b',
            from: { x: 435, y: 255 },
            to: { x: 540, y: 255 },
            visible: true,
            color: 'emerald',
            dashed: true,
            label: 'ปกป้อง B',
            labelTone: 'teal',
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'CGROUPS', value: 'เพดานทรัพยากร', tone: 'hit', icon: 'cpu' },
          { label: 'LIMIT RAM', value: '512 MB', tone: 'flow', icon: 'db' },
          { label: 'ถ้าเกินลิมิต', value: 'OOMKilled (137)', tone: 'warn', icon: 'alert' },
          { label: 'CONTAINER B', value: 'ไม่กระทบ!', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'cg-card',
          icon: 'pulse',
          title: 'จำคู่เทียบไม่สลับ',
          rows: [
            { label: 'Namespaces', value: 'สิ่งที่ "มองเห็น"', accent: 'violet' },
            { label: 'cgroups', value: 'ปริมาณที่ "ใช้ได้"', accent: 'teal' },
          ],
          footnote: 'กัน Container ตัวเดียวที่บั๊กกิน RAM จนเครื่องล่มทั้งโฮสต์',
        },
      };
    }

    case 'layer_stack': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Docker Image ประกอบขึ้นจาก Read-Only Layers ซ้อนกันทีละคำสั่ง',
        nodes: [
          {
            id: 'l1',
            x: 145,
            y: 255,
            kind: 'stack',
            color: 'blue',
            label: '1. Base Image',
            sublabel: 'FROM node:20-alpine',
            badge: 'เปลี่ยนน้อยสุด',
            badgeTone: 'teal',
            metaSlots: ['OS', 'NODE'],
            visible: true,
          },
          {
            id: 'l2',
            x: 375,
            y: 255,
            kind: 'stack',
            color: 'teal',
            label: '2. Dependencies',
            sublabel: 'npm ci',
            badge: 'Cache ใช้ซ้ำได้',
            badgeTone: 'teal',
            metaSlots: ['NODE_MOD'],
            highlight: true,
            visible: true,
          },
          {
            id: 'l3',
            x: 605,
            y: 255,
            kind: 'stack',
            color: 'amber',
            label: '3. App Code',
            sublabel: 'COPY src/ ...',
            badge: 'เปลี่ยนบ่อยสุด',
            badgeTone: 'amber',
            metaSlots: ['SRC', 'DIST'],
            visible: true,
          },
        ],
        links: [
          {
            id: 'l1-2',
            from: { x: 205, y: 255 },
            to: { x: 315, y: 255 },
            visible: true,
            color: 'blue',
            packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 0.9 },
          },
          {
            id: 'l2-3',
            from: { x: 435, y: 255 },
            to: { x: 545, y: 255 },
            visible: true,
            color: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'โครงสร้าง', value: 'Layers ซ้อนกัน', tone: 'flow', icon: 'db' },
          { label: 'คุณสมบัติ', value: 'Read-Only', tone: 'hit', icon: 'shield' },
          { label: 'CACHE RULE', value: 'บนเปลี่ยน→ล่างหลุด', tone: 'warn', icon: 'zap' },
          { label: 'การจัดเรียง', value: 'นิ่ง → เปลี่ยนบ่อย', tone: 'hit', icon: 'clock' },
        ],
        noteCard: {
          id: 'layer-rule',
          icon: 'flag',
          title: 'กฎทอง Layer Cache',
          rows: [
            { label: 'บนสุด', value: 'ของที่นานๆ เปลี่ยนที', accent: 'teal' },
            { label: 'ล่างสุด', value: 'โค้ดที่แก้ทุกวัน', accent: 'amber' },
          ],
          footnote: 'ถ้าชั้นใดเปลี่ยน ทุกชั้นถัดลงมาต้องสร้างใหม่ทั้งหมด',
        },
      };
    }

    case 'layer_cache_miss': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'วาง COPY . . ก่อน RUN npm ci ทำให้แก้โค้ดบรรทัดเดียว Cache พังทั้งสาย',
        nodes: [
          {
            id: 'l1',
            x: 145,
            y: 255,
            kind: 'stack',
            color: 'emerald',
            label: '1. FROM node:20',
            sublabel: 'Cache Hit',
            badge: '1.1 GB อ้วน!',
            badgeTone: 'amber',
            metaSlots: ['FULL OS'],
            visible: true,
          },
          {
            id: 'l2',
            x: 375,
            y: 255,
            kind: 'stack',
            color: 'rose',
            label: '2. COPY . .',
            sublabel: 'แก้โค้ด 1 บรรทัด',
            badge: 'CACHE MISS!',
            badgeTone: 'fault',
            fault: true,
            metaSlots: ['CHANGED'],
            visible: true,
          },
          {
            id: 'l3',
            x: 605,
            y: 255,
            kind: 'stack',
            color: 'rose',
            label: '3. RUN npm ci',
            sublabel: 'โหลดแพ็กเกจใหม่หมด!',
            badge: 'ช้า 90 วินาที!',
            badgeTone: 'fault',
            fault: true,
            metaSlots: ['REBUILD'],
            visible: true,
          },
        ],
        links: [
          {
            id: 'l1-2',
            from: { x: 205, y: 255 },
            to: { x: 315, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
          {
            id: 'l2-3',
            from: { x: 435, y: 255 },
            to: { x: 545, y: 255 },
            visible: true,
            color: 'rose',
            fault: true,
            label: 'โดมิโนพัง!',
            labelTone: 'fault',
            packet: { mode: 'forward', outboundColor: '#fb7185', speed: 1.4 },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'CACHE HIT', value: '25%', tone: 'fault', icon: 'zap' },
          { label: 'BUILD TIME', value: '90 วินาที', tone: 'fault', icon: 'clock' },
          { label: 'IMAGE SIZE', value: '1.15 GB', tone: 'fault', icon: 'db' },
          { label: 'USER สิทธิ์', value: 'root (UID 0)', tone: 'fault', icon: 'shield' },
        ],
        codeSnippet: {
          language: 'bash',
          caption: '❌ วาง COPY . . ก่อน npm ci ทำให้แก้โค้ดบรรทัดเดียวต้องโหลดแพ็กเกจใหม่ทั้งก้อน',
          code: `FROM node:20
WORKDIR /app
COPY . .        # แก้ README.md บรรทัดเดียวก็ Cache พัง!
RUN npm ci      # โหลดแพ็กเกจใหม่ทุกรอบ`,
        },
      };
    }

    case 'cache_order': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'วาง COPY package*.json และ RUN npm ci ไว้ก่อน COPY . . เพื่อให้ใช้ Cache ได้เกือบทุกรอบ',
        nodes: [
          {
            id: 'l1',
            x: 145,
            y: 255,
            kind: 'stack',
            color: 'emerald',
            label: '1. package*.json',
            sublabel: 'RUN npm ci',
            badge: 'CACHE HIT ✅',
            badgeTone: 'teal',
            highlight: true,
            metaSlots: ['CACHED'],
            visible: true,
          },
          {
            id: 'l2',
            x: 375,
            y: 255,
            kind: 'stack',
            color: 'teal',
            label: '2. COPY src/',
            sublabel: 'แก้แค่โค้ดเรา',
            badge: 'Rebuild แค่ชั้นนี้',
            badgeTone: 'teal',
            metaSlots: ['FAST'],
            visible: true,
          },
          {
            id: 'l3',
            x: 605,
            y: 255,
            kind: 'doc',
            color: 'violet',
            label: '.dockerignore',
            sublabel: 'กัน .git / .env',
            badge: 'ไม่หลุดเข้า Image',
            badgeTone: 'violet',
            visible: true,
          },
        ],
        links: [
          {
            id: 'l1-2',
            from: { x: 205, y: 255 },
            to: { x: 315, y: 255 },
            visible: true,
            color: 'emerald',
            label: 'ข้ามโหลดแพ็กเกจ',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.9 },
          },
          {
            id: 'l2-3',
            from: { x: 435, y: 255 },
            to: { x: 545, y: 255 },
            visible: true,
            color: 'violet',
            dashed: true,
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'CACHE HIT', value: '85%', tone: 'hit', icon: 'zap' },
          { label: 'BUILD TIME', value: '8 วินาที', tone: 'hit', icon: 'clock' },
          { label: 'LOCKFILE', value: 'COPY ก่อนโค้ด', tone: 'hit', icon: 'db' },
          { label: '.DOCKERIGNORE', value: 'กัน .env/.git', tone: 'hit', icon: 'shield' },
        ],
        noteCard: {
          id: 'order-card',
          icon: 'shield',
          title: 'แค่สลับ 2 บรรทัด',
          rows: [
            { label: 'ก่อนแก้', value: 'Build 90 วินาที', accent: 'rose' },
            { label: 'หลังสลับ', value: 'Build 8 วินาที!', accent: 'teal' },
          ],
          footnote: 'ตราบใดที่ package-lock.json ไม่เปลี่ยน Docker ก็ใช้ Cache เดิม',
        },
      };
    }

    case 'multistage_slim': {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'Multi-Stage Build ทิ้งเครื่องมือ Build ไว้ Stage แรก แล้วรันไฟล์พร้อมใช้ด้วย USER non-root',
        nodes: [
          {
            id: 'b',
            x: 150,
            y: 255,
            kind: 'cpu',
            color: 'amber',
            label: 'Stage 1: Builder',
            sublabel: 'Compiler + devDeps',
            badge: 'ทิ้งไว้เบื้องหลัง',
            badgeTone: 'amber',
            visible: true,
          },
          {
            id: 'r',
            x: 380,
            y: 255,
            kind: 'bucket',
            color: 'emerald',
            label: 'Stage 2: Runtime',
            sublabel: 'node:20-alpine + dist/',
            badge: '115 MB (-90%!)',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'u',
            x: 610,
            y: 255,
            kind: 'shield',
            color: 'teal',
            label: 'USER node',
            sublabel: 'Non-root (UID 1000)',
            badge: 'ปลอดภัยขึ้นเยอะ',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'b-r',
            from: { x: 210, y: 255 },
            to: { x: 320, y: 255 },
            visible: true,
            color: 'teal',
            label: 'COPY --from=builder',
            labelTone: 'teal',
            packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.9 },
          },
          {
            id: 'r-u',
            from: { x: 440, y: 255 },
            to: { x: 550, y: 255 },
            visible: true,
            color: 'emerald',
            packet: { mode: 'none' },
          },
        ],
      };
      return {
        scene,
        hud: [
          { label: 'IMAGE SIZE', value: '115 MB', tone: 'hit', icon: 'db' },
          { label: 'BUILD TIME', value: '6 วินาที', tone: 'hit', icon: 'clock' },
          { label: 'DEV TOOLS', value: 'ไม่หลุดขึ้น Prod', tone: 'hit', icon: 'zap' },
          { label: 'USER สิทธิ์', value: 'non-root', tone: 'hit', icon: 'shield' },
        ],
        codeSnippet: {
          language: 'bash',
          caption: 'Dockerfile มาตรฐาน Production: Layer Cache + Multi-Stage + Non-root',
          code: `FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
USER node
CMD ["node", "dist/server.js"]`,
        },
      };
    }

    default: {
      const scene: DioramaSceneSpec = {
        viewBox: VB,
        ariaLabel: 'สรุป VM vs Container, Namespaces/cgroups, Layer Cache และ Multi-Stage Build',
        nodes: [
          {
            id: 'kern',
            x: 145,
            y: 255,
            kind: 'cpu',
            color: 'teal',
            label: 'Shared Kernel',
            sublabel: 'Namespaces + cgroups',
            badge: 'บูต 0.8 วิ',
            badgeTone: 'teal',
            highlight: true,
            visible: true,
          },
          {
            id: 'cache',
            x: 375,
            y: 255,
            kind: 'stack',
            color: 'violet',
            label: 'Layer Cache',
            sublabel: 'npm ci ก่อน COPY . .',
            badge: 'Build ไว 10x',
            badgeTone: 'violet',
            visible: true,
          },
          {
            id: 'slim',
            x: 605,
            y: 255,
            kind: 'shield',
            color: 'emerald',
            label: 'Multi-Stage',
            sublabel: '115 MB · USER node',
            badge: 'เล็ก & ปลอดภัย',
            badgeTone: 'teal',
            visible: true,
          },
        ],
        links: [
          {
            id: 'k-c',
            from: { x: 205, y: 255 },
            to: { x: 315, y: 255 },
            visible: true,
            color: 'slate',
            dashed: true,
            packet: { mode: 'none' },
          },
          {
            id: 'c-s',
            from: { x: 435, y: 255 },
            to: { x: 545, y: 255 },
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
          { label: 'CONTAINER', value: 'แชร์ Host Kernel', tone: 'hit', icon: 'cpu' },
          { label: 'ISOLATION', value: 'NS + cgroups', tone: 'flow', icon: 'shield' },
          { label: 'LAYER CACHE', value: 'Lockfile ก่อน', tone: 'hit', icon: 'zap' },
          { label: 'RUNTIME', value: 'Multi-Stage+user', tone: 'hit', icon: 'db' },
        ],
      };
    }
  }
}
