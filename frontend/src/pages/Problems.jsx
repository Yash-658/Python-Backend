import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listProblems } from '../api/problems'
import { getApiError } from '../api/axios'
import { Loading, ErrorMessage, EmptyState } from '../components/Feedback'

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
    (!difficulty || problem.difficulty === difficulty),
  )

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Problems</h1>
        <div className="flex gap-2">
          <input placeholder="Search title" value={search} onChange={(event) => setSearch(event.target.value)}
            className="rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm outline-none focus:border-violet-500" />
          <select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}
            className="rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm">
            <option value="">All difficulties</option>
            {[...new Set(problems.map((problem) => problem.difficulty).filter(Boolean))].map((item) =>
              <option key={item} value={item}>{item}</option>)}
          </select>
        </div>
      </div>
      <ErrorMessage message={error} />
      {loading ? <Loading /> : filtered.length === 0 ? <EmptyState message="No problems found." /> : (
        <div className="overflow-hidden rounded-lg border border-zinc-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-900 text-zinc-400">
              <tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Difficulty</th></tr>
            </thead>
            <tbody>
              {filtered.map((problem) => (
                <tr key={problem.id} className="border-t border-zinc-800 hover:bg-zinc-900/60">
                  <td className="px-4 py-3"><Link className="font-medium text-violet-400" to={`/problems/${problem.id}`}>{problem.title}</Link></td>
                  <td className="px-4 py-3 text-zinc-300">{problem.difficulty}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
