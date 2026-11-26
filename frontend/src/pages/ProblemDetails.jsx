import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getProblem } from '../api/problems'
import { createSubmission, getSubmission } from '../api/submissions'
import { getApiError } from '../api/axios'
import { Loading, ErrorMessage, EmptyState } from '../components/Feedback'

const terminalStatuses = new Set([
  'accepted', 'wrong_answer', 'runtime_error', 'time_limit_exceeded', 'no_test_cases', 'judge_error',
])
const diagnosticErrorStatuses = new Set(['runtime_error', 'time_limit_exceeded', 'judge_error'])

export default function ProblemDetails() {
  const { problemId } = useParams()
  const [problem, setProblem] = useState(null)
  const [code, setCode] = useState('# Write your Python solution here\n')
  const [submission, setSubmission] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const pollRef = useRef(null)

  useEffect(() => {
    let active = true
    getProblem(problemId)
      .then(({ data }) => { if (active) setProblem(data) })
      .catch((err) => { if (active) setError(getApiError(err, 'Could not load problem')) })
      .finally(() => { if (active) setLoading(false) })
    return () => {
      active = false
      if (pollRef.current) clearInterval(pollRef.current)
    }
  }, [problemId])

  const submit = async () => {
    if (submitting) return
    setError('')
    setSubmitting(true)
    try {
      const { data } = await createSubmission({
        problem_id: Number(problemId),
        code,
        language: 'python',
      })
      setSubmission(data)
      if (!terminalStatuses.has(data.status)) {
        pollRef.current = setInterval(async () => {
          try {
            const response = await getSubmission(data.id)
            setSubmission(response.data)
            if (terminalStatuses.has(response.data.status)) {
              clearInterval(pollRef.current)
              pollRef.current = null
            }
          } catch (err) {
            setError(getApiError(err, 'Could not refresh submission'))
            clearInterval(pollRef.current)
            pollRef.current = null
          }
        }, 1500)
      }
    } catch (err) {
      setError(getApiError(err, 'Submission failed'))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <Loading />
  if (!problem) return <><ErrorMessage message={error} /><EmptyState message="Problem unavailable." /></>

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-5">
        <div className="mb-4 flex items-start justify-between">
          <h1 className="text-2xl font-semibold">{problem.title}</h1>
          <span className="rounded-full border border-zinc-700 px-3 py-1 text-xs text-zinc-300">{problem.difficulty}</span>
        </div>
        <p className="text-zinc-400">The backend exposes the problem title and difficulty but does not currently return a description or public test cases.</p>
      </section>
      <section className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-3">
        <textarea value={code} onChange={(event) => setCode(event.target.value)} spellCheck="false"
          className="min-h-[420px] w-full resize-y rounded-md border border-zinc-800 bg-zinc-950 p-4 font-mono text-sm text-zinc-100 outline-none focus:border-violet-500" />
        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="text-xs text-zinc-500">Python</span>
          <button onClick={submit} disabled={submitting}
            className="rounded-md bg-violet-600 px-4 py-2 text-sm font-medium hover:bg-violet-500 disabled:opacity-50">
            {submitting ? 'Submitting...' : 'Submit'}
          </button>
        </div>
        <ErrorMessage message={error} />
        {submission && <SubmissionResult submission={submission} />}
      </section>
    </div>
  )
}

export function SubmissionResult({ submission }) {
  const missingError = diagnosticErrorStatuses.has(submission.status) && !submission.error_message

  return (
    <div className="mt-4 rounded-md border border-zinc-800 p-4 text-sm">
      <div className="flex justify-between"><strong>Status</strong><span>{submission.status}</span></div>
      {submission.passed_test_cases != null && submission.total_test_cases != null &&
        <div className="mt-2 flex justify-between"><strong>Test cases</strong><span>{submission.passed_test_cases}/{submission.total_test_cases}</span></div>}
      {submission.execution_time != null &&
        <div className="mt-2 flex justify-between"><strong>Execution time</strong><span>{submission.execution_time}s</span></div>}
      {submission.memory_used != null &&
        <div className="mt-2 flex justify-between"><strong>Memory</strong><span>{submission.memory_used} MB</span></div>}
      {submission.error_message && <pre className="mt-3 whitespace-pre-wrap rounded bg-zinc-950 p-3 text-red-300">{submission.error_message}</pre>}
      {missingError && <p className="mt-3 text-amber-300">The judge did not return diagnostic details for this error.</p>}
    </div>
  )
}
