export function Loading() {
  return (
    <div className="flex items-center justify-center gap-3 rounded-lg border border-line bg-panel p-10 text-sm text-muted" role="status">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand/25 border-t-brand" />
      Loading
    </div>
  )
}

export function ErrorMessage({ message }) {
  if (!message) return null
  return (
    <div className="flex gap-3 rounded-md border border-bad/25 bg-bad/10 px-4 py-3 text-sm text-bad" role="alert">
      <span aria-hidden="true">!</span>
      <span className="whitespace-pre-wrap break-words">{message}</span>
    </div>
  )
}

export function EmptyState({ message }) {
  return (
    <div className="rounded-lg border border-dashed border-line bg-panel/60 px-6 py-12 text-center text-sm text-muted">
      {message}
    </div>
  )
}
