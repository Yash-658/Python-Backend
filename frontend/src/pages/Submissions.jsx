import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listSubmissions } from '../api/submissions'
import { getApiError } from '../api/axios'
import { Loading, ErrorMessage, EmptyState } from '../components/Feedback'

const diagnosticErrorStatuses = new Set(['runtime_error', 'time_limit_exceeded', 'judge_error'])

export default function Submissions() {
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    listSubmissions()
      .then(({ data }) => { if (active) setSubmissions(Array.isArray(data) ? data : []) })
      .catch((err) => { if (active) setError(getApiError(err, 'Could not load submissions')) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  return (
    <section>
      <h1 className="mb-5 text-2xl font-semibold">My submissions</h1>
      <ErrorMessage message={error} />
      {loading ? <Loading /> : submissions.length === 0 ? <EmptyState message="You have not submitted any solutions." /> : (
        <div className="overflow-x-auto rounded-lg border border-zinc-800">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-zinc-900 text-zinc-400">
              <tr><th className="px-4 py-3">ID</th><th className="px-4 py-3">Problem</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Language</th><th className="px-4 py-3">Tests</th><th className="px-4 py-3">Details</th><th className="px-4 py-3">Submitted</th></tr>
            </thead>
            <tbody>
              {submissions.map((submission) => (
                <tr key={submission.id} className="border-t border-zinc-800">
                  <td className="px-4 py-3">{submission.id}</td>
                  <td className="px-4 py-3"><Link className="text-violet-400" to={`/problems/${submission.problem_id}`}>Problem {submission.problem_id}</Link></td>
                  <td className="px-4 py-3">{submission.status}</td>
                  <td className="px-4 py-3">{submission.language}</td>
                  <td className="px-4 py-3">{submission.passed_test_cases}/{submission.total_test_cases}</td>
                  <td className="max-w-[420px] px-4 py-3">
                    {submission.error_message
                      ? <pre className="whitespace-pre-wrap break-words text-red-300">{submission.error_message}</pre>
                      : diagnosticErrorStatuses.has(submission.status)
                        ? <span className="text-amber-300">No diagnostic details returned</span>
                        : '-'}
                  </td>
                  <td className="px-4 py-3 text-zinc-400">{submission.created_at ? new Date(submission.created_at).toLocaleString() : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
