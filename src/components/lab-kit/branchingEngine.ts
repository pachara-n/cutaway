export interface ScenarioOptionLite {
  id: string;
  nextNodeId: string | null;
  endingType?: 'resolved' | 'dead_end';
}

export interface ScenarioNodeLite {
  id: string;
  options: ScenarioOptionLite[];
}

export interface BranchingState {
  currentNodeId: string;
  phase: 'choosing' | 'outcome_revealed';
  selectedOptionId: string | null;
  trail: Array<{ nodeId: string; optionId: string }>;
  turnNumber: number;
  resolved: boolean;
  deadEnd: boolean;
}

export type BranchingAction =
  | { type: 'PICK_OPTION'; optionId: string }
  | { type: 'CONTINUE' }
  | { type: 'UNDO' }
  | { type: 'RESET'; startNodeId: string };

export function createInitialBranchingState(startNodeId: string): BranchingState {
  return {
    currentNodeId: startNodeId,
    phase: 'choosing',
    selectedOptionId: null,
    trail: [],
    turnNumber: 1,
    resolved: false,
    deadEnd: false,
  };
}

export function stepBranchingState(
  state: BranchingState,
  action: BranchingAction,
  nodesById: Map<string, ScenarioNodeLite>
): BranchingState {
  if (action.type === 'RESET') return createInitialBranchingState(action.startNodeId);

  if (action.type === 'PICK_OPTION') {
    const node = nodesById.get(state.currentNodeId);
    const opt = node?.options.find((o) => o.id === action.optionId);
    if (!opt) return state;
    return {
      ...state,
      phase: 'outcome_revealed',
      selectedOptionId: opt.id,
      resolved: opt.nextNodeId === null && opt.endingType === 'resolved',
      deadEnd: opt.nextNodeId === null && opt.endingType === 'dead_end',
    };
  }

  if (action.type === 'CONTINUE') {
    const node = nodesById.get(state.currentNodeId);
    const opt = node?.options.find((o) => o.id === state.selectedOptionId);
    if (!opt || opt.nextNodeId === null) return state;
    const nextTrail = [...state.trail, { nodeId: state.currentNodeId, optionId: opt.id }];
    return {
      currentNodeId: opt.nextNodeId,
      phase: 'choosing',
      selectedOptionId: null,
      trail: nextTrail,
      turnNumber: nextTrail.length + 1,
      resolved: false,
      deadEnd: false,
    };
  }

  if (action.type === 'UNDO') {
    if (state.phase === 'outcome_revealed') {
      return { ...state, phase: 'choosing', selectedOptionId: null, resolved: false, deadEnd: false };
    }
    const prev = state.trail[state.trail.length - 1];
    if (!prev) return state;
    const nextTrail = state.trail.slice(0, -1);
    return {
      currentNodeId: prev.nodeId,
      phase: 'choosing',
      selectedOptionId: null,
      trail: nextTrail,
      turnNumber: nextTrail.length + 1,
      resolved: false,
      deadEnd: false,
    };
  }

  return state;
}
