import { describe, expect, it } from 'vitest';
import { simulateRequestJourney } from './logic';

describe('p04 7-station request lifecycle model', () => {
  it('completes all 7 stations cleanly when healthy', () => {
    const res = simulateRequestJourney('healthy');
    expect(res.stations).toHaveLength(7);
    expect(res.failedAtIndex).toBeNull();
    expect(res.browserErrorCode).toBe('200 OK');
  });

  it('halts at station 0 (DNS) on dns_fail before TCP/TLS', () => {
    const res = simulateRequestJourney('dns_fail');
    expect(res.failedAtIndex).toBe(0);
    expect(res.browserErrorCode).toBe('ERR_NAME_NOT_RESOLVED');
    expect(res.stations[1]?.status).toBe('skipped');
  });

  it('surfaces 502 Bad Gateway at Edge/Proxy and 504 Timeout at DB', () => {
    expect(simulateRequestJourney('bad_gateway_502').browserErrorCode).toBe('502 Bad Gateway');
    expect(simulateRequestJourney('db_timeout_504').browserErrorCode).toBe('504 Gateway Timeout');
  });
});
