import { describe, expect, it } from 'vitest';
import { simulateCrypto } from './logic';

describe('p10-hashing-encryption-encoding logic', () => {
  it('distinguishes encoding, encryption, fast hash, and salted slow password hash', () => {
    const enc = simulateCrypto('base64_encode');
    const aes = simulateCrypto('aes_encrypt');
    const sha = simulateCrypto('sha256_unsalted');
    const argon = simulateCrypto('argon2_salted');

    expect(enc.reversible).toBe(true);
    expect(enc.needsSecretKey).toBe(false);
    expect(aes.reversible).toBe(true);
    expect(aes.needsSecretKey).toBe(true);
    expect(sha.reversible).toBe(false);
    expect(sha.safeForPassword).toBe(false);
    expect(argon.reversible).toBe(false);
    expect(argon.safeForPassword).toBe(true);
  });
});
