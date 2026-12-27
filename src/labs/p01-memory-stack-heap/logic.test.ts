import { describe, expect, it } from 'vitest';
import { simulateMemoryModel } from './logic';

describe('p01-memory-stack-heap logic', () => {
  it('mutating property affects outer caller via shared heap reference', () => {
    const res = simulateMemoryModel('mutate_prop');
    expect(res.outerCartTotal).toBe(400);
    expect(res.innerCartTotal).toBe(400);
  });

  it('reassigning reference inside function leaves outer reference intact', () => {
    const res = simulateMemoryModel('reassign_ref');
    expect(res.outerCartTotal).toBe(500);
    expect(res.innerCartTotal).toBe(0);
    expect(res.heapRetainedCount).toBe(2);
  });

  it('flags stack overflow on unbounded recursion', () => {
    const res = simulateMemoryModel('stack_overflow');
    expect(res.overflowed).toBe(true);
  });
});
