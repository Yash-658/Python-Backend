export function Loading() {
  return <div className="rounded-lg border border-zinc-800 p-8 text-center text-zinc-400">Loading...</div>
}

export function ErrorMessage({ message }) {
  if (!message) return null
  return <div className="rounded-md border border-red-900 bg-red-950/40 px-4 py-3 text-sm text-red-300">{message}</div>
}

export function EmptyState({ message }) {
  return <div className="rounded-lg border border-zinc-800 p-8 text-center text-zinc-400">{message}</div>
}
