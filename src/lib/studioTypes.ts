export interface StudioStepSubItem {
  labelTh: string;
  detailTh?: string;
  metric?: string;
}

export interface StudioStep {
  id: string;
  eyebrowTh: string;
  headingTh: string;
  bodyTh: string;
  predictPromptTh?: string;
  subSteps?: StudioStepSubItem[];
  stagePreset: string;
}

export interface RubricItem {
  id: string;
  labelTh: string;
  detailTh: string;
}

export interface TelemetryDelta {
  metric: string;
  value: string;
  tone: 'flow' | 'hit' | 'warn' | 'fault';
}

export interface ScenarioOption {
  id: string;
  labelTh: string;
  outcomeQuality: 'optimal' | 'suboptimal' | 'pitfall';
  consequenceTh: string;
  telemetryDelta?: TelemetryDelta[];
  nextNodeId: string | null;
  endingType?: 'resolved' | 'dead_end';
}

export interface ScenarioNode {
  id: string;
  contextTh: string;
  evidenceSnippet?: string;
  options: ScenarioOption[];
}

export interface BranchingScenario {
  lessonSlug: string;
  mode: 'production-incident' | 'interview-followup';
  titleTh: string;
  briefingTh: string;
  startNodeId: string;
  nodes: ScenarioNode[];
  debrief: {
    optimalPathSummaryTh: string;
    keyLessonTh: string;
  };
}

export interface AiEraPitfall {
  titleTh: string;
  explanationTh: string;
  reviewChecklistTh: string[];
}

export interface AnswerComparisonData {
  juniorTh: string;
  solidMidTh: string;
}

export interface InterviewPhrasingData {
  th: string;
  en: string;
}

export interface BaseStudioProps {
  slug: string;
  steps: StudioStep[];
  scenario: BranchingScenario;
  rubrics: RubricItem[];
  comparison: AnswerComparisonData;
  phrasing: InterviewPhrasingData;
  aiPitfall: AiEraPitfall;
  nextLesson?: { slug: string; labelTh: string };
}
