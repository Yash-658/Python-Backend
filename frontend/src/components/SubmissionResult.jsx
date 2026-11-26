import { Badge, Card } from './Surface'

const diagnosticStatuses = new Set(['runtime_error', 'time_limit_exceeded', 'judge_error'])

const statusTones = {
  accepted: 'success',
  pending: 'warning',
  judging: 'info',
  wrong_answer: 'danger',
  runtime_error: 'danger',
  time_limit_exceeded: 'danger',
  no_test_cases: 'warning',
  judge_error: 'danger',
}

export default function SubmissionResult({ submission }) {
  const hasDiagnostic = Boolean(submission.error_message)
  const missingDiagnostic = diagnosticStatuses.has(submission.status) && !hasDiagnostic

  return (
    <Card className="mt-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-subtle">Submission #{submission.id}</p>
          <h3 className="mt-1 text-sm font-semibold text-copy">Judge result</h3>
        </div>
        <Badge tone={statusTones[submission.status] || 'neutral'} className="capitalize">
          {submission.status?.replaceAll('_', ' ') || 'Unknown'}
        </Badge>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4 sm:grid-cols-3">
        <Metric label="Test cases" value={`${submission.passed_test_cases ?? 0}/${submission.total_test_cases ?? 0}`} />
        <Metric label="Execution time" value={submission.execution_time == null ? '—' : `${submission.execution_time}s`} />
        <Metric label="Memory" value={submission.memory_used == null ? '—' : `${submission.memory_used} MB`} />
      </div>

      {hasDiagnostic && (
        <div className="mt-4 border-t border-line pt-4">
          <p className="mb-2 text-xs font-semibold text-bad">Diagnostic</p>
          <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-md border border-bad/15 bg-app p-3 font-mono text-xs leading-5 text-bad">
            {submission.error_message}
          </pre>
        </div>
      )}
      {missingDiagnostic && (
        <p className="mt-4 border-t border-line pt-4 text-xs text-warn">
          The judge returned an error status without diagnostic details.
        </p>
      )}
    </Card>
  )
}

function Metric({ label, value }) {
  return (
    <div>
      <p className="text-xs text-subtle">{label}</p>
      <p className="mt-1 font-mono text-sm text-muted">{value}</p>
    </div>
  )
}
