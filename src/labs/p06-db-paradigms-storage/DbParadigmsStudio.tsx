import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { LabFrame } from '@/components/lab-kit/LabFrame';
import { BranchingSimulator } from '@/components/lab-kit/BranchingSimulator';
import { MasteryReviewSection } from '@/components/lab-kit/MasteryReviewSection';
import { StudioMasteryStep } from '@/components/lab-kit/StudioMasteryStep';
import { DioramaCanvas } from '@/components/diorama/DioramaCanvas';
import type { DioramaSceneSpec } from '@/components/diorama/types';
import { evaluateDbParadigm, type DbParadigm, type QueryWorkload } from './logic';

const PARADIGMS: Array<{ id: DbParadigm; label: string }> = [
  { id: 'relational', label: 'Relational (SQL)' },
  { id: 'document', label: 'Document (JSON)' },
  { id: 'key_value', label: 'Key-Value (Redis)' },
  { id: 'columnar', label: 'Columnar (Analytics)' },
];

const WORKLOADS: Array<{ id: QueryWorkload; label: string }> = [
  { id: 'oltp_bank', label: 'à¸‡à¸²à¸™à¹‚à¸­à¸™à¹€à¸‡à¸´à¸™/à¸­à¸­à¹€à¸”à¸­à¸£à¹Œ' },
  { id: 'catalog_nested', label: 'à¹à¸„à¸•à¸•à¸²à¸¥à¹‡à¸­à¸à¸ªà¸´à¸™à¸„à¹‰à¸²' },
  { id: 'session_cache', label: 'Session / Cache' },
  { id: 'analytics_sum', label: 'à¸£à¸§à¸¡à¸¢à¸­à¸” 100 à¸¥à¹‰à¸²à¸™à¹à¸–à¸§' },
];

const STEP_SHORT_LABELS = ['Relational', 'Document', 'Key-Value', 'Columnar', 'à¸‹à¹‰à¸­à¸¡à¹à¸à¹‰à¸ˆà¸£à¸´à¸‡', 'Rubric', 'à¸ªà¸£à¸¸à¸›'];

export default function DbParadigmsStudio({
  slug,
  steps,
  scenario,
  rubrics,
  comparison,
  phrasing,
  aiPitfall,
  nextLesson,
}: BaseStudioProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [paradigm, setParadigm] = useState<DbParadigm>('relational');
  const [workload, setWorkload] = useState<QueryWorkload>('oltp_bank');
  const [isPaused, setIsPaused] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);

  const sim = useMemo(() => evaluateDbParadigm(paradigm, workload), [paradigm, workload]);
  const activeStep = steps[stepIdx] ?? steps[0]!;

  useEffect(() => {
    const p = activeStep.stagePreset;
    if (p === 'relational') {
      setParadigm('relational');
      setWorkload('oltp_bank');
    } else if (p === 'document') {
      setParadigm('document');
      setWorkload('catalog_nested');
    } else if (p === 'key_value') {
      setParadigm('key_value');
      setWorkload('session_cache');
    } else if (p === 'columnar') {
      setParadigm('columnar');
      setWorkload('analytics_sum');
    }
  }, [activeStep.stagePreset]);

  const handleReplay = useCallback(() => {
    setIsPaused(false);
    setReplayNonce((n) => n + 1);
  }, []);

  const scene = useMemo<DioramaSceneSpec>(() => {
    const bad = sim.fitScore === 'mismatch';
    const good = sim.fitScore === 'optimal';
    const tileKind =
      paradigm === 'relational'
        ? 'database'
        : paradigm === 'document'
          ? 'doc'
          : paradigm === 'key_value'
            ? 'bucket'
            : 'disk';
    const slots =
      paradigm === 'document'
        ? ['{ id: 42 }', 'specs: {...}']
        : paradigm === 'key_value'
          ? ['*sess', 'tok', 'rate', 'cart']
          : paradigm === 'columnar'
            ? ['col1', 'col2']
            : [];

    return {
      viewBox: [38, 30, 730, 390],
      ariaLabel: 'à¹à¸œà¸™à¸ à¸²à¸ž 2.5 à¸¡à¸´à¸•à¸´à¹€à¸›à¸£à¸µà¸¢à¸šà¹€à¸—à¸µà¸¢à¸šà¸à¸²à¸™à¸‚à¹‰à¸­à¸¡à¸¹à¸¥ 4 à¸•à¸£à¸°à¸à¸¹à¸¥à¸•à¸²à¸¡à¸¥à¸±à¸à¸©à¸“à¸°à¸à¸²à¸£à¹ƒà¸Šà¹‰à¸‡à¸²à¸™à¸ˆà¸£à¸´à¸‡',
      nodes: [
        {
          id: 'app-query',
          x: 155,
          y: 230,
          kind: 'server',
          color: 'blue',
          label: 'à¸„à¸³à¸ªà¸±à¹ˆà¸‡à¸ˆà¸²à¸à¹à¸­à¸›',
          sublabel: WORKLOADS.find((w) => w.id === workload)?.label,
          visible: true,
        },
        {
          id: 'db-engine',
          x: 420,
          y: 230,
          kind: tileKind,
          color: bad ? 'rose' : good ? 'teal' : 'amber',
          label: PARADIGMS.find((p) => p.id === paradigm)?.label ?? paradigm,
          sublabel: sim.diskLayoutTh,
          badge: good ? 'à¸•à¸£à¸‡à¸‡à¸²à¸™à¹€à¸›à¹Šà¸°!' : bad ? 'à¹„à¸¡à¹ˆà¹€à¸«à¸¡à¸²à¸°à¸à¸±à¸šà¸‡à¸²à¸™à¸™à¸µà¹‰!' : 'à¸žà¸­à¹ƒà¸Šà¹‰à¹„à¸”à¹‰',
          badgeTone: bad ? 'fault' : good ? 'teal' : 'amber',
          metaSlots: slots,
          visible: true,
          fault: bad,
        },
        {
          id: 'metric-out',
          x: 660,
          y: 230,
          kind: 'laptop',
          color: bad ? 'rose' : 'emerald',
          label: 'à¸œà¸¥à¸¥à¸±à¸žà¸˜à¹Œà¸›à¸¥à¸²à¸¢à¸—à¸²à¸‡',
          sublabel: sim.latencyLabel,
          badge: sim.latencyLabel,
          badgeTone: bad ? 'fault' : 'teal',
          visible: true,
          fault: bad,
        },
      ],
      links: [
        {
          id: 'app-db',
          from: { x: 215, y: 230 },
          to: { x: 356, y: 230 },
          visible: true,
          color: bad ? 'rose' : 'blue',
          label: 'Access Pattern',
          labelTone: bad ? 'fault' : 'neutral',
          fault: bad,
          packet: { mode: 'bounce', outboundColor: '#fbbf24', returnColor: '#2dd4bf' },
        },
        {
          id: 'db-out',
          from: { x: 488, y: 230 },
          to: { x: 600, y: 230 },
          visible: true,
          color: bad ? 'rose' : 'teal',
          label: sim.latencyLabel,
          labelTone: bad ? 'fault' : 'teal',
          fault: bad,
          packet: { mode: 'forward', outboundColor: bad ? '#fb7185' : '#2dd4bf' },
        },
      ],
    };
  }, [paradigm, workload, sim]);

  return (
    <LabFrame
      meta={{
        breadcrumb: '06. à¸à¸²à¸™à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¹à¸¥à¸°à¸ªà¸•à¸­à¹€à¸£à¸ˆ / à¸šà¸—à¸—à¸µà¹ˆ 1 à¸ˆà¸²à¸ 6',
        titleTh: 'Relational, Document, Key-Value à¹à¸¥à¸° Columnar à¹€à¸¥à¸·à¸­à¸à¸¢à¸±à¸‡à¹„à¸‡',
        subtitleTh: 'à¹€à¸¥à¸·à¸­à¸à¸à¸²à¸™à¸‚à¹‰à¸­à¸¡à¸¹à¸¥ 4 à¸•à¸£à¸°à¸à¸¹à¸¥à¹ƒà¸«à¹‰à¸•à¸£à¸‡à¸à¸±à¸šà¸§à¸´à¸˜à¸µà¸­à¹ˆà¸²à¸™-à¹€à¸‚à¸µà¸¢à¸™à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸ˆà¸£à¸´à¸‡ (OLTP vs OLAP) à¹à¸—à¸™à¸à¸²à¸£à¹€à¸”à¸²à¸•à¸²à¸¡à¸à¸£à¸°à¹à¸ª',
        durationLabel: '10 à¸™à¸²à¸—à¸µ',
        engineLabel: 'Beginner â†’ Mid',
      }}
      steps={steps}
      stepShortLabels={STEP_SHORT_LABELS}
      activeIndex={stepIdx}
      onStepChange={setStepIdx}
      onReplay={handleReplay}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      hud={[
        { label: 'à¸à¸²à¸™à¸‚à¹‰à¸­à¸¡à¸¹à¸¥', value: PARADIGMS.find((p) => p.id === paradigm)?.label.split(' ')[0] ?? '', tone: 'flow' },
        { label: 'à¸„à¸§à¸²à¸¡à¹€à¸‚à¹‰à¸²à¸à¸±à¸™', value: sim.fitScore === 'optimal' ? 'à¸•à¸£à¸‡à¸‡à¸²à¸™à¹€à¸›à¹Šà¸°' : sim.fitScore === 'mismatch' ? 'à¸œà¸´à¸”à¸›à¸£à¸°à¹€à¸ à¸—' : 'à¸žà¸­à¹ƒà¸Šà¹‰à¹„à¸”à¹‰', tone: sim.fitScore === 'mismatch' ? 'fault' : sim.fitScore === 'optimal' ? 'hit' : 'warn' },
        { label: 'à¸„à¸§à¸²à¸¡à¹€à¸£à¹‡à¸§', value: sim.latencyLabel, tone: sim.fitScore === 'mismatch' ? 'fault' : 'hit' },
        { label: 'à¹‚à¸„à¸£à¸‡à¸ªà¸£à¹‰à¸²à¸‡à¸”à¸´à¸ªà¸à¹Œ', value: paradigm === 'columnar' ? 'Column' : paradigm === 'key_value' ? 'RAM Hash' : paradigm === 'document' ? 'JSON Doc' : 'Row Table', tone: 'warn' },
      ]}
      legend={[
        { label: 'à¸•à¸£à¸‡à¸‡à¸²à¸™à¹€à¸›à¹Šà¸°', color: '#2dd4bf' },
        { label: 'à¸žà¸­à¹ƒà¸Šà¹‰à¹„à¸”à¹‰', color: '#f59e0b' },
        { label: 'à¹€à¸¥à¸·à¸­à¸à¸œà¸´à¸”à¸›à¸£à¸°à¹€à¸ à¸—', color: '#fb7185' },
      ]}
      narratorCaption={sim.captionTh}
      nextLesson={nextLesson}
      stage={<DioramaCanvas scene={scene} isPaused={isPaused} replayNonce={replayNonce} />}
      stageControls={
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="à¹€à¸¥à¸·à¸­à¸à¸à¸²à¸™à¸‚à¹‰à¸­à¸¡à¸¹à¸¥">
            <span className="text-[11.5px] font-semibold mr-1" style={{ color: 'var(--muted)' }}>DB:</span>
            {PARADIGMS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setParadigm(p.id)}
                aria-pressed={paradigm === p.id}
                className="hw-radio px-2.5 py-1 text-[11.5px] cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="à¹€à¸¥à¸·à¸­à¸à¹‚à¸ˆà¸—à¸¢à¹Œà¸‡à¸²à¸™">
            <span className="text-[11.5px] font-semibold mr-1" style={{ color: 'var(--muted)' }}>à¹‚à¸ˆà¸—à¸¢à¹Œ:</span>
            {WORKLOADS.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => setWorkload(w.id)}
                aria-pressed={workload === w.id}
                className="tactile-switch px-2.5 py-1 text-[11.5px] cursor-pointer"
              >
                {w.label}
              </button>
            ))}
          </div>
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
