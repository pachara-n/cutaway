import type { StudioSimOutput } from '@/components/diorama/InteractiveDioramaStudio';
import type { DioramaLinkSpec, DioramaNodeSpec } from '@/components/diorama/types';

export type IncidentMode = 'live_outage' | 'kill_switch' | 'rollback' | 'rca_postmortem';

export interface IncidentSimInput {
  mode: IncidentMode;
  sliderValue: number; // minutes until mitigation (2..45)
  toggleOn: boolean; // capture snapshot before restart/rollback
  stepIdx: number;
}

export interface IncidentMetrics {
  errorRatePct: number;
  impactedUsers: number;
  mttrMinutes: number;
  evidenceIntact: boolean;
  sloRecovered: boolean;
}

export function computeIncidentMetrics(
  mode: IncidentMode,
  minutesToMitigate: number,
  captureEvidenceFirst: boolean
): IncidentMetrics {
  const mins = Math.max(2, Math.min(45, Math.round(minutesToMitigate)));
  const usersPerMin = 420;

  if (mode === 'live_outage') {
    return {
      errorRatePct: 38.4,
      impactedUsers: Math.round(mins * usersPerMin),
      mttrMinutes: mins,
      evidenceIntact: captureEvidenceFirst,
      sloRecovered: false,
    };
  }

  if (mode === 'kill_switch') {
    const effectiveMins = Math.min(mins, 4);
    return {
      errorRatePct: 0.4,
      impactedUsers: Math.round(effectiveMins * usersPerMin * 0.45),
      mttrMinutes: effectiveMins,
      evidenceIntact: captureEvidenceFirst,
      sloRecovered: true,
    };
  }

  if (mode === 'rollback') {
    const effectiveMins = Math.min(mins, 8);
    return {
      errorRatePct: 0.2,
      impactedUsers: Math.round(effectiveMins * usersPerMin * 0.6),
      mttrMinutes: effectiveMins,
      evidenceIntact: captureEvidenceFirst,
      sloRecovered: true,
    };
  }

  // rca_postmortem
  const effectiveMins = Math.min(mins, 9);
  return {
    errorRatePct: 0.1,
    impactedUsers: Math.round(effectiveMins * usersPerMin * 0.55),
    mttrMinutes: effectiveMins,
    evidenceIntact: captureEvidenceFirst,
    sloRecovered: true,
  };
}

export function simulateIncident({
  mode,
  sliderValue,
  toggleOn,
}: IncidentSimInput): StudioSimOutput {
  const mins = Math.max(2, Math.min(45, Math.round(sliderValue || 6)));
  const m = computeIncidentMetrics(mode, mins, toggleOn);

  const isOutage = mode === 'live_outage';
  const isKillSwitch = mode === 'kill_switch';
  const isRollback = mode === 'rollback';
  const isRca = mode === 'rca_postmortem';

  const snapshotSlots = toggleOn
    ? ['Logs OK', 'HeapDmp', 'Timeln']
    : ['Wiped!', 'NoDump', 'Blind'];

  const nodes: DioramaNodeSpec[] = [
    {
      id: 'users',
      x: 112,
      y: 210,
      kind: 'laptop',
      color: isOutage ? 'rose' : 'emerald',
      label: 'ผู้ใช้งานจริง',
      sublabel: isOutage ? `กระทบสะสม ${m.impactedUsers.toLocaleString()} คน` : 'ระบบกลับมาใช้งานได้ปกติ',
      badge: isOutage ? `Err ${m.errorRatePct}%` : `Err ${m.errorRatePct}%`,
      badgeTone: isOutage ? 'fault' : 'teal',
      visible: true,
      fault: isOutage,
      highlight: isOutage,
    },
    {
      id: 'flag',
      x: 278,
      y: 148,
      kind: 'key',
      color: isKillSwitch ? 'emerald' : isOutage ? 'amber' : 'teal',
      label: 'Kill Switch / Flag',
      sublabel: isKillSwitch ? 'ปิดฟีเจอร์ใหม่ใน 2 วินาที!' : 'สวิตช์ตัดฟีเจอร์ / ทราฟฟิก',
      badge: isKillSwitch ? 'OFF -> Safe' : 'Flag ON',
      badgeTone: isKillSwitch ? 'teal' : isOutage ? 'amber' : 'neutral',
      visible: true,
      highlight: isKillSwitch,
    },
    {
      id: 'prod',
      x: 452,
      y: 210,
      kind: 'server',
      color: isOutage ? 'rose' : 'teal',
      label: isRollback || isRca ? 'Prod (v3.7.9)' : 'Prod (v3.8.0)',
      sublabel: isOutage
        ? 'v3.8.0 กำลังปล่อย 500 ต่อเนื่อง'
        : isKillSwitch
          ? 'ข้ามโค้ดใหม่กลับเส้นทางปลอดภัย'
          : 'ถอยกลับเวอร์ชันเสถียร v3.7.9',
      badge: isRollback || isRca ? 'v3.7.9 OK' : isOutage ? 'v3.8.0 พัง' : 'Contained',
      badgeTone: isOutage ? 'fault' : 'teal',
      visible: true,
      fault: isOutage,
      highlight: isRollback || isOutage,
    },
    {
      id: 'db',
      x: 622,
      y: 148,
      kind: 'database',
      color: isRollback ? 'amber' : 'emerald',
      label: 'Production DB',
      sublabel: isRollback ? 'เช็ก Schema ถอยหลังได้ก่อน Rollback' : 'ข้อมูลปลอดภัยและสอดคล้อง',
      badge: isRollback ? 'Compat OK' : 'Healthy',
      badgeTone: isRollback ? 'amber' : 'teal',
      visible: true,
      highlight: isRollback,
    },
    {
      id: 'snapshot',
      x: 452,
      y: 342,
      kind: 'disk',
      color: toggleOn ? (isRca ? 'emerald' : 'blue') : 'rose',
      label: 'Snapshot & RCA',
      sublabel: toggleOn ? 'เก็บหลักฐานครบก่อนรีสตาร์ท/ถอยเวอร์ชัน' : 'ลืมเก็บหลักฐานก่อนกู้ — หาสาเหตุไม่ได้',
      badge: toggleOn ? 'หลักฐานครบ' : 'หลักฐานหาย',
      badgeTone: toggleOn ? 'teal' : 'fault',
      visible: true,
      fault: !toggleOn && (isRollback || isRca),
      highlight: isRca || !toggleOn,
      metaSlots: snapshotSlots,
    },
  ];

  const links: DioramaLinkSpec[] = [
    {
      id: 'users-flag',
      from: { x: 154, y: 192 },
      to: { x: 236, y: 162 },
      visible: true,
      color: isOutage ? 'rose' : 'emerald',
      arrow: true,
      fault: isOutage,
      label: isKillSwitch ? 'ตัดเข้าเส้นเดิม' : 'Traffic',
      labelTone: isOutage ? 'fault' : 'teal',
      packet: { mode: 'forward', outboundColor: isOutage ? '#fb7185' : '#2dd4bf', speed: 1.0 },
    },
    {
      id: 'flag-prod',
      from: { x: 320, y: 162 },
      to: { x: 410, y: 194 },
      visible: true,
      color: isOutage ? 'rose' : 'teal',
      arrow: true,
      fault: isOutage,
      label: isRollback ? 'Rollback v3.7.9' : isKillSwitch ? 'Flag OFF' : '500 Error',
      labelTone: isOutage ? 'fault' : 'teal',
      packet: { mode: 'bounce', outboundColor: isOutage ? '#fb7185' : '#2dd4bf', returnColor: '#38bdf8', speed: 1.0 },
    },
    {
      id: 'prod-db',
      from: { x: 494, y: 192 },
      to: { x: 580, y: 162 },
      visible: true,
      color: isRollback ? 'amber' : 'emerald',
      arrow: true,
      label: isRollback ? 'Expand/Contract' : 'DB OK',
      labelTone: isRollback ? 'amber' : 'teal',
      packet: { mode: 'forward', outboundColor: '#34d399', speed: 0.9 },
    },
    {
      id: 'prod-snapshot',
      from: { x: 452, y: 256 },
      to: { x: 452, y: 298 },
      visible: true,
      color: toggleOn ? 'teal' : 'rose',
      dashed: !toggleOn,
      arrow: true,
      fault: !toggleOn,
      label: toggleOn ? 'Dump ก่อนกู้' : 'ข้ามการเก็บ!',
      labelTone: toggleOn ? 'teal' : 'fault',
      packet: { mode: 'forward', outboundColor: toggleOn ? '#2dd4bf' : '#fb7185', speed: 0.9 },
    },
  ];

  const captionTh = isOutage
    ? `ไฟกำลังไหม้: Error พุ่ง ${m.errorRatePct}% ถ้ามัวแต่ดีบักหาบรรทัดผิดโดยไม่ดับไฟก่อน ทุกนาทีจะกระทบผู้ใช้เพิ่ม (${m.impactedUsers.toLocaleString()} คนใน ${mins} นาที)`
    : isKillSwitch
      ? `ลำดับดับไฟที่ไวที่สุด (Kill Switch): ปิด Feature Flag ของฟีเจอร์ใหม่ในไม่กี่วินาที Error ลดจาก 38.4% เหลือ ${m.errorRatePct}% ทันทีโดยไม่ต้องรอ Build`
      : isRollback
        ? toggleOn
          ? 'Rollback เวอร์ชัน v3.8.0 -> v3.7.9 หลังเช็กแล้วว่า DB Schema รองรับเวอร์ชันเก่าได้ และเก็บหลักฐานไว้ครบ ระบบฟื้นสู่ SLO ปกติอย่างปลอดภัย'
          : 'Rollback กู้ระบบได้จริง แต่เพราะลืมเก็บ Snapshot/Logs ก่อนรีสตาร์ท ทำให้หลังจบเหตุทีมหาหลักฐานตอนพังไม่เจอ!'
        : toggleOn
          ? 'หลังดับไฟและยืนยันกราฟนิ่งแล้ว ค่อยทำ Blameless Postmortem แกะหลักฐานจาก Snapshot เพื่อแก้ต้นเหตุถาวรและเพิ่ม Guardrail กันซ้ำ'
          : 'ช่วง RCA จะเดินต่อลำบากถ้าไม่ได้เก็บ Logs, Heap Dump และ Timeline ไว้ก่อนตอนกู้ระบบ ลองเปิดสวิตช์เก็บหลักฐานก่อน!';

  const codeSnippet = isOutage
    ? {
        language: 'bash' as const,
        caption: 'กฎเหล็ก Mitigate First, RCA Later: ประกาศ Incident และแยกบทบาท',
        code: `# 1. ประกาศ Incident ช่องกลาง + ตั้ง Incident Commander (IC)
# 2. อัปเดต Status Page ภายใน 10 นาที (อย่าปล่อยลูกค้าเงียบ)
# 3. โฟกัสหยุดเลือดไหลก่อน (Kill Switch / Rollback) ห้ามรีบเขียน Hotfix สด!`,
      }
    : isKillSwitch
      ? {
          language: 'json' as const,
          caption: 'ปิด Kill Switch / Feature Flag เพื่อหยุดผลกระทบในไม่กี่วินาที',
          code: `{
  "flag": "new_discount_engine_v2",
  "enabled": false,
  "reason": "INC-402: 38% 500 error spike after v3.8.0",
  "recovery_time_sec": 3
}`,
        }
      : isRollback
        ? {
            language: 'bash' as const,
            caption: 'เก็บหลักฐานสั้นๆ แล้วสั่ง Rollback (หลังเช็ก DB Backward-Compatibility)',
            code: `# 1) เก็บ Log/Metrics snapshot สั้นๆ ก่อนถอยเวอร์ชัน
kubectl logs deploy/checkout --since=15m > inc-402-logs.txt
# 2) ยืนยันว่า DB migration เป็นแบบ Expand (ไม่ลบคอลัมน์เก่า) แล้ว Rollback
kubectl rollout undo deployment/checkout`,
          }
        : {
            language: 'bash' as const,
            caption: 'โครงสร้าง Blameless Postmortem (เน้นแก้ระบบ ไม่หาคนผิด)',
            code: `# 1. Timeline & Impact: กระทบกี่นาที กี่ % ของคำขอ
# 2. Root Cause: สาเหตุเชิงเทคนิคจากหลักฐานจริง
# 3. Action Items (มีเจ้าของ + กำหนดเสร็จ):
#    - เพิ่ม Canary Rollout + Auto-Rollback เมื่อ Error > 2%
#    - เพิ่ม Regression Test และ Alert p99`,
          };

  return {
    scene: {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'แผนภาพจำลองการรับมือ Incident ดับไฟก่อนหาสาเหตุด้วย Kill Switch, Rollback และ RCA',
      nodes,
      links,
    },
    hud: [
      { label: 'Error Rate', value: `${m.errorRatePct}%`, tone: isOutage ? 'fault' : 'hit' },
      { label: 'ผู้ใช้กระทบ', value: `${m.impactedUsers.toLocaleString()} คน`, tone: m.impactedUsers > 4000 ? 'fault' : 'warn' },
      { label: 'MTTR', value: `${m.mttrMinutes} นาที`, tone: m.mttrMinutes <= 10 ? 'hit' : 'fault' },
      { label: 'หลักฐาน RCA', value: toggleOn ? 'เก็บครบ' : 'สูญหาย', tone: toggleOn ? 'hit' : 'fault' },
    ],
    captionTh,
    codeSnippet,
  };
}
