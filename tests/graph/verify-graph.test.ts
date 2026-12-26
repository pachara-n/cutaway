import { describe, expect, it } from 'vitest';
import {
  validateLessonGraph,
  type GraphLessonNode,
  type GraphScenario,
} from '../../scripts/verify-graph';

describe('validateLessonGraph', () => {
  it('detects prerequisite cycles', () => {
    const nodes: GraphLessonNode[] = [
      { id: 'a', tier: 'v1', publishStatus: 'planned', titleTh: 'A', shortTitleTh: 'A', prerequisites: ['b'], relatedLessons: [] },
      { id: 'b', tier: 'v1', publishStatus: 'planned', titleTh: 'B', shortTitleTh: 'B', prerequisites: ['a'], relatedLessons: [] },
    ];
    const errors = validateLessonGraph(nodes, new Map(), new Map(), []);
    expect(errors.some((e) => e.includes('Cycle'))).toBe(true);
  });

  it('rejects v1 lesson depending on v2 prerequisite', () => {
    const nodes: GraphLessonNode[] = [
      { id: 'a', tier: 'v1', publishStatus: 'planned', titleTh: 'A', shortTitleTh: 'A', prerequisites: ['b'], relatedLessons: [] },
      { id: 'b', tier: 'v2', publishStatus: 'planned', titleTh: 'B', shortTitleTh: 'B', prerequisites: [], relatedLessons: [] },
    ];
    const errors = validateLessonGraph(nodes, new Map(), new Map(), []);
    expect(errors.some((e) => e.includes('v1 -> v2'))).toBe(true);
  });

  it('enforces titleTh <= 60 and shortTitleTh <= 24', () => {
    const nodes: GraphLessonNode[] = [
      { id: 'a', tier: 'v1', publishStatus: 'planned', titleTh: 'ก'.repeat(61), shortTitleTh: 'ข'.repeat(25), prerequisites: [], relatedLessons: [] },
    ];
    const errors = validateLessonGraph(nodes, new Map(), new Map(), []);
    expect(errors.length).toBeGreaterThanOrEqual(2);
  });

  it('catches scenario cycle, missing resolved ending, and missing lab import on published lessons', () => {
    const nodes: GraphLessonNode[] = [
      { id: 'p06-demo', tier: 'v1', publishStatus: 'published', scenarioId: 'p06-demo', titleTh: 'Demo', shortTitleTh: 'Demo', prerequisites: [], relatedLessons: [] },
    ];
    const scenarios = new Map<string, GraphScenario>([
      ['p06-demo', {
        startNodeId: 'n1',
        nodes: [
          { id: 'n1', options: [{ id: 'o1', nextNodeId: 'n2' }] },
          { id: 'n2', options: [{ id: 'o2', nextNodeId: 'n1' }] },
        ],
      }],
    ]);
    const errors = validateLessonGraph(nodes, scenarios, new Map([['p06-demo', '# plain markdown only']]), []);
    expect(errors.some((e) => e.includes('Scenario cycle'))).toBe(true);
    expect(errors.some((e) => e.includes('resolved'))).toBe(true);
    expect(errors.some((e) => e.includes('labs/'))).toBe(true);
  });
});
