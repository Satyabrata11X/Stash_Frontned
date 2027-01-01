import { useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import { Check, Copy, Wand2 } from 'lucide-react';
import { getLanguageLabel, toMonacoLanguage } from '../../utils/languages';

export function CodeEditor({
  value = '',
  onChange,
  language = 'javascript',
  readOnly = false,
  height = '380px',
  label,
  showCopy = true,
  showFormat = true,
}) {
  const editorRef = useRef(null);
  const [copied, setCopied] = useState(false);

  const monacoLanguage = toMonacoLanguage(language);

  const handleMount = (editor) => {
    editorRef.current = editor;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value || '');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for older clipboard environments
      const textarea = document.createElement('textarea');
      textarea.value = value || '';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleFormat = () => {
    const action = editorRef.current?.getAction('editor.action.formatDocument');
    if (action) {
      action.run();
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-[#F8FAFC] px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          {label && (
            <span className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
              {label}
            </span>
          )}
          <span className="rounded-md border border-[#A7F3E9] bg-[#CCFBF1]/70 px-2 py-0.5 font-mono text-[11px] font-medium text-[#0F766E]">
            {getLanguageLabel(language)}
          </span>
          {readOnly && (
            <span className="rounded-md bg-slate-200/70 px-2 py-0.5 text-[11px] font-medium text-slate-600">
              Read-only
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {!readOnly && showFormat && (
            <button
              type="button"
              onClick={handleFormat}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-[#0D9488]/40 hover:text-[#0F766E]"
              title="Format document"
            >
              <Wand2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Format</span>
            </button>
          )}
          {showCopy && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-[#0D9488]/40 hover:text-[#0F766E]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#0D9488]" />
                  <span className="text-[#0D9488]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      <div className="w-full" style={{ height }}>
        <Editor
          height="100%"
          language={monacoLanguage}
          value={value}
          onChange={readOnly ? undefined : (val) => onChange?.(val ?? '')}
          onMount={handleMount}
          theme="vs"
          options={{
            readOnly,
            fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            fontSize: 13.5,
            lineHeight: 22,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            automaticLayout: true,
            tabSize: 2,
            padding: { top: 14, bottom: 14 },
            lineNumbers: 'on',
            renderLineHighlight: readOnly ? 'none' : 'line',
            scrollbar: {
              verticalScrollbarSize: 8,
              horizontalScrollbarSize: 8,
            },
            domReadOnly: readOnly,
            overviewRulerBorder: false,
            hideCursorInOverviewRuler: readOnly,
          }}
        />
      </div>
    </div>
  );
}
