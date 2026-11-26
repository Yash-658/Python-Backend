import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Layout from './components/Layout'
import { ProtectedRoute, AdminRoute } from './components/RouteGuards'
import { Login, Register } from './pages/Auth'
import Problems from './pages/Problems'
import ProblemDetails from './pages/ProblemDetails'
import Submissions from './pages/Submissions'
import Profile from './pages/Profile'
import Admin from './pages/Admin'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/problems" element={<Problems />} />
              <Route path="/problems/:problemId" element={<ProblemDetails />} />
              <Route path="/submissions" element={<Submissions />} />
              <Route path="/profile" element={<Profile />} />
              <Route element={<AdminRoute />}>
                <Route path="/admin" element={<Admin />} />
              </Route>
            </Route>
          </Route>
          <Route path="/" element={<Navigate to="/problems" replace />} />
          <Route path="*" element={<Navigate to="/problems" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
