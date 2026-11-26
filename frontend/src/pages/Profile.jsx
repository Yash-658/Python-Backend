import useAuth from '../hooks/useAuth'
import { Badge, Card, PageHeader } from '../components/Surface'
import Icon from '../components/Icon'

export default function Profile() {
  const { user } = useAuth()

  return (
    <section className="max-w-3xl">
      <PageHeader eyebrow="Account" title="Your profile" description="Your account details and platform role." />
      <Card className="overflow-hidden">
        <div className="flex items-center gap-4 border-b border-line p-5 sm:p-7">
          <div className="grid h-14 w-14 place-items-center rounded-lg border border-brand/20 bg-brand/10 text-xl font-semibold text-brand">
            {user?.username?.slice(0, 1)?.toUpperCase() || <Icon name="profile" className="h-6 w-6" />}
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold text-copy">{user?.username || 'Account'}</h2>
            <p className="mt-1 truncate text-sm text-muted">{user?.email || 'Email not available'}</p>
          </div>
          {user?.role && <Badge tone={user.role === 'admin' ? 'brand' : 'neutral'} className="ml-auto capitalize">{user.role}</Badge>}
        </div>
        <dl className="divide-y divide-line px-5 sm:px-7">
          <Item label="Username" value={user?.username} />
          <Item label="Email address" value={user?.email} />
          <Item label="Role" value={user?.role} />
        </dl>
      </Card>
    </section>
  )
}

function Item({ label, value }) {
  return (
    <div className="flex flex-col gap-1 py-4 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <dt className="text-muted">{label}</dt>
      <dd className="break-all font-medium text-copy">{value || 'Not available'}</dd>
    </div>
  )
}
