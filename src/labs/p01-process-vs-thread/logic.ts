export type ExecutionMode = 'multi_process' | 'multi_thread' | 'thrashing';

export interface OsSwitchMetrics {
  mode: ExecutionMode;
  threadCount: number;
  cpuCores: number;
  memoryMb: number;
  contextSwitchOverheadPct: number;
  effectiveThroughput: number;
  isolatedCrash: boolean;
  statusTh: string;
}

export function simulateOsScheduling(mode: ExecutionMode, threadCount: number, cpuCores = 4): OsSwitchMetrics {
  const clampedThreads = Math.max(1, Math.min(64, threadCount));
  if (mode === 'multi_process') {
    const mem = clampedThreads * 48;
    const overhead = Math.min(45, Math.max(2, (clampedThreads - cpuCores) * 3));
    const throughput = Math.max(10, Math.round(Math.min(clampedThreads, cpuCores) * 100 * (1 - overhead / 100)));
    return {
      mode,
      threadCount: clampedThreads,
      cpuCores,
      memoryMb: mem,
      contextSwitchOverheadPct: overhead,
      effectiveThroughput: throughput,
      isolatedCrash: true,
      statusTh: 'แยกบ้านคนละหลัง (Process): กิน RAM เยอะกว่า แต่ถ้าตัวหนึ่งแครช ตัวอื่นยังทำงานต่อได้',
    };
  }
  if (mode === 'multi_thread') {
    const mem = 48 + clampedThreads * 4;
    const excess = Math.max(0, clampedThreads - cpuCores * 2);
    const overhead = Math.min(60, 2 + excess * 2.2);
    const throughput = Math.max(15, Math.round(Math.min(clampedThreads, cpuCores) * 105 * (1 - overhead / 100)));
    return {
      mode,
      threadCount: clampedThreads,
      cpuCores,
      memoryMb: mem,
      contextSwitchOverheadPct: Math.round(overhead),
      effectiveThroughput: throughput,
      isolatedCrash: false,
      statusTh: 'แชร์ Heap ในบ้านเดียวกัน (Threads): กิน RAM น้อย สลับงานไว แต่ต้องระวัง Race Condition และพังแล้วพังทั้ง Process',
    };
  }
  // Thrashing: extreme thread count causing OS scheduler overload
  const mem = 48 + clampedThreads * 4;
  const overhead = Math.min(82, 42 + clampedThreads * 0.7);
  const throughput = Math.max(12, Math.round(cpuCores * 100 * (1 - overhead / 100)));
  return {
    mode,
    threadCount: clampedThreads,
    cpuCores,
    memoryMb: mem,
    contextSwitchOverheadPct: Math.round(overhead),
    effectiveThroughput: throughput,
    isolatedCrash: false,
    statusTh: 'Thrashing! เปิด Thread ล้นเกินจำนวนแกน CPU จน OS หมดเวลาไปกับการสลับงาน (Context Switch) มากกว่าทำงานจริง',
  };
}
