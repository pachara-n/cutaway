import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';
import type { DioramaNodeSpec, DioramaLinkSpec } from '@/components/diorama/types';

export type DockerMode =
  | 'vm_heavy'
  | 'container_shared'
  | 'layer_cache_miss'
  | 'multistage_slim';

export interface DockerSimInput {
  mode: DockerMode;
  sliderValue: number; // 1..6 app instances
  toggleOn: boolean; // false = root user, true = non-root USER
}

export function simulateDocker({
  mode,
  sliderValue,
  toggleOn,
}: DockerSimInput): StudioSimOutput {
  const instances = Math.max(1, Math.min(6, Math.round(sliderValue || 3)));
  const isNonRoot = toggleOn;

  if (mode === 'vm_heavy') {
    const totalRamMb = instances * 2048;
    const bootSec = 38 + instances * 4;
    const nodes: DioramaNodeSpec[] = [
      {
        id: 'host',
        x: 145,
        y: 235,
        kind: 'server',
        color: 'slate',
        label: 'Host Hardware',
        sublabel: 'Hypervisor Layer',
        badge: 'VM Host',
        badgeTone: 'neutral',
        visible: true,
      },
      {
        id: 'guest_os',
        x: 380,
        y: 165,
        kind: 'stack',
        color: 'amber',
        label: 'Guest OS x' + instances,
        sublabel: 'แบก Kernel แยกทุกตัว',
        badge: 'Heavy OS',
        badgeTone: 'amber',
        metaSlots: ['App Bin', 'Libs', 'GuestOS', 'Kernel'],
        visible: true,
        fault: true,
      },
      {
        id: 'disk',
        x: 380,
        y: 315,
        kind: 'disk',
        color: 'amber',
        label: 'VM Disk Image',
        sublabel: 'ไฟล์อิมเมจหลาย GB',
        metaSlots: ['1', '2', '3', '4', '5', '6'],
        visible: true,
      },
      {
        id: 'runtime',
        x: 615,
        y: 235,
        kind: 'server',
        color: 'rose',
        label: `${instances} VM Instances`,
        sublabel: `${(totalRamMb / 1024).toFixed(1)} GB RAM`,
        badge: `บูต ${bootSec}s`,
        badgeTone: 'fault',
        fault: true,
        visible: true,
      },
    ];

    const links: DioramaLinkSpec[] = [
      {
        id: 'l1',
        from: { x: 195, y: 215 },
        to: { x: 325, y: 175 },
        visible: true,
        color: 'amber',
        label: 'Hypervisor',
        labelTone: 'amber',
        packet: { mode: 'forward', outboundColor: '#f59e0b', speed: 0.55 },
      },
      {
        id: 'l2',
        from: { x: 435, y: 175 },
        to: { x: 565, y: 220 },
        visible: true,
        color: 'rose',
        label: 'ซ้ำ OS เต็มตัว',
        labelTone: 'fault',
        fault: true,
        packet: { mode: 'forward', outboundColor: '#fb7185', speed: 0.45 },
      },
      {
        id: 'l3',
        from: { x: 435, y: 305 },
        to: { x: 565, y: 255 },
        visible: true,
        color: 'amber',
        dashed: true,
        label: 'Disk I/O',
        labelTone: 'neutral',
      },
    ];

    return {
      scene: {
        viewBox: [38, 30, 730, 390],
        ariaLabel: 'จำลอง VM แบก Guest OS แยกทุกตัว',
        nodes,
        links,
      },
      hud: [
        { label: 'Boot Time', value: `${bootSec} s`, tone: 'fault' },
        { label: 'RAM รวม', value: `${(totalRamMb / 1024).toFixed(1)} GB`, tone: 'fault' },
        { label: 'Image Size', value: '4.2 GB', tone: 'warn' },
        { label: 'Cache Hit', value: '0%', tone: 'warn' },
      ],
      captionTh: `VM แยกขาดสูง แต่ทุกเครื่องต้องแบก Guest OS + Kernel เต็มตัว ทำให้ ${instances} เครื่องกิน RAM ${(totalRamMb / 1024).toFixed(1)} GB และบูตช้ามาก`,
      codeSnippet: {
        language: 'bash',
        caption: 'VM แต่ละตัวบูต Linux Kernel แยกกันหมด',
        code: `# VM Stack (แยก Hardware เสมือน)
Host Hardware -> Hypervisor -> Guest Kernel -> Guest OS -> App
# ผลลัพธ์: แยกปลอดภัยสูง แต่เปลือง RAM และบูตช้า 30-60 วินาที`,
      },
    };
  }

  if (mode === 'container_shared') {
    const totalRamMb = 180 + instances * 95;
    const nodes: DioramaNodeSpec[] = [
      {
        id: 'host',
        x: 145,
        y: 235,
        kind: 'server',
        color: 'teal',
        label: 'Host Linux',
        sublabel: 'Shared Kernel เดียว',
        badge: '1 Kernel',
        badgeTone: 'teal',
        visible: true,
      },
      {
        id: 'isolation',
        x: 380,
        y: 165,
        kind: 'shield',
        color: isNonRoot ? 'emerald' : 'amber',
        label: 'Namespaces',
        sublabel: isNonRoot ? 'PID/Net + Non-root' : 'PID/Net (รัน root!)',
        badge: isNonRoot ? 'Hardened' : 'root UID 0',
        badgeTone: isNonRoot ? 'teal' : 'amber',
        fault: !isNonRoot,
        visible: true,
      },
      {
        id: 'cgroups',
        x: 380,
        y: 310,
        kind: 'bucket',
        color: 'blue',
        label: 'cgroups Limit',
        sublabel: 'คุมเพดาน CPU & RAM',
        metaSlots: ['*CPU', '*RAM', 'I/O'],
        visible: true,
      },
      {
        id: 'runtime',
        x: 615,
        y: 235,
        kind: 'queue',
        color: 'teal',
        label: `${instances} Containers`,
        sublabel: `${totalRamMb} MB RAM รวม`,
        badge: 'บูต 0.8s',
        badgeTone: 'teal',
        metaSlots: Array.from({ length: Math.min(4, instances) }, (_, i) => `C${i + 1}`),
        visible: true,
      },
    ];

    const links: DioramaLinkSpec[] = [
      {
        id: 'l1',
        from: { x: 195, y: 215 },
        to: { x: 325, y: 175 },
        visible: true,
        color: 'teal',
        label: 'Syscall ตรง',
        labelTone: 'teal',
        packet: { mode: 'bounce', outboundColor: '#2dd4bf', returnColor: '#38bdf8' },
      },
      {
        id: 'l2',
        from: { x: 195, y: 255 },
        to: { x: 325, y: 300 },
        visible: true,
        color: 'blue',
        label: 'Quota',
        labelTone: 'neutral',
        packet: { mode: 'forward', outboundColor: '#38bdf8' },
      },
      {
        id: 'l3',
        from: { x: 435, y: 175 },
        to: { x: 560, y: 220 },
        visible: true,
        color: isNonRoot ? 'emerald' : 'amber',
        label: isNonRoot ? 'Isolated' : 'เสี่ยง root',
        labelTone: isNonRoot ? 'teal' : 'amber',
        packet: { mode: 'forward', outboundColor: isNonRoot ? '#34d399' : '#f59e0b' },
      },
      {
        id: 'l4',
        from: { x: 435, y: 300 },
        to: { x: 560, y: 255 },
        visible: true,
        color: 'blue',
        dashed: true,
      },
    ];

    return {
      scene: {
        viewBox: [38, 30, 730, 390],
        ariaLabel: 'จำลอง Container แชร์ Host Linux Kernel ผ่าน Namespaces และ cgroups',
        nodes,
        links,
      },
      hud: [
        { label: 'Boot Time', value: '0.8 s', tone: 'hit' },
        { label: 'RAM รวม', value: `${totalRamMb} MB`, tone: 'hit' },
        { label: 'Image Size', value: '185 MB', tone: 'flow' },
        { label: 'สิทธิ์รัน', value: isNonRoot ? 'Non-root' : 'root (เสี่ยง)', tone: isNonRoot ? 'hit' : 'warn' },
      ],
      captionTh: isNonRoot
        ? `Container คือ Process ปกติที่แชร์ Linux Kernel เดียวกัน แยกมุมมองด้วย Namespaces คุมทรัพยากรด้วย cgroups และรันแบบ Non-root ปลอดภัย`
        : `Container แชร์ Host Kernel จึงเบาและบูตใน 0.8s แต่ตอนนี้ยังรันเป็น root (UID 0) — ลองกดเปิด Non-root USER เพื่อลดความเสี่ยง!`,
      codeSnippet: {
        language: 'bash',
        caption: 'Container แยกมุมมองและเพดานทรัพยากรบน Host Kernel เดียวกัน',
        code: `# รัน container พร้อมคุม cgroups และสิทธิ์ non-root
docker run --memory=256m --cpus=0.5 --user 1001:1001 my-api:1.0`,
      },
    };
  }

  if (mode === 'layer_cache_miss') {
    const buildSec = 95 + instances * 8;
    const nodes: DioramaNodeSpec[] = [
      {
        id: 'dev',
        x: 140,
        y: 235,
        kind: 'laptop',
        color: 'blue',
        label: 'แก้โค้ด 1 บรรทัด',
        sublabel: 'src/app.ts เปลี่ยน',
        badge: 'git diff +1',
        badgeTone: 'neutral',
        visible: true,
      },
      {
        id: 'layers',
        x: 385,
        y: 235,
        kind: 'stack',
        color: 'rose',
        label: 'Dockerfile ลำดับผิด',
        sublabel: 'COPY . . อยู่บน npm ci!',
        badge: 'Cache พัง!',
        badgeTone: 'fault',
        metaSlots: ['node:20', 'COPY . .', 'npm ci!', 'build!'],
        fault: true,
        visible: true,
      },
      {
        id: 'registry',
        x: 620,
        y: 235,
        kind: 'disk',
        color: 'rose',
        label: 'Fat Image',
        sublabel: 'รวม devDeps + cache',
        badge: '1.15 GB',
        badgeTone: 'fault',
        metaSlots: ['1', '2', '3', '4', '5', '6', '7'],
        fault: true,
        visible: true,
      },
    ];

    const links: DioramaLinkSpec[] = [
      {
        id: 'l1',
        from: { x: 195, y: 235 },
        to: { x: 325, y: 235 },
        visible: true,
        color: 'rose',
        label: 'Invalidate ตั้งแต่ชั้น 2',
        labelTone: 'fault',
        fault: true,
        packet: { mode: 'forward', outboundColor: '#fb7185' },
      },
      {
        id: 'l2',
        from: { x: 445, y: 235 },
        to: { x: 550, y: 235 },
        visible: true,
        color: 'rose',
        label: `โหลดใหม่ ${buildSec}s`,
        labelTone: 'fault',
        fault: true,
      },
    ];

    return {
      scene: {
        viewBox: [38, 30, 730, 390],
        ariaLabel: 'จำลอง Dockerfile ที่เรียง Layer ผิดจน Cache พังทุกครั้งที่แก้โค้ด',
        nodes,
        links,
      },
      hud: [
        { label: 'Build Time', value: `${buildSec} s`, tone: 'fault' },
        { label: 'Cache Hit', value: '25%', tone: 'fault' },
        { label: 'Image Size', value: '1.15 GB', tone: 'fault' },
        { label: 'Layers ใหม่', value: '3 / 4 ชั้น', tone: 'warn' },
      ],
      captionTh: `วาง COPY . . ไว้ก่อน npm ci แค่แก้โค้ด 1 บรรทัดก็ทำ Cache พังไล่ลงมาทุกชั้น ต้องโหลด node_modules ใหม่หมด แถมได้ Image อ้วน 1.15 GB!`,
      codeSnippet: {
        language: 'bash',
        caption: 'Anti-pattern: วาง COPY . . ก่อนติดตั้ง Dependencies',
        code: `FROM node:20              # ~900 MB + build tools ติดมาหมด
WORKDIR /app
COPY . .                  # แก้ไฟล์เดียว -> Layer นี้พังทันที!
RUN npm ci                # ต้องโหลด package ใหม่ทุกรอบ (ช้า!)
RUN npm run build
CMD ["node", "dist/index.js"]`,
      },
    };
  }

  // multistage_slim
  const nodes: DioramaNodeSpec[] = [
    {
      id: 'builder',
      x: 155,
      y: 235,
      kind: 'stack',
      color: 'blue',
      label: 'Stage 1: Builder',
      sublabel: 'แยก package.json ก่อน',
      badge: 'Cache Hit!',
      badgeTone: 'teal',
      metaSlots: ['node:20', 'pkg.json', 'npm ci✓', 'src+tsc'],
      visible: true,
    },
    {
      id: 'filter',
      x: 385,
      y: 235,
      kind: 'shield',
      color: isNonRoot ? 'emerald' : 'amber',
      label: 'COPY --from',
      sublabel: isNonRoot ? 'คัดเฉพาะ dist + USER' : 'คัด dist (ยังเป็น root)',
      badge: isNonRoot ? 'Non-root' : 'root!',
      badgeTone: isNonRoot ? 'teal' : 'amber',
      fault: !isNonRoot,
      visible: true,
    },
    {
      id: 'runtime',
      x: 615,
      y: 235,
      kind: 'server',
      color: 'teal',
      label: 'Stage 2: Slim',
      sublabel: `รัน ${instances} Containers ไว`,
      badge: '115 MB',
      badgeTone: 'teal',
      visible: true,
    },
  ];

  const links: DioramaLinkSpec[] = [
    {
      id: 'l1',
      from: { x: 215, y: 235 },
      to: { x: 335, y: 235 },
      visible: true,
      color: 'teal',
      label: 'ส่งแค่ dist/',
      labelTone: 'teal',
      packet: { mode: 'forward', outboundColor: '#2dd4bf' },
    },
    {
      id: 'l2',
      from: { x: 435, y: 235 },
      to: { x: 560, y: 235 },
      visible: true,
      color: isNonRoot ? 'emerald' : 'amber',
      label: 'Image เบาลง 90%',
      labelTone: isNonRoot ? 'teal' : 'amber',
      packet: { mode: 'forward', outboundColor: '#34d399' },
    },
  ];

  return {
    scene: {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'จำลอง Multi-Stage Build และ Layer Cache ที่ถูกต้อง',
      nodes,
      links,
    },
    hud: [
      { label: 'Build Time', value: '6 s', tone: 'hit' },
      { label: 'Cache Hit', value: '85%', tone: 'hit' },
      { label: 'Image Size', value: '115 MB', tone: 'hit' },
      { label: 'สิทธิ์รัน', value: isNonRoot ? 'Non-root' : 'root (เสี่ยง)', tone: isNonRoot ? 'hit' : 'warn' },
    ],
    captionTh: isNonRoot
      ? `Multi-Stage Build + แยก COPY package*.json ก่อน: แก้โค้ดแล้ว Build จบใน 6 วินาที ทิ้งเครื่องมือ build ไว้ Stage แรก และรันเป็น Non-root!`
      : `Build ไวและ Image เล็กลงเหลือ 115 MB แล้ว! ลองเปิดสวิตช์ Non-root USER เพื่อปิดช่องโหว่การรันด้วยสิทธิ์ root`,
    codeSnippet: {
      language: 'bash',
      caption: 'Multi-Stage Dockerfile: Cache ตรงจุด + Slim + Non-root',
      code: `FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./      # วางไฟล์ที่เปลี่ยนน้อยไว้บนสุด
RUN npm ci                 # รอบถัดไปใช้ Cache ทันที!
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
USER node                  # ห้ามรันด้วยสิทธิ์ root!
CMD ["node", "dist/index.js"]`,
    },
  };
}
