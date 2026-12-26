export interface AnswerComparisonProps {
  juniorTh: string;
  solidMidTh: string;
}

export function AnswerComparison({ juniorTh, solidMidTh }: AnswerComparisonProps) {
  return (
    <div
      className="rounded-[8px] border p-4 space-y-2"
      style={{ background: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
    >
      <div className="font-mono text-xs" style={{ color: 'var(--ink-secondary)' }}>
        เทียบคำตอบสัมภาษณ์
      </div>
      <div
        className="p-2.5 rounded-[6px] border text-xs space-y-1"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--eng-fault)' }}
      >
        <div className="font-mono font-bold" style={{ color: 'var(--eng-fault)' }}>
          คำตอบผิวๆ ที่มักพลาด
        </div>
        <p style={{ color: 'var(--ink-secondary)' }}>{juniorTh}</p>
      </div>
      <div
        className="p-2.5 rounded-[6px] border text-xs space-y-1"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--eng-hit)' }}
      >
        <div className="font-mono font-bold" style={{ color: 'var(--eng-hit)' }}>
          คำตอบระดับ Solid Mid
        </div>
        <p style={{ color: 'var(--ink-primary)' }}>{solidMidTh}</p>
      </div>
    </div>
  );
}
