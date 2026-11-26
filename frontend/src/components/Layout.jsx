import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import Button from './Button'
import Icon from './Icon'
import { ErrorMessage } from './Feedback'

export default function Layout() {
  const { user, logout, profileError } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const links = [
    { to: '/problems', label: 'Problems', icon: 'problems' },
    { to: '/submissions', label: 'Submissions', icon: 'submissions' },
    ...(user?.role === 'admin' ? [{ to: '/admin', label: 'Admin', icon: 'admin' }] : []),
  ]

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
      isActive ? 'bg-panel-raised text-copy' : 'text-muted hover:bg-panel-raised/70 hover:text-copy'
    }`

  return (
    <div className="min-h-screen text-copy">
      <header className="sticky top-0 z-30 border-b border-line/80 bg-app/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-5 px-4 sm:px-6 lg:px-8">
          <Link to="/problems" className="flex shrink-0 items-center gap-2.5" aria-label="CodePlatform home">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-brand font-mono text-sm font-bold text-app">{"</>"}</span>
            <span className="text-sm font-semibold tracking-tight">CodePlatform</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            {links.map((link) => <NavItem key={link.to} {...link} linkClass={linkClass} />)}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <NavLink to="/profile" className={linkClass}>
              <span className="grid h-6 w-6 place-items-center rounded-full bg-panel-raised text-[11px] font-semibold text-brand">
                {user?.username?.slice(0, 1)?.toUpperCase() || 'U'}
              </span>
              <span className="max-w-28 truncate">{user?.username || 'Profile'}</span>
            </NavLink>
            <Button variant="ghost" size="sm" onClick={logout} className="ml-1" aria-label="Log out">
              <Icon name="logout" />
            </Button>
          </div>

          <Button
            variant="secondary"
            size="sm"
            className="md:hidden"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} />
          </Button>
        </div>
        {menuOpen && (
          <nav id="mobile-navigation" className="border-t border-line px-4 py-3 md:hidden" aria-label="Mobile navigation">
            {links.map((link) => <NavItem key={link.to} {...link} linkClass={linkClass} onNavigate={() => setMenuOpen(false)} />)}
            <NavLink to="/profile" onClick={() => setMenuOpen(false)} className={linkClass}>
              <Icon name="profile" /> {user?.username || 'Profile'}
            </NavLink>
            <Button variant="ghost" className="mt-1 w-full justify-start" onClick={logout}>
              <Icon name="logout" /> Log out
            </Button>
          </nav>
        )}
      </header>
      <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-[1440px] px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        {profileError && <div className="mb-5"><ErrorMessage message={profileError} /></div>}
        <Outlet />
      </main>
    </div>
  )
}

function NavItem({ to, label, icon, linkClass, onNavigate }) {
  return (
    <NavLink to={to} onClick={onNavigate} className={linkClass}>
      <Icon name={icon} />
      {label}
    </NavLink>
  )
}
