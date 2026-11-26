import { useEffect, useState } from 'react'
import {
  addTestCase,
  createProblem,
  deleteProblem,
  listProblems,
  updateProblem,
} from '../api/problems'
import { getApiError } from '../api/axios'
import { EmptyState, ErrorMessage, Loading } from '../components/Feedback'

export default function Admin() {
  const [problems, setProblems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [createForm, setCreateForm] = useState({ title: '', difficulty: 'Easy', testCases: '' })

  const refresh = async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await listProblems()
      setProblems(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(getApiError(err, 'Could not load problems'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { refresh() }, [])

  const create = async (event) => {
    event.preventDefault()
    setBusy(true)
    setNotice('')
    setError('')
    try {
      const testCases = createForm.testCases
        .split('\n')
        .filter((line) => line.trim())
        .map((line) => {
          const separator = line.indexOf('|')
          return separator >= 0
            ? { input_data: line.slice(0, separator).trim(), expected_output: line.slice(separator + 1).trim() }
            : null
        })
        .filter(Boolean)
      await createProblem({
        title: createForm.title,
        difficulty: createForm.difficulty,
        test_cases: testCases,
      })
      setCreateForm({ title: '', difficulty: 'Easy', testCases: '' })
      setNotice('Problem created')
      await refresh()
    } catch (err) {
      setError(getApiError(err, 'Could not create problem'))
    } finally {
      setBusy(false)
    }
  }

  const edit = async (problem) => {
    const title = window.prompt('Title', problem.title)
    if (title === null) return
    const difficulty = window.prompt('Difficulty', problem.difficulty)
    if (difficulty === null) return
    setBusy(true)
    setError('')
    try {
      await updateProblem(problem.id, { title, difficulty })
      setNotice('Problem updated')
      await refresh()
    } catch (err) {
      setError(getApiError(err, 'Could not update problem'))
    } finally {
      setBusy(false)
    }
  }

  const remove = async (problem) => {
    if (!window.confirm(`Delete "${problem.title}"?`)) return
    setBusy(true)
    setError('')
    try {
      await deleteProblem(problem.id)
      setNotice('Problem deleted')
      await refresh()
    } catch (err) {
      setError(getApiError(err, 'Could not delete problem'))
    } finally {
      setBusy(false)
    }
  }

  const addCase = async (problem) => {
    const input = window.prompt('Test case input')
    if (input === null) return
    const expected = window.prompt('Expected output')
    if (expected === null) return
    setBusy(true)
    setError('')
    try {
      await addTestCase(problem.id, { input_data: input, expected_output: expected })
      setNotice('Test case added')
    } catch (err) {
      setError(getApiError(err, 'Could not add test case'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section>
      <h1 className="mb-5 text-2xl font-semibold">Admin</h1>
      <ErrorMessage message={error} />
      {notice && <div className="mb-4 rounded-md border border-emerald-900 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-300">{notice}</div>}

      <form onSubmit={create} className="mb-6 rounded-lg border border-zinc-800 p-4">
        <h2 className="mb-4 font-semibold">Create problem</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <input required placeholder="Title" value={createForm.title}
            onChange={(event) => setCreateForm({ ...createForm, title: event.target.value })}
            className="rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2" />
          <select value={createForm.difficulty}
            onChange={(event) => setCreateForm({ ...createForm, difficulty: event.target.value })}
            className="rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2">
            {['Easy', 'Medium', 'Hard'].map((difficulty) => <option key={difficulty}>{difficulty}</option>)}
          </select>
          <textarea placeholder={'Test cases, one per line: input|expected output'}
            value={createForm.testCases}
            onChange={(event) => setCreateForm({ ...createForm, testCases: event.target.value })}
            className="min-h-24 rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 md:col-span-2" />
        </div>
        <button disabled={busy} className="mt-3 rounded-md bg-violet-600 px-4 py-2 text-sm font-medium disabled:opacity-50">Create problem</button>
      </form>

      {loading ? <Loading /> : problems.length === 0 ? <EmptyState message="No problems available." /> : (
        <div className="overflow-x-auto rounded-lg border border-zinc-800">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="bg-zinc-900 text-zinc-400"><tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Difficulty</th><th className="px-4 py-3">Actions</th></tr></thead>
            <tbody>
              {problems.map((problem) => (
                <tr key={problem.id} className="border-t border-zinc-800">
                  <td className="px-4 py-3">{problem.title}</td>
                  <td className="px-4 py-3">{problem.difficulty}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button disabled={busy} onClick={() => edit(problem)} className="text-violet-400">Edit</button>
                      <button disabled={busy} onClick={() => addCase(problem)} className="text-zinc-300">Add case</button>
                      <button disabled={busy} onClick={() => remove(problem)} className="text-red-400">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
