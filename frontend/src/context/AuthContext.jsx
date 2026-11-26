import { createContext, useContext, useEffect, useState } from 'react'
import { getProfile, login as loginRequest, register as registerRequest } from '../api/auth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('access_token'))
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user'))
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(Boolean(token))

  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }

    let active = true
    getProfile()
      .then(({ data }) => {
        if (!active) return
        setUser(data)
        localStorage.setItem('user', JSON.stringify(data))
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [token])

  const login = async (username, password) => {
    const { data } = await loginRequest(username, password)
    localStorage.setItem('access_token', data.access_token)
    setToken(data.access_token)
    const profile = await getProfile()
    setUser(profile.data)
    localStorage.setItem('user', JSON.stringify(profile.data))
  }

  const register = async (payload) => {
    await registerRequest(payload)
  }

  const logout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ token, user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
