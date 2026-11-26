import { useEffect, useRef, useState } from 'react'
import { getProfile, login as loginRequest, register as registerRequest } from '../api/auth'
import { getApiError } from '../api/axios'
import AuthContext from './auth-context'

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
  const [profileError, setProfileError] = useState('')
  const profileLoadedForToken = useRef(null)

  useEffect(() => {
    if (!token) return undefined
    if (profileLoadedForToken.current === token) {
      profileLoadedForToken.current = null
      return undefined
    }

    let active = true
    getProfile()
      .then(({ data }) => {
        if (!active) return
        setUser(data)
        setProfileError('')
        localStorage.setItem('user', JSON.stringify(data))
      })
      .catch((error) => {
        if (active) setProfileError(getApiError(error, 'Could not refresh account details'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [token])

  const login = async (username, password) => {
    const { data } = await loginRequest(username, password)
    localStorage.setItem('access_token', data.access_token)
    setProfileError('')
    setLoading(true)
    try {
      const profile = await getProfile()
      setUser(profile.data)
      localStorage.setItem('user', JSON.stringify(profile.data))
      profileLoadedForToken.current = data.access_token
      setToken(data.access_token)
    } catch (error) {
      localStorage.removeItem('access_token')
      setUser(null)
      setProfileError(getApiError(error, 'Could not load account details'))
      throw error
    } finally {
      setLoading(false)
    }
  }

  const register = async (payload) => {
    await registerRequest(payload)
  }

  const logout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
    setLoading(false)
    setProfileError('')
  }

  return (
    <AuthContext.Provider value={{ token, user, loading, profileError, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
