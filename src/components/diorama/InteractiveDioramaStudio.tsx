import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { LabFrame, type LessonMetaHeader, type StageLegendItem, type TelemetryChip } from '@/components/lab-kit/LabFrame';
import { BranchingSimulator } from '@/components/lab-kit/BranchingSimulator';
import { MasteryReviewSection } from '@/components/lab-kit/MasteryReviewSection';
import { StudioMasteryStep } from '@/components/lab-kit/StudioMasteryStep';
import { CodeSnippet } from '@/components/lab-kit/CodeSnippet';
import { DioramaCanvas } from './DioramaCanvas';
import type { DioramaSceneSpec } from './types';

export interface StudioSimOutput {
  scene: DioramaSceneSpec;
  hud: TelemetryChip[];
  captionTh: string;
  codeSnippet?: {
    language: 'sql' | 'ts' | 'http' | 'bash' | 'json';
    caption: string;
    code: string;
  };
}

export interface StudioModeOption<M extends string> {
  id: M;
  label: string;
}

export interface StudioSliderSpec {
  labelPrefix: string;
  unit?: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
}

export interface StudioToggleSpec {
  labelOff: string;
  labelOn: string;
  defaultOn?: boolean;
}

export interface InteractiveDioramaConfig<M extends string> {
  meta: LessonMetaHeader;
  stepShortLabels: string[];
  legend: StageLegendItem[];
  modes: StudioModeOption<M>[];
  defaultMode: M;
  presetToMode?: Record<string, { mode: M; slider?: number; toggle?: boolean }>;
  slider?: StudioSliderSpec;
  toggle?: StudioToggleSpec;
  simulate: (params: { mode: M; sliderValue: number; toggleOn: boolean; stepIdx: number }) => StudioSimOutput;
}

export interface InteractiveDioramaStudioProps<M extends string> extends BaseStudioProps {
  config: InteractiveDioramaConfig<M>;
}

export function InteractiveDioramaStudio<M extends string>({
  slug,
  steps,
  scenario,
  rubrics,
  comparison,
  phrasing,
  aiPitfall,
  nextLesson,
  config,
}: InteractiveDioramaStudioProps<M>) {
  const [stepIdx, setStepIdx] = useState(0);
  const [mode, setMode] = useState<M>(config.defaultMode);
  const [sliderValue, setSliderValue] = useState(config.slider?.defaultValue ?? 0);
  const [toggleOn, setToggleOn] = useState(config.toggle?.defaultOn ?? false);
  const [showCode, setShowCode] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);

  const activeStep = steps[stepIdx] ?? steps[0]!;

  useEffect(() => {
    const preset = activeStep.stagePreset;
    const mapped = config.presetToMode?.[preset];
    if (mapped) {
      setMode(mapped.mode);
      if (mapped.slider !== undefined) setSliderValue(mapped.slider);
      if (mapped.toggle !== undefined) setToggleOn(mapped.toggle);
    } else if (config.modes.some((m) => m.id === preset)) {
      setMode(preset as M);
    }
  }, [activeStep.stagePreset, config]);

  const handleReplay = useCallback(() => {
    setIsPaused(false);
    setReplayNonce((n) => n + 1);
  }, []);

  const sim = useMemo(
    () => config.simulate({ mode, sliderValue, toggleOn, stepIdx }),
    [config, mode, sliderValue, toggleOn, stepIdx]
  );

  return (
    <LabFrame
      meta={config.meta}
      steps={steps}
      stepShortLabels={config.stepShortLabels}
      activeIndex={stepIdx}
      onStepChange={setStepIdx}
      onReplay={handleReplay}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      hud={sim.hud}
      legend={config.legend}
      narratorCaption={sim.captionTh}
      nextLesson={nextLesson}
      stage={<DioramaCanvas scene={sim.scene} isPaused={isPaused} replayNonce={replayNonce} />}
      stageControls={
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="ตัวเลือกจำลอง">
              {config.modes.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  aria-pressed={mode === m.id}
                  className="hw-radio px-3 py-1.5 text-[12px] cursor-pointer"
                >
                  {m.label}
                </button>
              ))}
            </div>

            {(config.slider || config.toggle || sim.codeSnippet) && (
              <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11.5px]">
                {config.slider && (
                  <label className="flex items-center gap-2 whitespace-nowrap">
                    <span style={{ color: 'var(--muted)' }}>
                      {config.slider.labelPrefix} {sliderValue.toLocaleString()}
                      {config.slider.unit ? ` ${config.slider.unit}` : ''}
                    </span>
                    <input
                      type="range"
                      min={config.slider.min}
                      max={config.slider.max}
                      step={config.slider.step}
                      value={sliderValue}
                      onChange={(e) => setSliderValue(Number(e.target.value))}
                      className="hw-slider w-24"
                    />
                  </label>
                )}
                {config.toggle && (
                  <button
                    type="button"
                    onClick={() => setToggleOn((v) => !v)}
                    aria-pressed={toggleOn}
                    className="tactile-switch px-2.5 py-1 text-[11px] cursor-pointer"
                  >
                    {toggleOn ? config.toggle.labelOn : config.toggle.labelOff}
                  </button>
                )}
                {sim.codeSnippet && (
                  <button
                    type="button"
                    onClick={() => setShowCode((s) => !s)}
                    aria-pressed={showCode}
                    className="tactile-switch px-2.5 py-1 text-[11px] font-mono cursor-pointer"
                  >
                    Code
                  </button>
                )}
              </div>
            )}
          </div>

          {showCode && sim.codeSnippet && (
            <CodeSnippet
              language={sim.codeSnippet.language}
              caption={sim.codeSnippet.caption}
              code={sim.codeSnippet.code}
            />
          )}
        </div>
      }
      rightExtra={
        stepIdx === 4 ? (
          <BranchingSimulator slug={slug} scenario={scenario} />
        ) : stepIdx === 5 ? (
          <MasteryReviewSection
            slug={slug}
            rubrics={rubrics}
            comparison={comparison}
            aiPitfall={aiPitfall}
            phrasing={phrasing}
          />
        ) : stepIdx === 6 ? (
          <StudioMasteryStep
            slug={slug}
            rubrics={rubrics}
            onJumpToScenario={() => setStepIdx(4)}
            onJumpToRubric={() => setStepIdx(5)}
            nextLesson={nextLesson}
          />
        ) : undefined
      }
    />
  );
}
