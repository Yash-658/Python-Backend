import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import { getApiError } from '../api/axios'
import { ErrorMessage } from '../components/Feedback'
import Button from '../components/Button'
import { FormField, Input } from '../components/FormControls'
import { Badge } from '../components/Surface'

export function Login() {
  const { token, login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (token) return <Navigate to="/problems" replace />

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await login(form.username, form.password)
      navigate('/problems', { replace: true })
    } catch (err) {
      setError(getApiError(err, 'Login failed'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to pick up where you left off."
      footer={<>New to the platform? <Link className="font-medium text-brand hover:text-copy" to="/register">Create an account</Link></>}
    >
      <form onSubmit={submit} className="space-y-5">
        <FormField id="username" label="Username" required>
          <Input id="username" autoComplete="username" required value={form.username}
            onChange={(event) => setForm({ ...form, username: event.target.value })} />
        </FormField>
        <FormField id="password" label="Password" required>
          <Input id="password" type="password" autoComplete="current-password" required value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })} />
        </FormField>
        <ErrorMessage message={error} />
        <Button type="submit" disabled={busy} className="w-full">
          {busy ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </AuthShell>
  )
}

export function Register() {
  const { token, register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (token) return <Navigate to="/problems" replace />

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await register(form)
      navigate('/login', { replace: true })
    } catch (err) {
      setError(getApiError(err, 'Registration failed'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="A focused space to practice, submit, and track your solutions."
      footer={<>Already registered? <Link className="font-medium text-brand hover:text-copy" to="/login">Sign in</Link></>}
    >
      <form onSubmit={submit} className="space-y-5">
        <FormField id="register-username" label="Username" required>
          <Input id="register-username" autoComplete="username" required value={form.username}
            onChange={(event) => setForm({ ...form, username: event.target.value })} />
        </FormField>
        <FormField id="register-email" label="Email address" required>
          <Input id="register-email" type="email" autoComplete="email" required value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })} />
        </FormField>
        <FormField id="register-password" label="Password" required>
          <Input id="register-password" type="password" autoComplete="new-password" required value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })} />
        </FormField>
        <ErrorMessage message={error} />
        <Button type="submit" disabled={busy} className="w-full">
          {busy ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </AuthShell>
  )
}

function AuthShell({ title, subtitle, footer, children }) {
  return (
    <div className="grid min-h-screen bg-app lg:grid-cols-[1.05fr_0.95fr]">
      <aside className="relative hidden overflow-hidden border-r border-line px-12 py-10 lg:flex lg:flex-col lg:justify-between xl:px-20">
        <Link to="/login" className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-copy">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-brand font-mono text-sm font-bold text-app">{"</>"}</span>
          CodePlatform
        </Link>
        <div className="relative z-10 max-w-xl py-16">
          <Badge tone="brand">Focused practice</Badge>
          <h2 className="mt-6 text-4xl font-semibold leading-tight tracking-tight text-copy xl:text-5xl">
            Make your next solution your best one.
          </h2>
          <p className="mt-5 max-w-md text-base leading-7 text-muted">
            Work through coding problems, submit Python solutions, and follow your judging results.
          </p>
        </div>
        <p className="text-xs text-subtle">A simple workspace for learning by solving.</p>
        <div className="pointer-events-none absolute -right-36 top-1/3 h-96 w-96 rounded-full border border-brand/10" />
        <div className="pointer-events-none absolute -right-24 top-[37%] h-72 w-72 rounded-full border border-brand/10" />
      </aside>
      <main className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-[410px]">
          <Link to="/login" className="mb-10 flex items-center gap-2.5 text-sm font-semibold tracking-tight text-copy lg:hidden">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-brand font-mono text-sm font-bold text-app">{"</>"}</span>
            CodePlatform
          </Link>
          <div className="mb-8">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand">Your workspace</p>
            <h1 className="text-2xl font-semibold tracking-tight text-copy">{title}</h1>
            <p className="mt-2 text-sm leading-6 text-muted">{subtitle}</p>
          </div>
          {children}
          <p className="mt-7 text-center text-sm text-muted">{footer}</p>
        </div>
      </main>
    </div>
  )
}
