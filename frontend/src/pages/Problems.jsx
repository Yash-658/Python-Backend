import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listProblems } from '../api/problems'
import { getApiError } from '../api/axios'
import { Loading, ErrorMessage, EmptyState } from '../components/Feedback'
import { Input, Select } from '../components/FormControls'
import { Badge, Card, PageHeader } from '../components/Surface'
import Icon from '../components/Icon'

export default function Problems() {
  const [problems, setProblems] = useState([])
  const [search, setSearch] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    listProblems()
      .then(({ data }) => { if (active) setProblems(Array.isArray(data) ? data : []) })
      .catch((err) => { if (active) setError(getApiError(err, 'Could not load problems')) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const filtered = problems.filter((problem) =>
    problem.title?.toLowerCase().includes(search.toLowerCase()) &&
    (!difficulty || problem.difficulty?.toLowerCase() === difficulty),
  )

  return (
    <section>
      <PageHeader
        eyebrow="Problem set"
        title="Practice problems"
        description="Choose a challenge and work through it at your own pace."
        actions={<Badge tone="neutral">{problems.length} {problems.length === 1 ? 'problem' : 'problems'}</Badge>}
      />

      <Card className="mb-4 p-3 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">Search problem titles</span>
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
            <Input
              type="search"
              placeholder="Search by title…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-9"
            />
          </label>
          <Select aria-label="Filter by difficulty" value={difficulty} onChange={(event) => setDifficulty(event.target.value)} className="sm:w-48">
            <option value="">All difficulties</option>
            {[...new Set(problems.map((problem) => problem.difficulty?.toLowerCase()).filter(Boolean))].map((item) =>
              <option key={item} value={item}>{item[0].toUpperCase() + item.slice(1)}</option>)}
          </Select>
        </div>
      </Card>

      {error && <div className="mb-4"><ErrorMessage message={error} /></div>}
      {loading ? <Loading /> : filtered.length === 0 ? (
        <EmptyState message={search || difficulty ? 'No problems match those filters.' : 'No problems are available yet.'} />
      ) : (
        <Card className="overflow-hidden">
          <div className="hidden grid-cols-[80px_minmax(0,1fr)_160px_40px] gap-4 border-b border-line bg-panel-raised/60 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-subtle sm:grid">
            <span>#</span><span>Problem</span><span>Difficulty</span><span />
          </div>
          <div className="divide-y divide-line">
            {filtered.map((problem) => (
              <Link
                key={problem.id}
                to={`/problems/${problem.id}`}
                className="group grid grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-4 transition-colors hover:bg-panel-raised/60 sm:grid-cols-[80px_minmax(0,1fr)_160px_40px] sm:gap-4 sm:px-5"
              >
                <span className="font-mono text-xs text-subtle">{String(problem.id).padStart(2, '0')}</span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-copy group-hover:text-brand">{problem.title}</span>
                  <span className="mt-1 block text-xs text-subtle sm:hidden">Problem {problem.id}</span>
                </span>
                <DifficultyBadge difficulty={problem.difficulty} />
                <Icon name="arrow" className="hidden h-4 w-4 text-subtle transition-transform group-hover:translate-x-1 group-hover:text-brand sm:block" />
              </Link>
            ))}
          </div>
        </Card>
      )}
    </section>
  )
}

function DifficultyBadge({ difficulty }) {
  const tone = ({ easy: 'success', medium: 'warning', hard: 'danger' })[difficulty?.toLowerCase()] || 'neutral'
  return <Badge tone={tone} className="capitalize">{difficulty || 'Unspecified'}</Badge>
}
