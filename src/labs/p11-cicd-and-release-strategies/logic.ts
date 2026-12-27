import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';
import type { DioramaLinkSpec, DioramaNodeSpec } from '@/components/diorama/types';

export type ReleaseMode = 'big_bang' | 'rolling' | 'blue_green' | 'canary';

export interface ReleaseSimInput {
  mode: ReleaseMode;
  sliderValue: number; // 5..100 (% traffic to v2 in canary / rollout progress)
  toggleOn: boolean; // false = healthy v2, true = v2 has bug!
}

export function simulateRelease({
  mode,
  sliderValue,
  toggleOn,
}: ReleaseSimInput): StudioSimOutput {
  const pct = Math.max(5, Math.min(100, Math.round(sliderValue || 10)));
  const hasBug = toggleOn;

  if (mode === 'big_bang') {
    const nodes: DioramaNodeSpec[] = [
      {
        id: 'ci',
        x: 135,
        y: 230,
        kind: 'doc',
        color: 'blue',
        label: 'CI Artifact',
        sublabel: 'Build Once v2.0',
        badge: 'v2.0',
        badgeTone: 'neutral',
        metaSlots: ['Test OK', 'Img v2', 'SHA:8f2'],
        visible: true,
      },
      {
        id: 'router',
        x: 365,
        y: 230,
        kind: 'tower',
        color: hasBug ? 'rose' : 'amber',
        label: 'Load Balancer',
        sublabel: hasBug ? 'ลูกค้าโดน 500 ทุกคน!' : 'ปิดเว็บสลับเครื่อง',
        badge: hasBug ? '100% พัง!' : 'Downtime',
        badgeTone: 'fault',
        fault: true,
        visible: true,
      },
      {
        id: 'prod',
        x: 605,
        y: 230,
        kind: 'server',
        color: hasBug ? 'rose' : 'amber',
        label: 'Prod Fleet (v2)',
        sublabel: 'ทับเครื่องเดิม 100%',
        badge: hasBug ? 'Error 500' : 'ทับ v1',
        badgeTone: hasBug ? 'fault' : 'amber',
        fault: hasBug,
        visible: true,
      },
    ];

    const links: DioramaLinkSpec[] = [
      {
        id: 'l1',
        from: { x: 195, y: 230 },
        to: { x: 310, y: 230 },
        visible: true,
        color: 'amber',
        label: 'Deploy 100%',
        labelTone: 'amber',
        packet: { mode: 'forward', outboundColor: '#f59e0b' },
      },
      {
        id: 'l2',
        from: { x: 420, y: 230 },
        to: { x: 550, y: 230 },
        visible: true,
        color: hasBug ? 'rose' : 'amber',
        label: hasBug ? 'กระทบ 100%' : 'หยุดรับงาน 3m',
        labelTone: 'fault',
        fault: hasBug,
        packet: { mode: 'forward', outboundColor: hasBug ? '#fb7185' : '#f59e0b' },
      },
    ];

    return {
      scene: {
        viewBox: [38, 30, 730, 390],
        ariaLabel: 'จำลอง Big-Bang Deploy ที่ทับระบบทั้งหมดพร้อมกัน',
        nodes,
        links,
      },
      hud: [
        { label: 'Downtime', value: '3 นาที', tone: 'fault' },
        { label: 'Blast Radius', value: hasBug ? '100%' : '100%', tone: 'fault' },
        { label: 'Rollback', value: '5–15 นาที', tone: 'fault' },
        { label: 'ค่าเครื่อง', value: '1.0x', tone: 'hit' },
      ],
      captionTh: hasBug
        ? `Big-Bang Deploy + เจอบั๊กใน v2: ผู้ใช้ 100% เจอ Error พร้อมกันหมด และต้องรอ Deploy v1 ทับใหม่นานหลายนาที!`
        : `Big-Bang (Recreate) ประหยัดเครื่อง 1x จริง แต่ต้องปิดระบบชั่วคราวและรับความเสี่ยง Blast Radius เต็ม 100%`,
      codeSnippet: {
        language: 'bash',
        caption: 'Build Once, Deploy Everywhere — ห้าม Rebuild ใหม่ตอนขึ้น Prod',
        code: `# หลักสำคัญของ CI/CD: Build Image ครั้งเดียวแล้วอ้างด้วย Digest เดิม
docker build -t app:sha-8f2a1 .
docker push registry/app:sha-8f2a1
# Staging และ Production ต้องรัน Image SHA เดียวกัน 100%`,
      },
    };
  }

  if (mode === 'rolling') {
    const v2Ratio = Math.max(25, Math.min(100, Math.round(pct / 25) * 25));
    const v1Ratio = 100 - v2Ratio;
    const nodes: DioramaNodeSpec[] = [
      {
        id: 'router',
        x: 155,
        y: 230,
        kind: 'tower',
        color: 'blue',
        label: 'Load Balancer',
        sublabel: 'ตรวจ /health ก่อนสลับ',
        badge: 'Zero Down',
        badgeTone: 'teal',
        visible: true,
      },
      {
        id: 'v1',
        x: 415,
        y: 145,
        kind: 'server',
        color: 'teal',
        label: `Old Pods (v1)`,
        sublabel: `รับงาน ${v1Ratio}%`,
        badge: v1Ratio > 0 ? 'v1 Active' : 'Drained',
        badgeTone: v1Ratio > 0 ? 'teal' : 'neutral',
        dimmed: v1Ratio === 0,
        visible: true,
      },
      {
        id: 'v2',
        x: 415,
        y: 310,
        kind: 'server',
        color: hasBug ? 'rose' : 'amber',
        label: `New Pods (v2)`,
        sublabel: `รับงาน ${v2Ratio}%`,
        badge: hasBug ? 'CrashLoop!' : 'Rolling v2',
        badgeTone: hasBug ? 'fault' : 'amber',
        fault: hasBug,
        visible: true,
      },
      {
        id: 'db',
        x: 635,
        y: 230,
        kind: 'database',
        color: 'violet',
        label: 'Shared DB',
        sublabel: 'v1+v2 อ่านพร้อมกัน!',
        badge: 'Expand/Contract',
        badgeTone: 'violet',
        visible: true,
      },
    ];

    const links: DioramaLinkSpec[] = [
      {
        id: 'l1',
        from: { x: 205, y: 210 },
        to: { x: 355, y: 155 },
        visible: v1Ratio > 0,
        color: 'teal',
        label: `${v1Ratio}%`,
        labelTone: 'teal',
        packet: { mode: 'forward', outboundColor: '#2dd4bf' },
      },
      {
        id: 'l2',
        from: { x: 205, y: 250 },
        to: { x: 355, y: 300 },
        visible: true,
        color: hasBug ? 'rose' : 'amber',
        label: hasBug ? `พัง ${v2Ratio}%` : `${v2Ratio}%`,
        labelTone: hasBug ? 'fault' : 'amber',
        fault: hasBug,
        packet: { mode: 'forward', outboundColor: hasBug ? '#fb7185' : '#f59e0b' },
      },
      {
        id: 'l3',
        from: { x: 470, y: 160 },
        to: { x: 585, y: 215 },
        visible: v1Ratio > 0,
        color: 'violet',
        dashed: true,
      },
      {
        id: 'l4',
        from: { x: 470, y: 295 },
        to: { x: 585, y: 245 },
        visible: true,
        color: 'violet',
        dashed: true,
        label: 'Schema ร่วม',
        labelTone: 'violet',
      },
    ];

    return {
      scene: {
        viewBox: [38, 30, 730, 390],
        ariaLabel: 'จำลอง Rolling Update ที่สลับ Pod ทีละชุดโดย v1 และ v2 ใช้ฐานข้อมูลร่วมกัน',
        nodes,
        links,
      },
      hud: [
        { label: 'Downtime', value: '0 วินาที', tone: 'hit' },
        { label: 'Blast Radius', value: hasBug ? `${v2Ratio}%` : 'ทยอยสลับ', tone: hasBug ? 'warn' : 'flow' },
        { label: 'Rollback', value: '2–5 นาที', tone: 'warn' },
        { label: 'ค่าเครื่อง', value: '1.2x', tone: 'hit' },
      ],
      captionTh: hasBug
        ? `Rolling Update หยุดเมื่อ Readiness Probe พัง แต่ผู้ใช้ ${v2Ratio}% ที่หลุดเข้า v2 ไปแล้วได้รับผลกระทบ และต้องทยอย Rollback ทีละเครื่อง`
        : `Rolling Update ไม่ต้องจ่ายค่าเครื่อง 2 เท่า แต่ระหว่างสลับจะมี v1 กับ v2 รันคู่กัน! ห้ามลบหรือเปลี่ยนชื่อคอลัมน์ DB ทันทีเด็ดขาด`,
      codeSnippet: {
        language: 'bash',
        caption: 'Rolling Update ต้องมี Readiness Probe + Backward-Compatible Migration',
        code: `# 1. Expand: เพิ่มคอลัมน์ใหม่แบบ nullable (v1 & v2 ทำงานได้ทั้งคู่)
# 2. Rolling Update: สลับทีละ 25% เมื่อ GET /healthz ตอบ 200 OK
# 3. Contract: ค่อยลบคอลัมน์เก่าใน Release ถัดไปหลัง v1 หายหมดแล้ว`,
      },
    };
  }

  if (mode === 'blue_green') {
    const nodes: DioramaNodeSpec[] = [
      {
        id: 'router',
        x: 155,
        y: 230,
        kind: 'tower',
        color: hasBug ? 'teal' : 'emerald',
        label: 'Router Switch',
        sublabel: hasBug ? 'ดีดกลับ Blue ทันที!' : 'สลับทราฟฟิกฉับพลัน',
        badge: hasBug ? 'Rollback 2s' : 'Switch 100%',
        badgeTone: 'teal',
        visible: true,
      },
      {
        id: 'blue',
        x: 420,
        y: 145,
        kind: 'server',
        color: 'blue',
        label: 'Blue Env (v1)',
        sublabel: hasBug ? 'รับงานคืน 100%' : 'สแตนด์บายพร้อมกู้',
        badge: hasBug ? 'ACTIVE' : 'Standby',
        badgeTone: hasBug ? 'teal' : 'neutral',
        dimmed: !hasBug,
        visible: true,
      },
      {
        id: 'green',
        x: 420,
        y: 310,
        kind: 'server',
        color: hasBug ? 'rose' : 'emerald',
        label: 'Green Env (v2)',
        sublabel: hasBug ? 'ตัดทราฟฟิกออกแล้ว' : 'รับงาน 100% เต็ม',
        badge: hasBug ? 'Bug! Isolated' : 'ACTIVE',
        badgeTone: hasBug ? 'fault' : 'teal',
        fault: hasBug,
        dimmed: hasBug,
        visible: true,
      },
      {
        id: 'ci',
        x: 635,
        y: 230,
        kind: 'shield',
        color: 'teal',
        label: 'Smoke Test',
        sublabel: 'ตรวจ Green ก่อนสลับ',
        badge: '2x Infra',
        badgeTone: 'amber',
        visible: true,
      },
    ];

    const links: DioramaLinkSpec[] = [
      {
        id: 'l1',
        from: { x: 205, y: 210 },
        to: { x: 360, y: 155 },
        visible: true,
        color: 'blue',
        dashed: !hasBug,
        dimmed: !hasBug,
        label: hasBug ? '100% กู้คืนไว!' : 'Standby 0%',
        labelTone: hasBug ? 'teal' : 'neutral',
        packet: hasBug ? { mode: 'forward', outboundColor: '#38bdf8' } : { mode: 'none' },
      },
      {
        id: 'l2',
        from: { x: 205, y: 250 },
        to: { x: 360, y: 300 },
        visible: true,
        color: hasBug ? 'rose' : 'emerald',
        dashed: hasBug,
        dimmed: hasBug,
        fault: hasBug,
        label: hasBug ? 'ตัดออก 0%' : '100% Live',
        labelTone: hasBug ? 'fault' : 'teal',
        packet: !hasBug ? { mode: 'forward', outboundColor: '#34d399' } : { mode: 'none' },
      },
      {
        id: 'l3',
        from: { x: 585, y: 245 },
        to: { x: 475, y: 300 },
        visible: true,
        color: 'teal',
        dashed: true,
        label: 'Verify',
        labelTone: 'neutral',
      },
    ];

    return {
      scene: {
        viewBox: [38, 30, 730, 390],
        ariaLabel: 'จำลอง Blue-Green Deployment ที่สลับทราฟฟิกและ Rollback ได้ทันที',
        nodes,
        links,
      },
      hud: [
        { label: 'Downtime', value: '0 วินาที', tone: 'hit' },
        { label: 'Blast Radius', value: hasBug ? 'สั้นมาก' : '100% สลับฉับ', tone: hasBug ? 'warn' : 'flow' },
        { label: 'Rollback', value: '< 5 วินาที', tone: 'hit' },
        { label: 'ค่าเครื่อง', value: '2.0x', tone: 'warn' },
      ],
      captionTh: hasBug
        ? `Blue-Green Rollback ไวที่สุด! พอ Green (v2) เจอบั๊ก แค่สับสวิตช์ Router กลับไป Blue (v1) ที่เปิดรอไว้ ระบบก็ฟื้นในไม่กี่วินาที`
        : `Blue-Green เตรียมสภาพแวดล้อม Green คู่ขนาน 100% สลับทราฟฟิกได้ทันทีและ Rollback ไวมาก แต่แลกกับต้นทุนเครื่องชั่วคราว 2 เท่า`,
      codeSnippet: {
        language: 'bash',
        caption: 'Blue-Green Switch ระดับ Load Balancer / Service Selector',
        code: `# สลับทราฟฟิก 100% ไปยัง Green
kubectl patch svc api-prod -p '{"spec":{"selector":{"env":"green"}}}'
# ถ้าเจอบั๊ก: สับกลับ Blue ทันทีใน 1 คำสั่ง!
kubectl patch svc api-prod -p '{"spec":{"selector":{"env":"blue"}}}'`,
      },
    };
  }

  // canary
  const canaryPct = Math.min(50, pct);
  const stablePct = 100 - canaryPct;
  const nodes: DioramaNodeSpec[] = [
    {
      id: 'router',
      x: 145,
      y: 230,
      kind: 'tower',
      color: 'teal',
      label: 'Traffic Splitter',
      sublabel: `แบ่ง ${canaryPct}% ไป Canary`,
      badge: `${canaryPct}% Canary`,
      badgeTone: hasBug ? 'amber' : 'teal',
      visible: true,
    },
    {
      id: 'v1',
      x: 395,
      y: 145,
      kind: 'server',
      color: 'teal',
      label: 'Stable (v1)',
      sublabel: `ปลอดภัย ${stablePct}%`,
      badge: `${stablePct}% Safe`,
      badgeTone: 'teal',
      visible: true,
    },
    {
      id: 'v2',
      x: 395,
      y: 310,
      kind: 'server',
      color: hasBug ? 'rose' : 'amber',
      label: 'Canary (v2)',
      sublabel: `ลองกลุ่มเล็ก ${canaryPct}%`,
      badge: hasBug ? '5xx พุ่ง!' : `${canaryPct}% Test`,
      badgeTone: hasBug ? 'fault' : 'amber',
      fault: hasBug,
      visible: true,
    },
    {
      id: 'monitor',
      x: 625,
      y: 230,
      kind: 'shield',
      color: hasBug ? 'rose' : 'emerald',
      label: 'Auto-Guard',
      sublabel: hasBug ? 'Auto-Rollback!' : 'p99 & 5xx ปกติ',
      badge: hasBug ? 'HALT!' : 'Promote OK',
      badgeTone: hasBug ? 'fault' : 'teal',
      fault: hasBug,
      visible: true,
    },
  ];

  const links: DioramaLinkSpec[] = [
    {
      id: 'l1',
      from: { x: 195, y: 210 },
      to: { x: 340, y: 155 },
      visible: true,
      color: 'teal',
      label: `${stablePct}%`,
      labelTone: 'teal',
      packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 1.1 },
    },
    {
      id: 'l2',
      from: { x: 195, y: 250 },
      to: { x: 340, y: 300 },
      visible: true,
      color: hasBug ? 'rose' : 'amber',
      label: `${canaryPct}%`,
      labelTone: hasBug ? 'fault' : 'amber',
      fault: hasBug,
      packet: { mode: 'forward', outboundColor: hasBug ? '#fb7185' : '#f59e0b', speed: 0.7 },
    },
    {
      id: 'l3',
      from: { x: 450, y: 300 },
      to: { x: 575, y: 245 },
      visible: true,
      color: hasBug ? 'rose' : 'emerald',
      dashed: true,
      label: hasBug ? 'Error > 1%' : 'Metrics OK',
      labelTone: hasBug ? 'fault' : 'teal',
      fault: hasBug,
    },
  ];

  return {
    scene: {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'จำลอง Canary Release ที่คุม Blast Radius ผ่านการแบ่งทราฟฟิกและจับ Metrics',
      nodes,
      links,
    },
    hud: [
      { label: 'Downtime', value: '0 วินาที', tone: 'hit' },
      { label: 'Blast Radius', value: `${canaryPct}%`, tone: canaryPct <= 15 ? 'hit' : 'warn' },
      { label: 'Rollback', value: '< 10 วินาที', tone: 'hit' },
      { label: 'ค่าเครื่อง', value: '1.1x', tone: 'hit' },
    ],
    captionTh: hasBug
      ? `Canary จับ 5xx ได้ทันทีตั้งแต่ทราฟฟิกแค่ ${canaryPct}%! ลูกค้าอีก ${stablePct}% ไม่รู้ตัวเลยด้วยซ้ำ และระบบดีดทราฟฟิกกลับ v1 อัตโนมัติ`
      : `Canary ปล่อยของใหม่ให้ผู้ใช้กลุ่มเล็ก ${canaryPct}% ลองก่อน เมื่อ p99 และ Error Rate ปกติค่อยขยับเป็น 25% -> 50% -> 100%`,
    codeSnippet: {
      language: 'json',
      caption: 'Canary Rollout Policy พร้อมเกณฑ์ Auto-Rollback',
      code: `{
  "steps": [5, 20, 50, 100],
  "intervalMinutes": 10,
  "autoRollbackWhen": { "http5xxRateGt": 0.01, "p99LatencyMsGt": 450 }
}`,
    },
  };
}
