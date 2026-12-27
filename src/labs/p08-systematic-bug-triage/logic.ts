import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';
import type { DioramaLinkSpec, DioramaNodeSpec } from '@/components/diorama/types';

export type TriageMode = 'blast_radius' | 'recent_deploy' | 'reverse_isolation' | 'repro_evidence';

export interface TriageSimInput {
  mode: TriageMode;
  sliderValue: number; // minutes since deploy (0..60)
  toggleOn: boolean; // binary search isolation vs random guessing
  stepIdx: number;
}

export interface TriageMetrics {
  blastRadiusPct: number;
  remainingLayers: number;
  minutesToPinpoint: number;
  evidenceCaptured: boolean;
  deployCorrelated: boolean;
}

export function computeTriageMetrics(
  mode: TriageMode,
  minutesSinceDeploy: number,
  useBinarySearch: boolean
): TriageMetrics {
  const mins = Math.max(0, Math.min(60, Math.round(minutesSinceDeploy)));
  const deployCorrelated = mins <= 25;
  const blastRadiusPct = Math.min(100, Math.round(18 + mins * 1.1));

  if (mode === 'blast_radius') {
    return {
      blastRadiusPct,
      remainingLayers: 4,
      minutesToPinpoint: useBinarySearch ? 12 : 34,
      evidenceCaptured: false,
      deployCorrelated,
    };
  }

  if (mode === 'recent_deploy') {
    return {
      blastRadiusPct,
      remainingLayers: deployCorrelated ? 2 : 3,
      minutesToPinpoint: deployCorrelated ? (useBinarySearch ? 7 : 22) : useBinarySearch ? 14 : 36,
      evidenceCaptured: false,
      deployCorrelated,
    };
  }

  if (mode === 'reverse_isolation') {
    return {
      blastRadiusPct,
      remainingLayers: useBinarySearch ? 1 : 3,
      minutesToPinpoint: useBinarySearch ? 4 : 28,
      evidenceCaptured: false,
      deployCorrelated,
    };
  }

  // repro_evidence
  return {
    blastRadiusPct,
    remainingLayers: 1,
    minutesToPinpoint: useBinarySearch ? 5 : 19,
    evidenceCaptured: true,
    deployCorrelated,
  };
}

export function simulateTriage({
  mode,
  sliderValue,
  toggleOn,
}: TriageSimInput): StudioSimOutput {
  const mins = Math.max(0, Math.min(60, Math.round(sliderValue || 15)));
  const m = computeTriageMetrics(mode, mins, toggleOn);

  const isBlast = mode === 'blast_radius';
  const isDeploy = mode === 'recent_deploy';
  const isIsolate = mode === 'reverse_isolation';
  const isEvidence = mode === 'repro_evidence';

  const evidenceSlots = isEvidence
    ? ['ReqID', '502 Log', 'ReproOK']
    : isDeploy
      ? ['v2.14.3', `${mins}m ago`, m.deployCorrelated ? 'Match!' : 'Check']
      : isIsolate
        ? [toggleOn ? 'MidCut' : 'Guess?', 'API 502', 'DB OK']
        : [`${m.blastRadiusPct}%Err`, '/pay', 'Scope'];

  const nodes: DioramaNodeSpec[] = [
    {
      id: 'client',
      x: 112,
      y: 200,
      kind: 'laptop',
      color: isBlast ? 'amber' : isIsolate && toggleOn ? 'emerald' : 'blue',
      label: 'Client / Web',
      sublabel: isBlast ? `กระทบ ${m.blastRadiusPct}% ของ /checkout` : 'ส่งคำขอปกติ (200 JS)',
      badge: isBlast ? `กระทบ ${m.blastRadiusPct}%` : isIsolate && toggleOn ? 'ตัดออกแล้ว' : 'ชั้นที่ 1',
      badgeTone: isBlast ? 'amber' : isIsolate && toggleOn ? 'teal' : 'neutral',
      visible: true,
      dimmed: (isIsolate && toggleOn) || isEvidence,
      highlight: isBlast,
    },
    {
      id: 'edge',
      x: 278,
      y: 145,
      kind: 'shield',
      color: isIsolate && toggleOn ? 'emerald' : 'violet',
      label: 'CDN / LB',
      sublabel: isIsolate && toggleOn ? 'ส่งต่อถึง API ปกติ' : 'ด่านหน้า & Routing',
      badge: isIsolate && toggleOn ? 'ผ่านปกติ' : 'ชั้นที่ 2',
      badgeTone: isIsolate && toggleOn ? 'teal' : 'neutral',
      visible: true,
      dimmed: (isIsolate && toggleOn) || isEvidence,
    },
    {
      id: 'api',
      x: 446,
      y: 205,
      kind: 'server',
      color: 'rose',
      label: 'API Service',
      sublabel: isDeploy ? `เพิ่งปล่อย v2.14.3 (${mins} น.)` : 'ยิงตรงได้ 502 ทันที',
      badge: isDeploy && m.deployCorrelated ? 'v2.14.3!' : '502 Fault',
      badgeTone: 'fault',
      visible: true,
      fault: true,
      highlight: isDeploy || isIsolate || isEvidence,
    },
    {
      id: 'db',
      x: 618,
      y: 145,
      kind: 'database',
      color: isIsolate && toggleOn ? 'emerald' : 'teal',
      label: 'Primary DB',
      sublabel: isIsolate && toggleOn ? 'Query ตรงไว 4 ms ปกติ' : 'ฐานข้อมูลหลัก',
      badge: isIsolate && toggleOn ? 'DB ปกติ' : 'ชั้นที่ 4',
      badgeTone: 'teal',
      visible: true,
      dimmed: (isIsolate && toggleOn) || isEvidence,
    },
    {
      id: 'evidence',
      x: 446,
      y: 342,
      kind: 'doc',
      color: isEvidence ? 'emerald' : isDeploy ? 'amber' : 'blue',
      label: 'Evidence Box',
      sublabel: isEvidence ? 'เก็บ Log + Payload ครบก่อนรีสตาร์ท' : 'บันทึกหลักฐานหน้างาน',
      badge: isEvidence ? 'หลักฐานครบ' : isDeploy ? 'Diff Log' : 'กำลังเก็บ',
      badgeTone: isEvidence ? 'teal' : 'amber',
      visible: true,
      highlight: isEvidence || isDeploy,
      metaSlots: evidenceSlots,
    },
  ];

  const links: DioramaLinkSpec[] = [
    {
      id: 'client-edge',
      from: { x: 154, y: 185 },
      to: { x: 236, y: 158 },
      visible: true,
      color: isBlast ? 'amber' : 'blue',
      arrow: true,
      dimmed: isIsolate && toggleOn,
      label: 'POST /checkout',
      packet: { mode: 'forward', outboundColor: '#38bdf8', speed: 0.9 },
    },
    {
      id: 'edge-api',
      from: { x: 320, y: 162 },
      to: { x: 404, y: 192 },
      visible: true,
      color: 'rose',
      arrow: true,
      fault: true,
      label: isIsolate && toggleOn ? 'ตัดครึ่งเช็กจุดนี้!' : '502 Bad Gateway',
      labelTone: 'fault',
      packet: { mode: 'bounce', outboundColor: '#fb7185', returnColor: '#f59e0b', speed: 1.3 },
    },
    {
      id: 'api-db',
      from: { x: 488, y: 190 },
      to: { x: 576, y: 160 },
      visible: true,
      color: isIsolate && toggleOn ? 'emerald' : 'teal',
      dashed: isIsolate && toggleOn,
      arrow: true,
      label: isIsolate && toggleOn ? 'DB ตอบปกติ' : 'SQL',
      labelTone: 'teal',
      packet: { mode: 'forward', outboundColor: '#2dd4bf', speed: 0.8 },
    },
    {
      id: 'api-evidence',
      from: { x: 446, y: 252 },
      to: { x: 446, y: 298 },
      visible: true,
      color: isEvidence ? 'emerald' : 'amber',
      dashed: !isEvidence,
      arrow: true,
      label: isEvidence ? 'Snapshot ก่อนแก้' : 'ดึง Log/Diff',
      labelTone: isEvidence ? 'teal' : 'amber',
      packet: { mode: 'forward', outboundColor: '#34d399', speed: 1.0 },
    },
  ];

  const captionTh = isBlast
    ? `ขั้นที่ 1 ประเมิน Blast Radius: ระบุให้ชัดว่าพังเฉพาะ /checkout (${m.blastRadiusPct}%) หรือพังทั้งระบบ เพื่อจัดลำดับความด่วนก่อนลงมือ`
    : isDeploy
      ? m.deployCorrelated
        ? `ขั้นที่ 2 เช็กความเปลี่ยนแปลงล่าสุด: กราฟ Error พุ่งหลังปล่อย v2.14.3 แค่ ${mins} นาที นี่คือผู้ต้องสงสัยอันดับหนึ่ง!`
        : `ผ่านการ Deploy มานาน ${mins} นาทีแล้ว นอกจากโค้ด ต้องเช็ก Config, Feature Flag, Certificate หรือข้อมูลภายนอกที่เพิ่งเปลี่ยนด้วย`
      : isIsolate
        ? toggleOn
          ? `ขั้นที่ 3 ตัดชั้นแบบ Binary Search: ลองยิงตรงเข้า API ได้ 502 แต่เช็ก DB ตรงยังตอบไว 4 ms ตัด Client, CDN และ DB ทิ้งได้ทันทีใน ${m.minutesToPinpoint} นาที!`
          : `ถ้าไล่เดาแบบสุ่มทีละไฟล์โดยไม่ตัดชั้นตรงกลาง จะเสียเวลาถึง ${m.minutesToPinpoint} นาที ทั้งที่ยังเหลือผู้ต้องสงสัยอีก ${m.remainingLayers} ชั้น`
        : `ขั้นที่ 4 เก็บหลักฐานและทำซ้ำ (Repro): เก็บ Request ID, Log และ Payload ตัวอย่างไว้ให้ครบก่อนรีสตาร์ท เพื่อให้ตามแก้ต้นเหตุได้จริง`;

  const codeSnippet = isBlast
    ? {
        language: 'bash' as const,
        caption: 'เช็กขอบเขตผลกระทบ (Blast Radius) จาก Error Rate แยกตาม Endpoint',
        code: `# แยกดูว่าพังทุกหน้า หรือเฉพาะ Endpoint / Region ใด
curl -s "https://metrics.internal/errors?window=15m&group_by=route,status"
# -> /checkout 502 (42%), /catalog 200 (0.0%), /login 200 (0.0%)`,
      }
    : isDeploy
      ? {
          language: 'bash' as const,
          caption: 'เทียบเวลาเกิดเหตุกับ Deploy / Config Change ล่าสุด',
          code: `# ดู Release และ Git commit ที่เพิ่งปล่อยในช่วง 30 นาทีล่าสุด
git log --oneline -n 5 v2.14.2..v2.14.3
# 08:12 deploy v2.14.3 (payment timeout config changed)
# 08:14 error spike begins on /checkout`,
        }
      : isIsolate
        ? {
            language: 'bash' as const,
            caption: 'Binary Search ตัดชั้นระบบ: ยิงตรงที่ชั้นกลาง (API) ข้าม CDN',
            code: `# 1) ยิงตรงเข้า API Pod ข้าม Browser/CDN -> เจอ 502 แสดงว่าไม่ใช่ฝั่งหน้าบ้าน
curl -i http://api-pod-01:8080/internal/checkout-health
# 2) เช็ก DB ตรง -> ตอบใน 4 ms แสดงว่าปัญหาอยู่ในชั้น API Service`,
          }
        : {
            language: 'json' as const,
            caption: 'บันทึกหลักฐานขั้นต่ำ (Minimum Repro Evidence) ก่อนรีสตาร์ทหรือ Rollback',
            code: `{
  "request_id": "req_9f82c1a",
  "release": "v2.14.3",
  "route": "POST /checkout",
  "status": 502,
  "error": "upstream parser threw TypeError on null discount",
  "captured_before_restart": true
}`,
          };

  return {
    scene: {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพจำลองการไล่บั๊ก Production แบบมีระบบและตัดชั้นแบบ Binary Search',
      nodes,
      links,
    },
    hud: [
      { label: 'Blast Radius', value: `${m.blastRadiusPct}% /pay`, tone: m.blastRadiusPct > 40 ? 'fault' : 'warn' },
      { label: 'ชั้นที่เหลือ', value: `${m.remainingLayers}/4 ชั้น`, tone: m.remainingLayers === 1 ? 'hit' : 'warn' },
      { label: 'เวลาชี้จุด', value: `${m.minutesToPinpoint} นาที`, tone: m.minutesToPinpoint <= 7 ? 'hit' : 'fault' },
      { label: 'หลักฐาน', value: m.evidenceCaptured ? 'เก็บครบ' : 'ยังไม่เก็บ', tone: m.evidenceCaptured ? 'hit' : 'flow' },
    ],
    captionTh,
    codeSnippet,
  };
}
