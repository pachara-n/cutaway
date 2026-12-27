export interface CodeSnippetProps {
  code: string;
  language?: string;
  caption?: string;
}

export function CodeSnippet({ code, language, caption }: CodeSnippetProps) {
  return (
    <div className="rounded-[10px] overflow-hidden" style={{ background: 'var(--recessed)' }}>
      {(caption || language) && (
        <div
          className="px-3.5 py-2 flex items-center justify-between border-b"
          style={{ borderColor: 'var(--line-soft)' }}
        >
          <span className="text-[12px] font-medium" style={{ color: 'var(--muted)' }}>
            {caption ?? ''}
          </span>
          {language && (
            <span className="font-mono text-[11px] uppercase" style={{ color: 'var(--muted-2)' }}>
              {language}
            </span>
          )}
        </div>
      )}
      <pre
        className="p-3.5 text-[12.5px] font-mono overflow-x-auto leading-[1.65]"
        style={{ color: 'var(--ink-2)' }}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}
