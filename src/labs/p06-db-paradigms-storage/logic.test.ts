import { describe, expect, it } from 'vitest';
import { evaluateDbParadigm } from './logic';

describe('p06-db-paradigms-storage logic', () => {
  it('matches each DB paradigm to its optimal access pattern', () => {
    expect(evaluateDbParadigm('relational', 'oltp_bank').fitScore).toBe('optimal');
    expect(evaluateDbParadigm('document', 'catalog_nested').fitScore).toBe('optimal');
    expect(evaluateDbParadigm('key_value', 'session_cache').fitScore).toBe('optimal');
    expect(evaluateDbParadigm('columnar', 'analytics_sum').fitScore).toBe('optimal');
  });

  it('flags mismatch when using columnar DB for single-row OLTP banking', () => {
    expect(evaluateDbParadigm('columnar', 'oltp_bank').fitScore).toBe('mismatch');
  });
});
