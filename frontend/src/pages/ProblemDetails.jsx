import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProblem } from '../api/problems'
import { createSubmission } from '../api/submissions'
import { getApiError } from '../api/axios'
import { Loading, ErrorMessage, EmptyState } from '../components/Feedback'
import Button from '../components/Button'
import CodeEditorPanel from '../components/CodeEditorPanel'
import ProblemStatement from '../components/ProblemStatement'
import { Badge, PageHeader } from '../components/Surface'
import useSubmissionPolling from '../hooks/useSubmissionPolling'

export default function ProblemDetails() {
  const { problemId } = useParams()
  const [problem, setProblem] = useState(null)
  const [code, setCode] = useState('# Write your Python solution here\n')
  const [submission, setSubmission] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useSubmissionPolling(submission, setSubmission, setError)

  useEffect(() => {
    let active = true
    setLoading(true)
    setProblem(null)
    getProblem(problemId)
      .then(({ data }) => { if (active) setProblem(data) })
      .catch((err) => { if (active) setError(getApiError(err, 'Could not load problem')) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [problemId])

  const submit = async () => {
    if (submitting) return
    setError('')
    setSubmission(null)
    setSubmitting(true)
    try {
      const { data } = await createSubmission({
        problem_id: Number(problemId),
        code,
        language: 'python',
      })
      setSubmission(data)
    } catch (err) {
      setError(getApiError(err, 'Submission failed'))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <Loading />
  if (!problem) return <><ErrorMessage message={error} /><EmptyState message="Problem details are unavailable." /></>

  return (
    <section>
      <PageHeader
        eyebrow={`Workspace / Problem ${problem.id}`}
        title={problem.title}
        description="Review the available problem information and submit your Python solution for judging."
        actions={
          <>
            <Badge tone="neutral" className="capitalize">{problem.difficulty || 'Unspecified'}</Badge>
            <Link to="/problems"><Button variant="secondary" size="sm">All problems</Button></Link>
          </>
        }
      />
      {error && <div className="mb-4"><ErrorMessage message={error} /></div>}
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(300px,0.82fr)_minmax(0,1.18fr)]">
        <ProblemStatement problem={problem} />
        <CodeEditorPanel
          code={code}
          onCodeChange={setCode}
          onSubmit={submit}
          submitting={submitting}
          submission={submission}
        />
      </div>
    </section>
  )
}
