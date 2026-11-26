import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Layout() {
  const { user, logout } = useAuth()
  const linkClass = ({ isActive }) =>
    `rounded-md px-3 py-2 text-sm ${isActive ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'}`

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 bg-zinc-950/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <Link to="/problems" className="font-semibold">CodePlatform</Link>
          <nav className="flex items-center gap-1">
            <NavLink to="/problems" className={linkClass}>Problems</NavLink>
            <NavLink to="/submissions" className={linkClass}>Submissions</NavLink>
            {user?.role === 'admin' && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}
            <NavLink to="/profile" className={linkClass}>Profile</NavLink>
            <button onClick={logout} className="ml-2 rounded-md border border-zinc-700 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800">
              Logout
            </button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6"><Outlet /></main>
    </div>
  )
}
