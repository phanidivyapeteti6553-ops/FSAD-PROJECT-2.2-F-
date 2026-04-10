import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]   = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedToken = localStorage.getItem('nb_token')
    const storedUser  = localStorage.getItem('nb_user')
    if (storedToken && storedUser) {
      setToken(storedToken)
      setUser(JSON.parse(storedUser))
    }
    setLoading(false)
  }, [])

  const login = (authData) => {
    setToken(authData.token)
    setUser({ id: authData.id, name: authData.name, role: authData.role })
    localStorage.setItem('nb_token', authData.token)
    localStorage.setItem('nb_user', JSON.stringify({ id: authData.id, name: authData.name, role: authData.role }))
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    localStorage.removeItem('nb_token')
    localStorage.removeItem('nb_user')
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading, isAdmin: user?.role === 'ADMIN' }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
