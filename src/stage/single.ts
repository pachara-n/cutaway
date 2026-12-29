import { resolveFrame } from './geometry';
import type { Story } from './types';

/** One picture of a story on its own, so pages don't carry the whole lesson */
export function singleFrame(story: Story, step: string): Story {
  const f = resolveFrame(story, step);
  return {
    cast: Object.fromEntries(f.show.map((id) => [id, f.actors[id]!])),
    steps: { [step]: { show: f.show, focus: f.focus, wires: f.wires, hud: f.hud } },
  };
}
