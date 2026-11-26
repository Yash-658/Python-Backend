import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getApiError } from '../api/axios'
import { ErrorMessage } from '../components/Feedback'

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
    <AuthCard title="Sign in">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Username" value={form.username} onChange={(value) => setForm({ ...form, username: value })} />
        <Field label="Password" type="password" value={form.password} onChange={(value) => setForm({ ...form, password: value })} />
        <ErrorMessage message={error} />
        <button disabled={busy} className="w-full rounded-md bg-violet-600 px-4 py-2 font-medium hover:bg-violet-500 disabled:opacity-50">
          {busy ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-zinc-400">No account? <Link className="text-violet-400" to="/register">Register</Link></p>
    </AuthCard>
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
    <AuthCard title="Create account">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Username" value={form.username} onChange={(value) => setForm({ ...form, username: value })} />
        <Field label="Email" type="email" value={form.email} onChange={(value) => setForm({ ...form, email: value })} />
        <Field label="Password" type="password" value={form.password} onChange={(value) => setForm({ ...form, password: value })} />
        <ErrorMessage message={error} />
        <button disabled={busy} className="w-full rounded-md bg-violet-600 px-4 py-2 font-medium hover:bg-violet-500 disabled:opacity-50">
          {busy ? 'Creating...' : 'Register'}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-zinc-400">Already have an account? <Link className="text-violet-400" to="/login">Sign in</Link></p>
    </AuthCard>
  )
}

function AuthCard({ title, children }) {
  return (
    <div className="grid min-h-screen place-items-center bg-zinc-950 px-4 text-zinc-100">
      <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-900 p-6">
        <h1 className="mb-6 text-2xl font-semibold">{title}</h1>
        {children}
      </div>
    </div>
  )
}

function Field({ label, type = 'text', value, onChange }) {
  return (
    <label className="block text-sm text-zinc-300">
      {label}
      <input required type={type} value={value} onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 outline-none focus:border-violet-500" />
    </label>
  )
}
