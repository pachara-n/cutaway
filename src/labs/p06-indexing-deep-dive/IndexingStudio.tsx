import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BaseStudioProps } from '@/lib/studioTypes';
import { $progress, setLessonStatus, type MasteryStatus } from '@/stores/progress';
import { LabFrame } from '@/components/lab-kit/LabFrame';
import { BranchingSimulator } from '@/components/lab-kit/BranchingSimulator';
import { MasteryReviewSection } from '@/components/lab-kit/MasteryReviewSection';
import { CodeSnippet } from '@/components/lab-kit/CodeSnippet';
import { DioramaCanvas } from '@/components/diorama/DioramaCanvas';
import type { DioramaSceneSpec } from '@/components/diorama/types';
import { simulateIndexQuery, type IndexStrategy } from './logic';

const STRATEGY_LABELS: Array<{ id: IndexStrategy; label: string }> = [
  { id: 'none', label: 'ไม่มี Index' },
  { id: 'esr', label: 'ESR Index' },
  { id: 'ers', label: 'ERS Index' },
  { id: 'covering', label: 'Covering' },
];

const STATUS_OPTIONS: Array<{ id: MasteryStatus; label: string }> = [
  { id: 'not_started', label: 'ยังไม่เริ่ม' },
  { id: 'learning', label: 'กำลังเรียน' },
  { id: 'practiced', label: 'ซ้อมแล้ว' },
  { id: 'mastered', label: 'คล่องแล้ว' },
];

const STEP_SHORT_LABELS = ['ปัญหา', 'สารบัญ B+Tree', 'ESR vs ERS', 'Covering', 'ซ้อมแก้จริง', 'Rubric', 'สรุป'];

export default function IndexingStudio({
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
  const [strategy, setStrategy] = useState<IndexStrategy>('esr');
  const [rangeWidthPct, setRangeWidthPct] = useState(60);
  const [tableRows, setTableRows] = useState(100_000);
  const [writeStress, setWriteStress] = useState(false);
  const [showSql, setShowSql] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const [masteryStatus, setMasteryStatus] = useState<MasteryStatus>('not_started');

  useEffect(() => {
    const sync = () => setMasteryStatus($progress.get().lessons[slug]?.status ?? 'not_started');
    sync();
    return $progress.subscribe(sync);
  }, [slug]);

  const metrics = useMemo(
    () =>
      simulateIndexQuery({
        tableRows,
        userSelectivityPct: 4,
        rangeWidthPct,
        limit: 20,
        strategy,
        indexCountForWrites: writeStress ? 6 : 1,
      }),
    [tableRows, rangeWidthPct, strategy, writeStress]
  );

  const activeStep = steps[stepIdx] ?? steps[0]!;

  useEffect(() => {
    const preset = activeStep.stagePreset;
    if (preset === 'overview') {
      setStrategy('none');
      setRangeWidthPct(60);
      setWriteStress(false);
    } else if (preset === 'btree_hops') {
      setStrategy('esr');
      setRangeWidthPct(60);
      setWriteStress(false);
    } else if (preset === 'esr_vs_ers') {
      setStrategy('ers');
      setRangeWidthPct(4);
      setWriteStress(false);
    } else if (preset === 'covering_write') {
      setStrategy('covering');
      setWriteStress(true);
    }
  }, [activeStep.stagePreset]);

  const handleReplay = useCallback(() => {
    setIsPaused(false);
    setReplayNonce((n) => n + 1);
  }, []);

  const scene = useMemo<DioramaSceneSpec>(() => {
    const isScan = strategy === 'none';
    const isCovering = strategy === 'covering';
    const isErs = strategy === 'ers';
    const showTree = stepIdx >= 1 || !isScan;
    const showLeaves = stepIdx >= 1 || !isScan;
    const showDisk = true;

    const viewBox: [number, number, number, number] =
      stepIdx === 0 && isScan
        ? [170, 210, 440, 250]
        : stepIdx === 1
          ? [60, 20, 680, 430]
          : [40, 16, 720, 440];

    const diskSlots = Array.from(
      { length: isScan ? 8 : isCovering ? 1 : Math.max(2, Math.min(6, Math.ceil(metrics.heapFetches / 20))) },
      (_, i) => String(i)
    );

    return {
      viewBox,
      ariaLabel: 'แผนภาพ 2.5 มิติแสดงต้นไม้ B+Tree 3 ชั้นและจานดิสก์ของฐานข้อมูล',
      nodes: [
        {
          id: 'root',
          x: 400,
          y: 86,
          kind: 'tree',
          color: isScan ? 'slate' : 'amber',
          label: 'Root · หน้าแรกสารบัญ',
          badge: isScan ? 'ไม่ใช้ Index' : `${metrics.treeHops} ก้าว`,
          badgeTone: isScan ? 'fault' : 'amber',
          metaSlots: ['u:10', 'u:42', 'u:80'],
          visible: showTree,
          dimmed: isScan,
          highlight: !isScan,
        },
        {
          id: 'int-left',
          x: 220,
          y: 196,
          kind: 'tree',
          color: 'slate',
          label: 'กิ่งซ้าย (1–40)',
          metaSlots: ['1..20', '21..40'],
          visible: showTree,
          dimmed: true,
          scale: 0.86,
        },
        {
          id: 'int-right',
          x: 560,
          y: 196,
          kind: 'tree',
          color: isScan ? 'slate' : 'amber',
          label: 'กิ่งขวา (41–99)',
          metaSlots: ['42..60', '61..99'],
          visible: showTree,
          dimmed: isScan,
          highlight: !isScan,
          scale: 0.9,
        },
        {
          id: 'leaf-hit',
          x: 455,
          y: 300,
          kind: 'bucket',
          color: isScan ? 'slate' : 'teal',
          label: isCovering ? 'ใบ B+Tree (ครบทุกช่อง)' : 'โหนดใบเป้าหมาย',
          badge: isCovering ? '0 อ่านดิสก์' : `${metrics.leafRowsScanned.toLocaleString()} แถว`,
          badgeTone: isScan ? 'neutral' : 'teal',
          metaSlots: ['*#1', '*#2', '*#3', '#4'],
          visible: showLeaves,
          dimmed: isScan,
          scale: 0.88,
        },
        {
          id: 'leaf-next',
          x: 648,
          y: 300,
          kind: 'bucket',
          color: isErs || rangeWidthPct > 35 ? 'blue' : 'slate',
          label: 'โหนดใบถัดไป',
          metaSlots: ['#5', '#6', '#7', '#8'],
          visible: showLeaves,
          dimmed: isScan || (!isErs && rangeWidthPct <= 35),
          scale: 0.82,
        },
        {
          id: 'disk',
          x: 390,
          y: 374,
          kind: 'disk',
          color: isScan ? 'rose' : isCovering ? 'slate' : 'violet',
          label: isScan ? 'เปิดอ่านครบทั้ง 100,000 แถว!' : isCovering ? 'ข้ามจานดิสก์ (Covering)' : 'ตารางจริงบนดิสก์ (Heap)',
          badge: isScan ? 'Seq Scan ช้ามาก' : isCovering ? 'ไม่ต้องแตะดิสก์' : `หยิบจริง ${metrics.heapFetches.toLocaleString()} แถว`,
          badgeTone: isScan ? 'fault' : isCovering ? 'teal' : 'violet',
          metaSlots: diskSlots,
          visible: showDisk,
          fault: isScan,
          dimmed: isCovering,
          scale: 0.92,
        },
      ],
      links: [
        {
          id: 'root-to-right',
          from: { x: 425, y: 110 },
          to: { x: 535, y: 170 },
          visible: showTree && !isScan,
          color: 'amber',
          label: 'user_id = 42',
          labelTone: 'amber',
          packet: { mode: 'forward', outboundColor: '#fbbf24' },
        },
        {
          id: 'right-to-leaf',
          from: { x: 535, y: 222 },
          to: { x: 472, y: 268 },
          visible: showLeaves && !isScan,
          color: 'teal',
          packet: { mode: 'forward', outboundColor: '#2dd4bf' },
        },
        {
          id: 'leaf-linked',
          from: { x: 508, y: 300 },
          to: { x: 594, y: 300 },
          control: { x: 551, y: 286 },
          visible: showLeaves && !isScan && (isErs || rangeWidthPct > 35),
          color: 'blue',
          dashed: true,
          label: 'กวาดต่อ',
          labelTone: 'neutral',
          packet: { mode: 'forward', outboundColor: '#38bdf8' },
        },
        {
          id: 'leaf-to-disk',
          from: { x: 432, y: 332 },
          to: { x: 410, y: 356 },
          visible: showLeaves && !isScan && !isCovering,
          color: 'violet',
          label: 'หยิบข้อมูลเต็ม',
          labelTone: 'violet',
          packet: { mode: 'bounce', outboundColor: '#a78bfa', returnColor: '#2dd4bf' },
        },
      ],
      annotations: [
        {
          id: 'write-warn',
          x: 175,
          y: 86,
          text: `Write Penalty ${metrics.writePenaltyMultiplier}x (มี 6 Index)`,
          tone: 'fault',
          visible: writeStress,
        },
      ],
    };
  }, [stepIdx, strategy, metrics, rangeWidthPct, writeStress]);

  const narratorCaption = useMemo(() => {
    if (strategy === 'none') return 'ไม่มี Index: ต้องเปิดอ่านทุกแถวบนดิสก์กว่าแสนแถวจนหน้าเว็บค้าง';
    if (strategy === 'covering') return 'Covering Index: เก็บช่องที่ต้องใช้ครบในใบสารบัญ ไม่ต้องลงไปเปิดดิสก์เลย (0 Heap Fetches)';
    if (strategy === 'esr') {
      return metrics.winner === 'esr'
        ? `ESR ชนะ (${metrics.esrRows} vs ${metrics.ersRows} แถว): เรียงราคาไว้รอแล้ว เจอครบ 20 แถวหยุดทันที`
        : `ช่วงข้อมูลแคบมาก: ERS อ่านน้อยกว่า (${metrics.ersRows} vs ${metrics.esrRows} แถว)`;
    }
    return metrics.winner === 'ers'
      ? `ERS ชนะ (${metrics.ersRows} vs ${metrics.esrRows} แถว): กรองช่วงแคบเหลือนิดเดียวแล้วเรียงใน RAM ไวมาก`
      : `ช่วงข้อมูลกว้าง: ERS ต้องดึง ${metrics.ersRows.toLocaleString()} แถวมาเรียงใหม่ใน RAM`;
  }, [strategy, metrics]);

  return (
    <LabFrame
      meta={{
        breadcrumb: '06. ฐานข้อมูลและสตอเรจ / บทที่ 3 จาก 6',
        titleTh: 'Database Indexing: ทำไมใส่ Index แล้วค้นไวขึ้นเป็นร้อยเท่า?',
        subtitleTh: 'ดูการทำงานของสารบัญ B+Tree แบบ 2.5 มิติ พร้อมจุดตัด ESR vs ERS, Covering Index และต้นทุนตอนเขียนข้อมูล',
        durationLabel: '12 นาที',
        engineLabel: 'Intermediate',
      }}
      steps={steps}
      stepShortLabels={STEP_SHORT_LABELS}
      activeIndex={stepIdx}
      onStepChange={setStepIdx}
      onReplay={handleReplay}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      hud={[
        { label: 'ก้าวที่เดิน', value: `${metrics.treeHops} hops`, tone: 'warn' },
        { label: 'แถวที่อ่าน', value: metrics.leafRowsScanned.toLocaleString(), tone: strategy === 'none' ? 'fault' : 'hit' },
        { label: 'เวลาค้นหา', value: `${metrics.estimatedLatencyMs} ms`, tone: metrics.estimatedLatencyMs > 50 ? 'fault' : 'hit' },
        { label: 'ต้นทุนเขียน', value: `${metrics.writePenaltyMultiplier}x`, tone: metrics.writePenaltyMultiplier > 2 ? 'fault' : 'flow' },
      ]}
      legend={[
        { label: 'เส้นทาง B+Tree', color: '#f59e0b' },
        { label: 'โหนดใบเป้าหมาย', color: '#2dd4bf' },
        { label: 'อ่านทั้งตาราง (ช้า)', color: '#fb7185' },
      ]}
      narratorCaption={narratorCaption}
      stage={<DioramaCanvas scene={scene} isPaused={isPaused} replayNonce={replayNonce} />}
      stageControls={
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="เลือกวิธีค้นหา">
              {STRATEGY_LABELS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStrategy(item.id)}
                  aria-pressed={strategy === item.id}
                  className="hw-radio px-3 py-1.5 text-[12px] cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 font-mono text-[11.5px]">
              <label className="flex items-center gap-2 whitespace-nowrap">
                <span style={{ color: 'var(--muted)' }}>ช่วงเวลา {rangeWidthPct}%</span>
                <input
                  type="range"
                  min={2}
                  max={80}
                  step={2}
                  value={rangeWidthPct}
                  onChange={(e) => setRangeWidthPct(Number(e.target.value))}
                  className="hw-slider w-20"
                />
              </label>
              <label className="flex items-center gap-2 whitespace-nowrap">
                <span style={{ color: 'var(--muted)' }}>{(tableRows / 1000).toFixed(0)}k แถว</span>
                <input
                  type="range"
                  min={1000}
                  max={100000}
                  step={1000}
                  value={tableRows}
                  onChange={(e) => setTableRows(Number(e.target.value))}
                  className="hw-slider w-20"
                />
              </label>
              <button
                type="button"
                onClick={() => setWriteStress((w) => !w)}
                aria-pressed={writeStress}
                className="tactile-switch px-2.5 py-1 text-[11px] font-mono cursor-pointer"
              >
                {writeStress ? 'จำลอง 6 Index: ON' : '+ ต้นทุนเขียน'}
              </button>
              <button
                type="button"
                onClick={() => setShowSql((s) => !s)}
                aria-pressed={showSql}
                className="tactile-switch px-2.5 py-1 text-[11px] font-mono cursor-pointer"
              >
                SQL
              </button>
            </div>
          </div>

          {showSql && (
            <CodeSnippet
              language="sql"
              caption="คำสั่ง SQL ที่กำลังจำลอง"
              code={`SELECT id, total, created_at FROM orders
WHERE user_id = 42 AND created_at >= :since
ORDER BY total DESC LIMIT 20;`}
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
          <section className="space-y-3.5">
            <h3 className="text-[14.5px] font-bold" style={{ color: 'var(--ink)' }}>
              บันทึกความมั่นใจของบทนี้
            </h3>
            <div className="dts-segmented grid grid-cols-4 gap-1" role="group" aria-label="สถานะความคล่อง">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLessonStatus(slug, opt.id)}
                  aria-pressed={masteryStatus === opt.id}
                  className="dts-segmented-btn py-2 px-1.5 text-[12px] cursor-pointer"
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {nextLesson && (
              <a href={`/learn/${nextLesson.slug}`} className="dts-btn-pop w-full h-11 px-4 text-[14px] flex items-center justify-between">
                <span>บทถัดไป: {nextLesson.labelTh}</span>
                <span aria-hidden="true">→</span>
              </a>
            )}
          </section>
        ) : undefined
      }
    />
  );
}
