export interface CodeSnippetProps {
  code: string;
  language?: string;
  caption?: string;
}

export function CodeSnippet({ code, language, caption }: CodeSnippetProps) {
  return (
    <div className="space-y-1">
      {(caption || language) && (
        <div className="flex items-center justify-between text-[10px] font-mono" style={{ color: 'var(--ink-muted)' }}>
          <span>{caption ?? ''}</span>
          {language && <span className="uppercase">{language}</span>}
        </div>
      )}
      <pre
        className="rounded-[6px] border p-2.5 text-[11px] font-mono overflow-x-auto leading-relaxed"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--ink-secondary)' }}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}
