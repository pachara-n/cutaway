import { describe, expect, it } from 'vitest';
import { simulateDataTrap } from './logic';

describe('p01-data-representation-utf8-floats logic', () => {
  it('reproduces IEEE 754 precision trap and integer cents fix', () => {
    expect(simulateDataTrap('float_naive').isBug).toBe(true);
    expect(simulateDataTrap('float_cents').isBug).toBe(false);
  });

  it('captures Thai UTF-8 multi-byte length trap', () => {
    const res = simulateDataTrap('utf8_thai');
    expect(res.byteCount).toBe(9);
    expect(res.isBug).toBe(true);
  });

  it('shows 64-bit JSON ID truncation vs string safety', () => {
    expect(simulateDataTrap('id_64bit_num').outputDisplay).toContain('9007199254740992');
    expect(simulateDataTrap('id_64bit_str').isBug).toBe(false);
  });
});
