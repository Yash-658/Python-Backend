import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listSubmissions } from '../api/submissions'
import { listProblems } from '../api/problems'
import { getApiError } from '../api/axios'
import { Loading, ErrorMessage, EmptyState } from '../components/Feedback'
import { Badge, Card, PageHeader } from '../components/Surface'

const diagnosticErrorStatuses = new Set(['runtime_error', 'time_limit_exceeded', 'judge_error'])

export default function Submissions() {
  const [submissions, setSubmissions] = useState([])
  const [problemTitles, setProblemTitles] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [problemError, setProblemError] = useState('')

  useEffect(() => {
    let active = true
    listSubmissions()
      .then(({ data }) => { if (active) setSubmissions(Array.isArray(data) ? data : []) })
      .catch((err) => { if (active) setError(getApiError(err, 'Could not load submissions')) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    let active = true
    listProblems()
      .then(({ data }) => {
        if (!active || !Array.isArray(data)) return
        setProblemTitles(Object.fromEntries(data.map((problem) => [problem.id, problem.title])))
      })
      .catch((err) => { if (active) setProblemError(getApiError(err, 'Could not load problem titles')) })
    return () => { active = false }
  }, [])

  return (
    <section>
      <PageHeader
        eyebrow="Activity"
        title="Submission history"
        description="Review verdicts and execution details from your recent attempts."
        actions={<Badge>{submissions.length} {submissions.length === 1 ? 'submission' : 'submissions'}</Badge>}
      />
      {error && <div className="mb-4"><ErrorMessage message={error} /></div>}
      {problemError && <div className="mb-4"><ErrorMessage message={`Problem titles unavailable: ${problemError}`} /></div>}
      {loading ? <Loading /> : submissions.length === 0 ? <EmptyState message="Your submitted solutions will appear here." /> : (
        <>
          <div className="space-y-3 md:hidden">
            {submissions.map((submission) => (
              <SubmissionCard key={submission.id} submission={submission} problemTitle={problemTitles[submission.problem_id]} />
            ))}
          </div>
          <Card className="hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1020px] text-left text-sm">
                <thead className="bg-panel-raised/60 text-[11px] font-semibold uppercase tracking-[0.12em] text-subtle">
                  <tr>
                    <th className="px-5 py-3">Problem</th><th className="px-5 py-3">Verdict</th>
                    <th className="px-5 py-3">Language</th><th className="px-5 py-3">Tests</th><th className="px-5 py-3">Details</th>
                    <th className="px-5 py-3">Runtime</th><th className="px-5 py-3">Submitted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {submissions.map((submission) => (
                    <tr key={submission.id} className="transition-colors hover:bg-panel-raised/40">
                      <td className="px-5 py-4">
                        <Link className="font-medium text-copy hover:text-brand" to={`/problems/${submission.problem_id}`}>
                          {problemTitles[submission.problem_id] || `Problem ${submission.problem_id}`}
                        </Link>
                        <span className="mt-1 block font-mono text-xs text-subtle">#{submission.id}</span>
                      </td>
                      <td className="px-5 py-4"><VerdictBadge status={submission.status} /></td>
                      <td className="px-5 py-4 text-muted">{submission.language}</td>
                      <td className="px-5 py-4 font-mono text-xs text-muted">{submission.passed_test_cases}/{submission.total_test_cases}</td>
                      <td className="max-w-[360px] px-5 py-4"><SubmissionDiagnostic submission={submission} /></td>
                      <td className="px-5 py-4 text-muted">{formatExecution(submission)}</td>
                      <td className="px-5 py-4 text-xs text-muted">{formatDate(submission.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </section>
  )
}

function SubmissionCard({ submission, problemTitle }) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link className="block truncate text-sm font-semibold text-copy hover:text-brand" to={`/problems/${submission.problem_id}`}>
            {problemTitle || `Problem ${submission.problem_id}`}
          </Link>
          <span className="mt-1 block font-mono text-xs text-subtle">Submission #{submission.id}</span>
        </div>
        <VerdictBadge status={submission.status} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-3 text-xs">
        <Info label="Language" value={submission.language} />
        <Info label="Tests passed" value={`${submission.passed_test_cases}/${submission.total_test_cases}`} />
        <Info label="Runtime" value={formatExecution(submission)} />
        <Info label="Submitted" value={formatDate(submission.created_at)} />
      </div>
      {submission.error_message && (
        <details className="mt-4 border-t border-line pt-3">
          <summary className="cursor-pointer text-xs font-medium text-bad">View diagnostic</summary>
          <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-md bg-app p-3 font-mono text-xs text-bad">{submission.error_message}</pre>
        </details>
      )}
      {!submission.error_message && diagnosticErrorStatuses.has(submission.status) && (
        <p className="mt-3 border-t border-line pt-3 text-xs text-warn">No diagnostic details returned.</p>
      )}
    </Card>
  )
}

function Info({ label, value }) {
  return <div><p className="text-subtle">{label}</p><p className="mt-1 text-muted">{value}</p></div>
}

function SubmissionDiagnostic({ submission }) {
  if (submission.error_message) {
    return (
      <details className="max-w-full">
        <summary className="cursor-pointer text-xs font-medium text-bad">Show diagnostic</summary>
        <pre className="mt-2 max-h-40 min-w-64 overflow-auto whitespace-pre-wrap break-words rounded-md bg-app p-3 font-mono text-xs text-bad">
          {submission.error_message}
        </pre>
      </details>
    )
  }

  if (diagnosticErrorStatuses.has(submission.status)) {
    return <span className="text-xs text-warn">No diagnostic returned</span>
  }

  return <span className="text-subtle">—</span>
}

function VerdictBadge({ status }) {
  const tone = ({
    accepted: 'success',
    pending: 'warning',
    judging: 'info',
    wrong_answer: 'danger',
    runtime_error: 'danger',
    time_limit_exceeded: 'danger',
    judge_error: 'danger',
    no_test_cases: 'warning',
  })[status] || 'neutral'
  return <Badge tone={tone} className="capitalize">{status?.replaceAll('_', ' ') || 'Unknown'}</Badge>
}

function formatExecution(submission) {
  const parts = []
  if (submission.execution_time != null) parts.push(`${submission.execution_time}s`)
  if (submission.memory_used != null) parts.push(`${submission.memory_used} MB`)
  return parts.join(' · ') || '—'
}

function formatDate(value) {
  return value ? new Date(value).toLocaleString() : '—'
}
