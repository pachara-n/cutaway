import { describe, expect, it } from 'vitest';
import { simulateTlsStage } from './logic';

describe('p04-tls-https-handshake logic', () => {
  it('TLS 1.3 ECDHE achieves 1-RTT encryption with Forward Secrecy', () => {
    const res = simulateTlsStage('ecdhe_pfs');
    expect(res.handshakeRtts).toBe(1);
    expect(res.encrypted).toBe(true);
    expect(res.forwardSecrecy).toBe(true);
    expect(res.trusted).toBe(true);
  });

  it('blocks untrusted MITM fake certificate', () => {
    const res = simulateTlsStage('mitm_fake_cert');
    expect(res.trusted).toBe(false);
    expect(res.encrypted).toBe(false);
  });
});
