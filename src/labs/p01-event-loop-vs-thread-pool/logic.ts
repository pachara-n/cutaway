export type ConcurrencyArch = 'event_loop' | 'thread_pool' | 'event_loop_worker';
export type WorkloadType = 'io_heavy' | 'cpu_spike';

export interface ServerArchMetrics {
  arch: ConcurrencyArch;
  workload: WorkloadType;
  concurrentRequests: number;
  p99LatencyMs: number;
  ramUsageMb: number;
  blocked: boolean;
  verdictTh: string;
}

export function simulateServerArch(
  arch: ConcurrencyArch,
  workload: WorkloadType,
  concurrentRequests: number
): ServerArchMetrics {
  const reqs = Math.max(10, Math.min(2000, concurrentRequests));

  if (arch === 'event_loop') {
    if (workload === 'io_heavy') {
      return {
        arch,
        workload,
        concurrentRequests: reqs,
        p99LatencyMs: Math.round(45 + reqs * 0.04),
        ramUsageMb: Math.round(45 + reqs * 0.06),
        blocked: false,
        verdictTh: 'Event Loop เด่นมากกับงาน I/O: พนักงานคนเดียวรับออเดอร์แล้วฝากครัว (OS/DB) ทำต่อ รับได้หลายพันคนโดยใช้ RAM นิดเดียว',
      };
    }
    return {
      arch,
      workload,
      concurrentRequests: reqs,
      p99LatencyMs: Math.round(1800 + reqs * 1.4),
      ramUsageMb: Math.round(90 + reqs * 0.08),
      blocked: true,
      verdictTh: 'Event Loop ค้างทั้งร้าน! งาน CPU หนักแค่ชิ้นเดียว (เช่น JSON.parse 40MB) ยึดคิวหลักจนทุกคนรอค้าง',
    };
  }

  if (arch === 'thread_pool') {
    const poolSize = 100;
    const queued = Math.max(0, reqs - poolSize);
    if (workload === 'io_heavy') {
      return {
        arch,
        workload,
        concurrentRequests: reqs,
        p99LatencyMs: Math.round(60 + queued * 1.1),
        ramUsageMb: Math.round(60 + Math.min(reqs, poolSize) * 4),
        blocked: queued > 400,
        verdictTh: 'Thread Pool 1 คนต่อ 1 งาน: เข้าใจง่าย แต่ถ้ารอ I/O พร้อมกันเกินขนาด Pool คิวจะเริ่มอั้นและกิน RAM สูง',
      };
    }
    return {
      arch,
      workload,
      concurrentRequests: reqs,
      p99LatencyMs: Math.round(240 + queued * 0.8),
      ramUsageMb: Math.round(60 + Math.min(reqs, poolSize) * 4),
      blocked: false,
      verdictTh: 'Thread Pool กระจายงาน CPU หนักไปหลายแกนได้โดยไม่ทำให้ทุกคำขอค้างพร้อมกัน',
    };
  }

  // event_loop_worker: offload CPU work to Worker Threads
  return {
    arch,
    workload,
    concurrentRequests: reqs,
    p99LatencyMs: workload === 'io_heavy' ? Math.round(48 + reqs * 0.04) : Math.round(140 + reqs * 0.08),
    ramUsageMb: Math.round(85 + reqs * 0.07),
    blocked: false,
    verdictTh: 'Event Loop + Worker Pool: หน้าร้านรับ I/O ลื่นตลอด ส่วนงานคำนวณหนักโยนให้ Worker แยกแกนทำ!',
  };
}
