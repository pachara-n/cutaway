import { useCallback, useMemo, useState } from 'react';
import type { BaseStudioProps } from '@/lib/studioTypes';
import {
  LabFrame,
  type LessonMetaHeader,
  type StageLegendItem,
  type StoryNoteCardSpec,
  type StoryObjective,
  type TelemetryChip,
} from '@/components/lab-kit/LabFrame';
import { BranchingSimulator } from '@/components/lab-kit/BranchingSimulator';
import { MasteryReviewSection } from '@/components/lab-kit/MasteryReviewSection';
import { CodeSnippet } from '@/components/lab-kit/CodeSnippet';
import { DioramaCanvas } from './DioramaCanvas';
import type { DioramaSceneSpec } from './types';

export interface StoryFrameOutput {
  scene: DioramaSceneSpec;
  hud: TelemetryChip[];
  noteCard?: StoryNoteCardSpec;
  codeSnippet?: {
    language: 'sql' | 'ts' | 'http' | 'bash' | 'json';
    caption: string;
    code: string;
  };
}

export interface GuidedStoryConfig {
  meta: LessonMetaHeader;
  stepShortLabels: string[];
  legend?: StageLegendItem[];
  objectives: StoryObjective[];
  renderStep: (preset: string, stepIdx: number) => StoryFrameOutput;
}

export interface GuidedStoryStudioProps extends BaseStudioProps {
  config: GuidedStoryConfig;
}

export function GuidedStoryStudio({
  slug,
  steps,
  scenario,
  rubrics,
  comparison,
  phrasing,
  aiPitfall,
  nextLesson,
  config,
}: GuidedStoryStudioProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const [extraPanel, setExtraPanel] = useState<'none' | 'code' | 'scenario' | 'rubric'>('none');

  const activeStep = steps[stepIdx] ?? steps[0]!;
  const isLastStep = stepIdx === steps.length - 1;

  const frame = useMemo(
    () => config.renderStep(activeStep.stagePreset, stepIdx),
    [config, activeStep.stagePreset, stepIdx]
  );

  const handleStepChange = useCallback((nextIdx: number) => {
    setStepIdx(nextIdx);
    setExtraPanel('none');
  }, []);

  const handleReplay = useCallback(() => {
    setIsPaused(false);
    setReplayNonce((n) => n + 1);
  }, []);

  const optionalTools = (
    <div className="space-y-3 pt-2">
      <div className="flex flex-wrap items-center gap-1.5">
        {frame.codeSnippet && (
          <button
            type="button"
            onClick={() => setExtraPanel((p) => (p === 'code' ? 'none' : 'code'))}
            aria-pressed={extraPanel === 'code'}
            className="tactile-switch px-2.5 py-1 text-[11.5px] font-mono cursor-pointer"
          >
            {extraPanel === 'code' ? 'ซ่อนโค้ด' : 'ดูโค้ดตัวอย่าง'}
          </button>
        )}
        {isLastStep && (
          <>
            <button
              type="button"
              onClick={() => setExtraPanel((p) => (p === 'scenario' ? 'none' : 'scenario'))}
              aria-pressed={extraPanel === 'scenario'}
              className="tactile-switch px-2.5 py-1 text-[11.5px] cursor-pointer"
            >
              ซ้อมแก้เหตุจริง
            </button>
            <button
              type="button"
              onClick={() => setExtraPanel((p) => (p === 'rubric' ? 'none' : 'rubric'))}
              aria-pressed={extraPanel === 'rubric'}
              className="tactile-switch px-2.5 py-1 text-[11.5px] cursor-pointer"
            >
              เช็กคำตอบสัมภาษณ์
            </button>
          </>
        )}
      </div>

      {extraPanel === 'code' && frame.codeSnippet && (
        <CodeSnippet
          language={frame.codeSnippet.language}
          caption={frame.codeSnippet.caption}
          code={frame.codeSnippet.code}
        />
      )}
      {extraPanel === 'scenario' && isLastStep && (
        <div className="pt-3 border-t" style={{ borderColor: 'var(--line-soft)' }}>
          <BranchingSimulator slug={slug} scenario={scenario} />
        </div>
      )}
      {extraPanel === 'rubric' && isLastStep && (
        <div className="pt-3 border-t" style={{ borderColor: 'var(--line-soft)' }}>
          <MasteryReviewSection
            slug={slug}
            rubrics={rubrics}
            comparison={comparison}
            aiPitfall={aiPitfall}
            phrasing={phrasing}
          />
        </div>
      )}
    </div>
  );

  return (
    <LabFrame
      variant="story"
      meta={config.meta}
      steps={steps}
      stepShortLabels={config.stepShortLabels}
      activeIndex={stepIdx}
      onStepChange={handleStepChange}
      onReplay={handleReplay}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      hud={frame.hud}
      legend={config.legend}
      showLegendInStory={Boolean(config.legend?.length)}
      storyObjectives={config.objectives}
      storyNoteCard={frame.noteCard}
      storyExtraAction={frame.codeSnippet || isLastStep ? optionalTools : undefined}
      nextLesson={nextLesson}
      stage={<DioramaCanvas scene={frame.scene} isPaused={isPaused} replayNonce={replayNonce} showIsoGrid />}
    />
  );
}
