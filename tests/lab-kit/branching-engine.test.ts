import { describe, expect, it } from 'vitest';
import {
  createInitialBranchingState,
  stepBranchingState,
  type ScenarioNodeLite,
} from '@/components/lab-kit/branchingEngine';

const nodes = new Map<string, ScenarioNodeLite>([
  ['n1', {
    id: 'n1',
    options: [
      { id: 'ok', nextNodeId: 'n2' },
      { id: 'bad', nextNodeId: null, endingType: 'dead_end' },
    ],
  }],
  ['n2', {
    id: 'n2',
    options: [{ id: 'finish', nextNodeId: null, endingType: 'resolved' }],
  }],
]);

describe('branchingEngine 2-step turn & undo', () => {
  it('moves choosing -> outcome_revealed -> next node and supports Undo Turn cleanly', () => {
    let st = createInitialBranchingState('n1');
    expect(st.phase).toBe('choosing');
    expect(st.turnNumber).toBe(1);

    st = stepBranchingState(st, { type: 'PICK_OPTION', optionId: 'ok' }, nodes);
    expect(st.phase).toBe('outcome_revealed');
    expect(st.resolved).toBe(false);

    st = stepBranchingState(st, { type: 'CONTINUE' }, nodes);
    expect(st.currentNodeId).toBe('n2');
    expect(st.phase).toBe('choosing');
    expect(st.turnNumber).toBe(2);

    st = stepBranchingState(st, { type: 'UNDO' }, nodes);
    expect(st.currentNodeId).toBe('n1');
    expect(st.turnNumber).toBe(1);
    expect(st.phase).toBe('choosing');
  });

  it('does NOT mark resolved on dead_end, and marks resolved ONLY on resolved ending', () => {
    let st = createInitialBranchingState('n1');
    st = stepBranchingState(st, { type: 'PICK_OPTION', optionId: 'bad' }, nodes);
    expect(st.deadEnd).toBe(true);
    expect(st.resolved).toBe(false);

    st = stepBranchingState(st, { type: 'UNDO' }, nodes);
    st = stepBranchingState(st, { type: 'PICK_OPTION', optionId: 'ok' }, nodes);
    st = stepBranchingState(st, { type: 'CONTINUE' }, nodes);
    st = stepBranchingState(st, { type: 'PICK_OPTION', optionId: 'finish' }, nodes);
    expect(st.resolved).toBe(true);
    expect(st.deadEnd).toBe(false);
  });
});
