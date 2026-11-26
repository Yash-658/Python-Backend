import Editor from '@monaco-editor/react'
import Button from './Button'
import { Card } from './Surface'
import Icon from './Icon'
import SubmissionResult from './SubmissionResult'
import { Select } from './FormControls'

const editorOptions = {
  automaticLayout: true,
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  fontSize: 14,
  lineHeight: 22,
  lineNumbers: 'on',
  minimap: { enabled: false },
  padding: { top: 16, bottom: 16 },
  scrollBeyondLastLine: false,
  tabSize: 4,
  wordWrap: 'on',
  renderLineHighlight: 'gutter',
  smoothScrolling: true,
}

function defineEditorTheme(monaco) {
  monaco.editor.defineTheme('platform-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'keyword', foreground: '75D6B3' },
      { token: 'string', foreground: 'C2D89A' },
      { token: 'number', foreground: 'E6B876' },
      { token: 'comment', foreground: '718091', fontStyle: 'italic' },
    ],
    colors: {
      'editor.background': '#11161E',
      'editor.foreground': '#E7EDF5',
      'editorLineNumber.foreground': '#657181',
      'editorLineNumber.activeForeground': '#C4CDD8',
      'editor.lineHighlightBackground': '#171E28',
      'editor.selectionBackground': '#304B47',
      'editorCursor.foreground': '#75D6B3',
      'editorIndentGuide.background1': '#28313D',
      'editorIndentGuide.activeBackground1': '#465363',
      'editorGutter.background': '#11161E',
      'scrollbarSlider.background': '#35404D99',
      'scrollbarSlider.hoverBackground': '#495667AA',
    },
  })
}

export default function CodeEditorPanel({ code, onCodeChange, onSubmit, submitting, submission }) {
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-7 w-7 place-items-center rounded bg-brand/10 text-brand"><Icon name="problems" className="h-4 w-4" /></span>
          <span className="font-mono text-xs font-medium text-copy">solution.py</span>
        </div>
        <label className="flex items-center gap-2 text-xs text-subtle">
          Language
          <Select aria-label="Programming language" value="python" disabled className="min-h-8 w-auto py-1 text-xs text-muted">
            <option value="python">Python</option>
          </Select>
        </label>
      </div>

      <div className="min-h-[380px] sm:min-h-[480px]">
        <Editor
          height="min(66vh, 680px)"
          language="python"
          value={code}
          onChange={(value) => onCodeChange(value ?? '')}
          beforeMount={defineEditorTheme}
          theme="platform-dark"
          options={editorOptions}
          loading={<div className="grid h-[min(66vh,680px)] place-items-center text-sm text-muted">Loading editor…</div>}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-panel-raised/40 px-4 py-3">
        <div className="flex items-center gap-2 text-xs text-subtle">
          <span className="h-1.5 w-1.5 rounded-full bg-good" />
          Python 3.12
        </div>
        <Button onClick={onSubmit} disabled={submitting} size="sm">
          <Icon name="submissions" />
          {submitting ? 'Submitting…' : 'Submit solution'}
        </Button>
      </div>

      {submission && <div className="px-3 pb-3"><SubmissionResult submission={submission} /></div>}
    </Card>
  )
}
