import { Badge, Card } from './Surface'

export default function ProblemStatement({ problem }) {
  const tone = ({ easy: 'success', medium: 'warning', hard: 'danger' })[problem.difficulty?.toLowerCase()] || 'neutral'

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-subtle">Problem #{problem.id}</p>
          <h2 className="mt-1 text-base font-semibold text-copy">Description</h2>
        </div>
        <Badge tone={tone} className="capitalize">{problem.difficulty || 'Unspecified'}</Badge>
      </div>
      <div className="space-y-5 p-5">
        <div>
          <h3 className="text-sm font-semibold text-copy">{problem.title}</h3>
          <p className="mt-2 text-sm leading-6 text-muted">
            A problem statement, examples, and constraints are not included in the problem details returned by the backend.
          </p>
        </div>
        <div className="rounded-md border border-line bg-app/70 p-4">
          <p className="text-xs font-semibold text-copy">Problem details unavailable</p>
          <p className="mt-1 text-xs leading-5 text-subtle">
            Ask an administrator to add the statement to the platform. Hidden judge test cases are not shown here.
          </p>
        </div>
      </div>
    </Card>
  )
}
