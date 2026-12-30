import { describe, expect, it } from 'vitest';
import story from '@/stories/p04-request-lifecycle-e2e';
import { fullRect, overlap, resolveFrame } from '@/stage/geometry';
import { stackFrame } from '@/stage/narrow';

describe('stacked picture for phones', () => {
  const phone = { w: 720, h: 1300, pad: 26, top: 100, bottom: 55, max: 2.2 };

  it('stacks at least one step, with no object on top of another', () => {
    let stacked = 0;
    for (const step of Object.keys(story.steps)) {
      const found = stackFrame(resolveFrame(story, step), phone, 0.9);
      if (!found) continue;
      stacked++;
      const boxes = found.frame.show.map((id) => fullRect(found.frame.actors[id]!));
      boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => expect(overlap(a, b), step).toBe(0)));
    }
    expect(stacked).toBeGreaterThan(0);
  });

  it('keeps the original when nothing gets larger', () => {
    expect(stackFrame(resolveFrame(story, Object.keys(story.steps)[0]!), phone, 5)).toBeNull();
  });
});
