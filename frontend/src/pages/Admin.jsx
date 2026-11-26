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
import Button from '../components/Button'
import Dialog from '../components/Dialog'
import { FormField, Input, Select, Textarea } from '../components/FormControls'
import Icon from '../components/Icon'
import { Badge, Card, PageHeader } from '../components/Surface'

export default function Admin() {
  const [problems, setProblems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [dialog, setDialog] = useState(null)
  const [form, setForm] = useState({ title: '', difficulty: 'Easy', testCases: '', inputData: '', expectedOutput: '' })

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

  const openDialog = (type, problem = null) => {
    setError('')
    setDialog({ type, problem })
    setForm({
      title: problem?.title || '',
      difficulty: problem?.difficulty || 'Easy',
      testCases: '',
      inputData: '',
      expectedOutput: '',
    })
  }

  const closeDialog = () => {
    if (!busy) setDialog(null)
  }

  const submitDialog = async (event) => {
    event.preventDefault()
    if (!dialog) return
    setBusy(true)
    setError('')
    try {
      if (dialog.type === 'create') {
        const testCases = form.testCases
          .split('\n')
          .filter((line) => line.trim())
          .map((line) => {
            const separator = line.indexOf('|')
            return separator >= 0
              ? { input_data: line.slice(0, separator).trim(), expected_output: line.slice(separator + 1).trim() }
              : null
          })
          .filter(Boolean)
        await createProblem({ title: form.title, difficulty: form.difficulty, test_cases: testCases })
        setNotice('Problem created')
      } else if (dialog.type === 'edit') {
        await updateProblem(dialog.problem.id, { title: form.title, difficulty: form.difficulty })
        setNotice('Problem updated')
      } else if (dialog.type === 'test-case') {
        await addTestCase(dialog.problem.id, {
          input_data: form.inputData,
          expected_output: form.expectedOutput,
        })
        setNotice('Test case added')
      } else {
        return
      }
      setDialog(null)
      await refresh()
    } catch (err) {
      setError(getApiError(err, `Could not ${dialog.type.replace('-', ' ')}`))
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    if (!dialog?.problem) return
    setBusy(true)
    setNotice('')
    setError('')
    try {
      await deleteProblem(dialog.problem.id)
      setNotice('Problem deleted')
      setDialog(null)
      await refresh()
    } catch (err) {
      setError(getApiError(err, 'Could not delete problem'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section>
      <PageHeader
        eyebrow="Administration"
        title="Problem management"
        description="Create and maintain the problems and test cases used by the judge."
        actions={<Button onClick={() => openDialog('create')}><Icon name="plus" /> New problem</Button>}
      />
      {error && <div className="mb-4"><ErrorMessage message={error} /></div>}
      {notice && <div className="mb-4 rounded-md border border-good/25 bg-good/10 px-4 py-3 text-sm text-good" role="status">{notice}</div>}

      {loading ? <Loading /> : problems.length === 0 ? (
        <EmptyState message="No problems are available. Create one to get started." />
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {problems.map((problem) => (
              <ProblemCard key={problem.id} problem={problem} busy={busy} onAction={openDialog} />
            ))}
          </div>
          <Card className="hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-panel-raised/60 text-[11px] font-semibold uppercase tracking-[0.12em] text-subtle">
                  <tr><th className="px-5 py-3">Problem</th><th className="px-5 py-3">Difficulty</th><th className="px-5 py-3 text-right">Actions</th></tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {problems.map((problem) => (
                    <tr key={problem.id} className="transition-colors hover:bg-panel-raised/40">
                      <td className="px-5 py-4">
                        <span className="font-medium text-copy">{problem.title}</span>
                        <span className="mt-1 block font-mono text-xs text-subtle">Problem #{problem.id}</span>
                      </td>
                      <td className="px-5 py-4"><DifficultyBadge difficulty={problem.difficulty} /></td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1">
                          <ActionButton icon="edit" label="Edit problem" onClick={() => openDialog('edit', problem)} disabled={busy} />
                          <ActionButton icon="test" label="Add test case" onClick={() => openDialog('test-case', problem)} disabled={busy} />
                          <ActionButton icon="trash" label="Delete problem" onClick={() => openDialog('delete', problem)} disabled={busy} tone="danger" />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      <Dialog
        open={Boolean(dialog)}
        title={dialogTitle(dialog)}
        description={dialogDescription(dialog)}
        onClose={closeDialog}
        actions={dialog?.type === 'delete'
          ? <>
              <Button variant="secondary" onClick={closeDialog} disabled={busy}>Cancel</Button>
              <Button variant="danger" onClick={remove} disabled={busy}>{busy ? 'Deleting…' : 'Delete problem'}</Button>
            </>
          : dialog && <>
              <Button variant="secondary" onClick={closeDialog} disabled={busy}>Cancel</Button>
              <Button type="submit" form="admin-dialog-form" disabled={busy}>
                {busy ? 'Saving…' : dialog.type === 'create' ? 'Create problem' : dialog.type === 'edit' ? 'Save changes' : 'Add test case'}
              </Button>
            </>}
      >
        {error && <div className="mb-4"><ErrorMessage message={error} /></div>}
        {dialog && dialog.type !== 'delete' && (
          <form id="admin-dialog-form" onSubmit={submitDialog} className="space-y-4">
            {dialog.type === 'create' || dialog.type === 'edit' ? (
              <>
                <FormField id="problem-title" label="Title" required>
                  <Input id="problem-title" required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
                </FormField>
                <FormField id="problem-difficulty" label="Difficulty" required>
                  <Select id="problem-difficulty" value={form.difficulty} onChange={(event) => setForm({ ...form, difficulty: event.target.value })}>
                    {['Easy', 'Medium', 'Hard'].map((difficulty) => <option key={difficulty}>{difficulty}</option>)}
                  </Select>
                </FormField>
                {dialog.type === 'create' && (
                  <FormField id="problem-test-cases" label="Test cases" hint="One per line, formatted as input | expected output. Leave blank to add cases later.">
                    <Textarea id="problem-test-cases" value={form.testCases} onChange={(event) => setForm({ ...form, testCases: event.target.value })} />
                  </FormField>
                )}
              </>
            ) : (
              <>
                <FormField id="test-case-input" label="Input" required hint="Enter exactly what the submitted program receives on standard input.">
                  <Textarea id="test-case-input" required value={form.inputData} onChange={(event) => setForm({ ...form, inputData: event.target.value })} />
                </FormField>
                <FormField id="test-case-output" label="Expected output" required>
                  <Textarea id="test-case-output" required value={form.expectedOutput} onChange={(event) => setForm({ ...form, expectedOutput: event.target.value })} />
                </FormField>
              </>
            )}
          </form>
        )}
        {dialog?.type === 'delete' && (
          <p className="text-sm leading-6 text-muted">
            Delete <span className="font-semibold text-copy">{dialog.problem.title}</span>? This action cannot be undone.
          </p>
        )}
      </Dialog>
    </section>
  )
}

function ActionButton({ icon, label, onClick, disabled, tone }) {
  return (
    <Button variant={tone === 'danger' ? 'danger' : 'ghost'} size="sm" onClick={onClick} disabled={disabled} aria-label={label} title={label}>
      <Icon name={icon} />
    </Button>
  )
}

function DifficultyBadge({ difficulty }) {
  const tone = ({ easy: 'success', medium: 'warning', hard: 'danger' })[difficulty?.toLowerCase()] || 'neutral'
  return <Badge tone={tone} className="capitalize">{difficulty || 'Unspecified'}</Badge>
}

function ProblemCard({ problem, busy, onAction }) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-copy">{problem.title}</h2>
          <p className="mt-1 font-mono text-xs text-subtle">Problem #{problem.id}</p>
        </div>
        <DifficultyBadge difficulty={problem.difficulty} />
      </div>
      <div className="mt-4 flex gap-2 border-t border-line pt-3">
        <Button variant="secondary" size="sm" onClick={() => onAction('edit', problem)} disabled={busy}><Icon name="edit" /> Edit</Button>
        <Button variant="secondary" size="sm" onClick={() => onAction('test-case', problem)} disabled={busy}><Icon name="test" /> Add case</Button>
        <Button variant="danger" size="sm" onClick={() => onAction('delete', problem)} disabled={busy} aria-label="Delete problem"><Icon name="trash" /></Button>
      </div>
    </Card>
  )
}

function dialogTitle(dialog) {
  if (dialog?.type === 'create') return 'Create problem'
  if (dialog?.type === 'edit') return 'Edit problem'
  if (dialog?.type === 'test-case') return 'Add test case'
  if (dialog?.type === 'delete') return 'Delete problem'
  return ''
}

function dialogDescription(dialog) {
  if (dialog?.type === 'create') return 'Add a problem and its initial judge test cases.'
  if (dialog?.type === 'edit') return `Update ${dialog.problem.title}.`
  if (dialog?.type === 'test-case') return `Add a judge test case to ${dialog.problem.title}.`
  return ''
}
