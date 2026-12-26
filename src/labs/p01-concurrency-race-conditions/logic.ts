export interface ScheduleInput {
  initialBalance: number;
  withdrawAmount: number;
  reqBOffsetSlots: number; // 0..3 tick delay of Req B relative to Req A
  atomicGuard: boolean;
}

export interface TimelineSlot {
  tick: number;
  actor: 'A' | 'B';
  op: 'READ' | 'CHECK' | 'WRITE' | 'WAIT_LOCK' | 'REJECT';
  seenBalance: number;
  dbBalanceAfter: number;
}

export function simulateDoubleSpend(input: ScheduleInput): {
  finalBalance: number;
  totalPaidOut: number;
  reqAApproved: boolean;
  reqBApproved: boolean;
  doubleSpendOccurred: boolean;
  timeline: TimelineSlot[];
} {
  let dbBalance = input.initialBalance;
  const offset = Math.max(0, Math.min(3, Math.round(input.reqBOffsetSlots)));
  const timeline: TimelineSlot[] = [];

  if (input.atomicGuard) {
    // Atomic CAS / Row Lock serializes Req B after Req A commits
    const reqAApproved = dbBalance >= input.withdrawAmount;
    timeline.push({ tick: 0, actor: 'A', op: 'READ', seenBalance: dbBalance, dbBalanceAfter: dbBalance });
    timeline.push({ tick: 1, actor: 'A', op: 'CHECK', seenBalance: dbBalance, dbBalanceAfter: dbBalance });
    if (reqAApproved) dbBalance -= input.withdrawAmount;
    timeline.push({ tick: 2, actor: 'A', op: reqAApproved ? 'WRITE' : 'REJECT', seenBalance: input.initialBalance, dbBalanceAfter: dbBalance });

    for (let t = offset; t < 3; t++) {
      timeline.push({ tick: t, actor: 'B', op: 'WAIT_LOCK', seenBalance: dbBalance, dbBalanceAfter: dbBalance });
    }
    const bStart = Math.max(3, offset);
    const bSeen = dbBalance;
    const reqBApproved = bSeen >= input.withdrawAmount;
    timeline.push({ tick: bStart, actor: 'B', op: 'READ', seenBalance: bSeen, dbBalanceAfter: dbBalance });
    timeline.push({ tick: bStart + 1, actor: 'B', op: 'CHECK', seenBalance: bSeen, dbBalanceAfter: dbBalance });
    if (reqBApproved) dbBalance -= input.withdrawAmount;
    timeline.push({ tick: bStart + 2, actor: 'B', op: reqBApproved ? 'WRITE' : 'REJECT', seenBalance: bSeen, dbBalanceAfter: dbBalance });

    const totalPaidOut = (reqAApproved ? input.withdrawAmount : 0) + (reqBApproved ? input.withdrawAmount : 0);
    return {
      finalBalance: dbBalance,
      totalPaidOut,
      reqAApproved,
      reqBApproved,
      doubleSpendOccurred: totalPaidOut > input.initialBalance,
      timeline,
    };
  }

  // Non-atomic Read -> Check -> Write interleaving
  const ops: Array<{ tick: number; actor: 'A' | 'B'; step: 0 | 1 | 2 }> = [
    { tick: 0, actor: 'A', step: 0 },
    { tick: 1, actor: 'A', step: 1 },
    { tick: 2, actor: 'A', step: 2 },
    { tick: offset, actor: 'B', step: 0 },
    { tick: offset + 1, actor: 'B', step: 1 },
    { tick: offset + 2, actor: 'B', step: 2 },
  ];
  ops.sort((x, y) => x.tick - y.tick || (x.actor === 'A' ? -1 : 1));

  const seen: Record<'A' | 'B', number> = { A: dbBalance, B: dbBalance };
  const approved: Record<'A' | 'B', boolean> = { A: false, B: false };

  for (const item of ops) {
    if (item.step === 0) {
      seen[item.actor] = dbBalance;
      timeline.push({ tick: item.tick, actor: item.actor, op: 'READ', seenBalance: seen[item.actor], dbBalanceAfter: dbBalance });
    } else if (item.step === 1) {
      approved[item.actor] = seen[item.actor] >= input.withdrawAmount;
      timeline.push({ tick: item.tick, actor: item.actor, op: 'CHECK', seenBalance: seen[item.actor], dbBalanceAfter: dbBalance });
    } else {
      if (approved[item.actor]) {
        dbBalance = seen[item.actor] - input.withdrawAmount;
        timeline.push({ tick: item.tick, actor: item.actor, op: 'WRITE', seenBalance: seen[item.actor], dbBalanceAfter: dbBalance });
      } else {
        timeline.push({ tick: item.tick, actor: item.actor, op: 'REJECT', seenBalance: seen[item.actor], dbBalanceAfter: dbBalance });
      }
    }
  }

  const totalPaidOut = (approved.A ? input.withdrawAmount : 0) + (approved.B ? input.withdrawAmount : 0);
  return {
    finalBalance: dbBalance,
    totalPaidOut,
    reqAApproved: approved.A,
    reqBApproved: approved.B,
    doubleSpendOccurred: totalPaidOut > input.initialBalance,
    timeline,
  };
}
