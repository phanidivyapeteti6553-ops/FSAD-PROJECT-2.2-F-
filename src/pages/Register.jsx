import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'

export default function Register() {
  const [form, setForm] = useState({ name:'', email:'', password:'', age:'', gender:'', weight:'', height:'' })
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate  = useNavigate()

  const set = (k,v) => setForm(f => ({...f, [k]:v}))

  const ageNumber = form.age ? Number(form.age) : null
  const weightNumber = form.weight ? Number(form.weight) : null
  const heightNumber = form.height ? Number(form.height) : null

  const ageGroup = (() => {
    if (!ageNumber) return 'Pending profile'
    if (ageNumber < 13) return 'Child monitoring profile'
    if (ageNumber <= 18) return 'Adolescent monitoring profile'
    return 'Adult monitoring profile'
  })()

  const bmiPreview = (() => {
    if (!weightNumber || !heightNumber) return null
    const heightM = heightNumber / 100
    if (heightM <= 0) return null
    return (weightNumber / (heightM * heightM)).toFixed(1)
  })()

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (form.password.length < 8) {
      toast.error('Password must be at least 8 characters')
      return
    }

    if (!/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      toast.error('Password must include letters and numbers')
      return
    }

    if (ageNumber && (ageNumber < 5 || ageNumber > 100)) {
      toast.error('Age must be between 5 and 100')
      return
    }

    if (weightNumber && (weightNumber < 10 || weightNumber > 300)) {
      toast.error('Weight must be between 10kg and 300kg')
      return
    }

    if (heightNumber && (heightNumber < 50 || heightNumber > 250)) {
      toast.error('Height must be between 50cm and 250cm')
      return
    }

    setLoading(true)
    try {
      const payload = { ...form, age: form.age ? +form.age : null, weight: form.weight ? +form.weight : null, height: form.height ? +form.height : null }
      const { data } = await authAPI.register(payload)
      login(data)
      toast.success('Account created! Welcome to NutriBalance')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally { setLoading(false) }
  }

  const label = (text) => <label style={{ display:'block', color:'var(--auth-muted)', fontSize:13, fontWeight:600, marginBottom:5 }}>{text}</label>

  return (
    <div className="auth-page" style={{ padding:24 }}>
      <div className="auth-shell" style={{ width:'100%', maxWidth:1100 }}>
        <div className="auth-left">
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:24 }}>
          <div style={{
            width:52, height:52, borderRadius:14,
            background:'linear-gradient(135deg,#34d399,#6ee7b7)',
            display:'inline-flex', alignItems:'center', justifyContent:'center',
            fontSize:26, fontWeight:900, color:'#064e3b', marginBottom:12,
          }}>N</div>
            <div>
              <h2 style={{ fontFamily:'Sora,sans-serif', fontSize:24, fontWeight:800, color:'var(--auth-text)' }}>Create User Account</h2>
              <p style={{ color:'var(--auth-muted)', fontSize:14, marginTop:4 }}>For nutrition tracking and personalized recommendations</p>
            </div>
          </div>

          <div className="auth-role-card" style={{ marginBottom:12 }}>
            <strong>Role policy</strong>
            <span>New registrations are created as USER accounts. ADMIN access is restricted to system owners.</span>
          </div>

          <div className="auth-role-card">
            <strong>Projected monitoring profile</strong>
            <span>{ageGroup}</span>
            {bmiPreview && <span>Estimated BMI from your inputs: {bmiPreview}</span>}
          </div>

          <div style={{ marginTop:14, color:'var(--auth-muted)', fontSize:13, lineHeight:1.6 }}>
            Your profile helps the system detect deficiency risk early and generate meal guidance based on age and physical data.
          </div>
        </div>

        <div className="auth-right">
          <p style={{ color:'var(--auth-muted)', fontSize:14, marginBottom:18 }}>
            Already registered? <Link to="/login" style={{ color:'#34d399', fontWeight:600 }}>Sign in</Link>
          </p>

          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:16 }}>
            <div className="auth-grid-two">
              <div>{label('Full Name')}<input className="input auth-input" placeholder="Sadik" value={form.name} onChange={e=>set('name',e.target.value)} required /></div>
              <div>{label('Email')}<input className="input auth-input" type="email" placeholder="you@example.com" value={form.email} onChange={e=>set('email',e.target.value)} required /></div>
            </div>

            <div>{label('Password')}<input className="input auth-input" type="password" placeholder="At least 8 characters, letters and numbers" value={form.password} onChange={e=>set('password',e.target.value)} required /></div>

            <div className="auth-grid-three">
              <div>{label('Age')}
                <input className="input auth-input" type="number" min="5" max="100" placeholder="16" value={form.age} onChange={e=>set('age',e.target.value)} />
              </div>
              <div>{label('Weight (kg)')}
                <input className="input auth-input" type="number" min="10" max="300" placeholder="55" value={form.weight} onChange={e=>set('weight',e.target.value)} />
              </div>
              <div>{label('Height (cm)')}
                <input className="input auth-input" type="number" min="50" max="250" placeholder="165" value={form.height} onChange={e=>set('height',e.target.value)} />
              </div>
            </div>

            <div>{label('Gender')}
              <select className="input auth-input" value={form.gender} onChange={e=>set('gender',e.target.value)}>
                <option value="">Select gender</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <button type="submit" className="btn" disabled={loading}
              style={{ justifyContent:'center', padding:'13px', fontSize:15, marginTop:4,
                background:'linear-gradient(135deg,#34d399,#059669)', color:'#064e3b', fontWeight:700, border:'none', borderRadius:10 }}>
              {loading ? 'Creating account...' : 'Create Account ->'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
