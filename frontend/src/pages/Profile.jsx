import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { user } = useAuth()
  return (
    <section className="max-w-xl">
      <h1 className="mb-5 text-2xl font-semibold">Profile</h1>
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-5">
        <dl className="space-y-4 text-sm">
          <Item label="Username" value={user?.username} />
          <Item label="Email" value={user?.email} />
          <Item label="Role" value={user?.role} />
        </dl>
      </div>
    </section>
  )
}

function Item({ label, value }) {
  return (
    <div className="flex justify-between gap-4 border-b border-zinc-800 pb-3 last:border-0">
      <dt className="text-zinc-400">{label}</dt><dd>{value || '-'}</dd>
    </div>
  )
}
