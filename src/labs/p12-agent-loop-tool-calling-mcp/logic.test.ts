import { describe, expect, it } from 'vitest';
import { simulateAgent } from './logic';

describe('p12-agent-loop-tool-calling-mcp logic', () => {
  it('shows Hybrid Search outperforms Vector-only for exact code identifiers', () => {
    const vectorOnly = simulateAgent({ mode: 'vector_vs_hybrid', sliderValue: 12, toggleOn: false });
    const hybrid = simulateAgent({ mode: 'vector_vs_hybrid', sliderValue: 12, toggleOn: true });

    expect(vectorOnly.hud).toHaveLength(4);
    expect(hybrid.hud).toHaveLength(4);
    expect(vectorOnly.hud[2]!.value).toBe('48%');
    expect(hybrid.hud[2]!.value).toBe('95%');
  });

  it('flags MCP schema bloat at high tool counts and blocks tool poisoning when guard is on', () => {
    const bloat = simulateAgent({ mode: 'mcp_bloat', sliderValue: 64, toggleOn: false });
    const leaked = simulateAgent({ mode: 'tool_poisoning', sliderValue: 12, toggleOn: false });
    const blocked = simulateAgent({ mode: 'tool_poisoning', sliderValue: 12, toggleOn: true });

    expect(bloat.hud[0]!.tone).toBe('fault');
    expect(leaked.hud[3]!.tone).toBe('fault');
    expect(blocked.hud[3]!.tone).toBe('hit');
  });
});
