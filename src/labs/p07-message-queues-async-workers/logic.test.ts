import { describe, expect, it } from 'vitest';
import { simulateQueuePipeline } from './logic';

describe('p07-message-queues-async-workers logic', () => {
  it('drops excess requests in sync overload but buffers them with 0 drops when using a message queue', () => {
    const syncRes = simulateQueuePipeline({
      mode: 'sync_overload',
      sliderValue: 1000,
      toggleOn: true,
      stepIdx: 0,
    });
    const queueRes = simulateQueuePipeline({
      mode: 'queue_buffer',
      sliderValue: 1000,
      toggleOn: true,
      stepIdx: 1,
    });

    expect(syncRes.hud[2]?.value).toBe('750/s');
    expect(syncRes.hud[2]?.tone).toBe('fault');
    expect(queueRes.hud[1]?.value).toBe('0 งาน');
    expect(queueRes.hud[2]?.value).toBe('750 งาน');
  });

  it('prevents duplicate charges with idempotent consumer and isolates poison pills with DLQ', () => {
    const dupBug = simulateQueuePipeline({
      mode: 'at_least_once_dup',
      sliderValue: 500,
      toggleOn: false,
      stepIdx: 2,
    });
    const idempOk = simulateQueuePipeline({
      mode: 'at_least_once_dup',
      sliderValue: 500,
      toggleOn: true,
      stepIdx: 2,
    });
    const dlqOk = simulateQueuePipeline({
      mode: 'dlq_poison_pill',
      sliderValue: 500,
      toggleOn: true,
      stepIdx: 3,
    });

    expect(dupBug.hud[2]?.tone).toBe('fault');
    expect(idempOk.hud[2]?.tone).toBe('hit');
    expect(dlqOk.hud[0]?.value).toBe('แยกเข้า DLQ');
    expect(dlqOk.hud[1]?.tone).toBe('hit');
  });
});
