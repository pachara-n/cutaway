import { describe, expect, it } from 'vitest';
import { anchorRect, resolveFrame, wireGeometry } from '@/stage/geometry';
import { singleFrame } from '@/stage/single';
import { defineStory } from '@/stage/types';

const story = defineStory({
  cast: {
    a: { kind: 'server', at: [140, 300], label: 'A' },
    code: { kind: 'code', at: [500, 300], title: 'x.js', lines: ['one()', 'two()', 'three()'] },
  },
  steps: {
    first: { show: ['a', 'code'], set: { code: { hot: [0] } }, wires: { w: { from: 'a', to: 'code.0', label: 'call' } } },
    second: { like: 'first', set: { code: { hot: [2] } }, wires: { w: { to: 'code.2' } } },
    third: { like: 'second', wires: { w: false } },
  },
});

describe('resolveFrame', () => {
  it('inherits a step and merges changes to its objects and wires', () => {
    const f = resolveFrame(story, 'second');
    expect(f.show).toEqual(['a', 'code']);
    expect(f.actors.code).toMatchObject({ hot: [2], title: 'x.js' });
    expect(f.wires.w).toMatchObject({ from: 'a', to: 'code.2', label: 'call' });
  });
  it('drops a wire set to false and leaves other steps alone', () => {
    expect(resolveFrame(story, 'third').wires).toEqual({});
    expect(resolveFrame(story, 'first').wires.w!.to).toBe('code.0');
  });
  it('names the step when it is missing', () => {
    expect(() => resolveFrame(story, 'nope')).toThrow(/nope/);
  });
});

describe('wireGeometry', () => {
  it('ends level with the code line it points to', () => {
    for (const step of ['first', 'second']) {
      const f = resolveFrame(story, step);
      const g = wireGeometry(f.actors, f.wires.w!)!;
      const r = anchorRect(f.actors, f.wires.w!.to)!;
      expect(g.end.y).toBeGreaterThanOrEqual(r.y1);
      expect(g.end.y).toBeLessThanOrEqual(r.y2);
    }
  });
});

it('singleFrame keeps one picture unchanged', () => {
  const one = singleFrame(story, 'second');
  const key = Object.keys(one.steps)[0]!;
  expect(resolveFrame(one, key).actors.code).toMatchObject({ hot: [2] });
});
