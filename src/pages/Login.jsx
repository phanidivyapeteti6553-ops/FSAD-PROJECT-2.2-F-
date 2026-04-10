import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'

export default function Login() {
  const [form, setForm] = useState({ email:'', password:'' })
  const [roleView, setRoleView] = useState('USER')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate  = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.email || !form.password) {
      toast.error('Email and password are required')
      return
    }

    setLoading(true)
    try {
      const { data } = await authAPI.login(form)
      login(data)

      if (roleView !== data.role) {
        toast('Signed in as ' + data.role + '. Redirecting to your workspace.')
      }

      toast.success(`Welcome back, ${data.name}!`)
      navigate(data.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <div className="auth-left">
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:36 }}>
          <div style={{
            width:48, height:48, borderRadius:14,
            background:'linear-gradient(135deg,#34d399,#6ee7b7)',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:24, fontWeight:900, color:'#064e3b',
          }}>N</div>
          <div>
            <div style={{ fontFamily:'Sora,sans-serif', fontSize:22, fontWeight:800 }}>NutriBalance</div>
            <div style={{ color:'var(--auth-muted)', fontSize:13 }}>Dietary Health Monitor</div>
          </div>
        </div>
        <h1 style={{ fontFamily:'Sora,sans-serif', fontSize:42, fontWeight:800, lineHeight:1.15, marginBottom:16 }}>
          Role-aware nutrition platform for proactive health.
        </h1>
        <p style={{ color:'var(--auth-muted)', fontSize:16, lineHeight:1.7, maxWidth:400 }}>
          Users track food intake and receive personalized plans. Admins monitor trends, manage recommendations, and improve intervention quality.
        </p>

        <div style={{ marginTop:28, display:'grid', gap:10 }}>
          <button
            type="button"
            onClick={() => setRoleView('USER')}
            className="auth-role-card"
            style={{ borderColor: roleView === 'USER' ? 'var(--mint-2)' : 'var(--auth-role-border)' }}
          >
            <strong>User Workspace</strong>
            <span>Log meals, track nutrient status, and follow diet recommendations.</span>
          </button>
          <button
            type="button"
            onClick={() => setRoleView('ADMIN')}
            className="auth-role-card"
            style={{ borderColor: roleView === 'ADMIN' ? 'var(--mint-2)' : 'var(--auth-role-border)' }}
          >
            <strong>Admin Workspace</strong>
            <span>Manage food catalog, users, alerts, and system-wide recommendations.</span>
          </button>
        </div>

        </div>

        <div className="auth-right">
          <div style={{ width:'100%', maxWidth:380 }}>
            <h2 style={{ fontFamily:'Sora,sans-serif', fontSize:26, fontWeight:800, color:'var(--auth-text)', marginBottom:6 }}>Sign in</h2>
          <p style={{ color:'var(--auth-muted)', fontSize:14, marginBottom:32 }}>
            Don't have an account? <Link to="/register" style={{ color:'#34d399', fontWeight:600 }}>Register</Link>
          </p>

            <div className="auth-role-chip">Signing into: {roleView === 'ADMIN' ? 'Admin Portal' : 'User Portal'}</div>

            <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:18 }}>
            <div>
              <label style={{ display:'block', color:'var(--auth-muted)', fontSize:13, fontWeight:600, marginBottom:6 }}>Email</label>
              <input className="input auth-input" type="email" placeholder="you@example.com"
                value={form.email} onChange={e => setForm({...form, email:e.target.value})}
                required />
            </div>
            <div>
              <label style={{ display:'block', color:'var(--auth-muted)', fontSize:13, fontWeight:600, marginBottom:6 }}>Password</label>
              <input className="input auth-input" type="password" placeholder="••••••••"
                value={form.password} onChange={e => setForm({...form, password:e.target.value})}
                required />
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}
              style={{ marginTop:4, justifyContent:'center', padding:'12px', fontSize:15,
                background: loading ? '#ccc' : 'linear-gradient(135deg,#34d399,#059669)',
                color:'#064e3b', fontWeight:700 }}>
              {loading ? 'Signing in...' : 'Sign In ->'}
            </button>
            </form>

          </div>
        </div>
      </div>
    </div>
  )
}
