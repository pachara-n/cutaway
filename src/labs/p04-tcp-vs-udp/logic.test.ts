import { describe, expect, it } from 'vitest';
import { simulateTransport } from './logic';

describe('p04-tcp-vs-udp logic', () => {
  it('TCP packet loss causes Head-of-Line blocking and latency spike vs UDP', () => {
    const loss = simulateTransport('tcp_packet_loss', 40);
    const udp = simulateTransport('udp_realtime', 40);
    expect(loss.holBlocked).toBe(true);
    expect(udp.holBlocked).toBe(false);
    expect(udp.effectiveLatencyMs).toBeLessThan(loss.effectiveLatencyMs);
  });

  it('QUIC combines reliable delivery without head-of-line blocking', () => {
    const quic = simulateTransport('udp_quic', 40);
    expect(quic.deliveryGuaranteed).toBe(true);
    expect(quic.holBlocked).toBe(false);
  });
});
