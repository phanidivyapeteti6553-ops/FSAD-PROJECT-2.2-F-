import { useState, useEffect } from 'react'
import { userAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import { User, Save, Activity } from 'lucide-react'

export default function Profile() {
  const { user: authUser } = useAuth()
  const [profile, setProfile] = useState(null)
  const [form,    setForm]    = useState({})
  const [saving,  setSaving]  = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    userAPI.getProfile()
      .then(r => { setProfile(r.data); setForm(r.data) })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false))
  }, [])

  const set = (k,v) => setForm(f => ({...f,[k]:v}))

  const bmi = form.weight && form.height
    ? (form.weight / Math.pow(form.height/100, 2)).toFixed(1)
    : null

  const bmiLabel = bmi
    ? bmi < 18.5 ? { label:'Underweight', color:'#3b82f6' }
    : bmi < 25   ? { label:'Normal',      color:'#22c55e' }
    : bmi < 30   ? { label:'Overweight',  color:'#f97316' }
    :               { label:'Obese',       color:'#ef4444' }
    : null

  const handleSave = async () => {
    setSaving(true)
    try {
      await userAPI.updateProfile({
        name:   form.name,
        age:    form.age    ? +form.age    : null,
        gender: form.gender || null,
        weight: form.weight ? +form.weight : null,
        height: form.height ? +form.height : null,
      })
      toast.success('Profile updated!')
    } catch { toast.error('Failed to update profile') }
    finally { setSaving(false) }
  }

  const inputStyle = { width:'100%', padding:'10px 14px', borderRadius:8, border:'1.5px solid #e5e7eb', fontSize:14, outline:'none', fontFamily:'inherit', boxSizing:'border-box' }
  const labelStyle = { display:'block', fontSize:13, fontWeight:600, color:'#374151', marginBottom:6 }

  if (loading) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'60vh',color:'#064e3b',fontFamily:'Sora,sans-serif'}}>Loading…</div>

  return (
    <div style={{display:'flex',flexDirection:'column',gap:24,maxWidth:720}} className="fade-up">
      <div>
        <h1 style={{fontFamily:'Sora,sans-serif',fontSize:26,fontWeight:800,color:'#064e3b'}}>My Profile</h1>
        <p style={{color:'#6b7280',fontSize:14,marginTop:3}}>Manage your personal health information.</p>
      </div>

      {/* Avatar + summary */}
      <div className="card" style={{display:'flex',alignItems:'center',gap:20,padding:24}}>
        <div style={{
          width:72,height:72,borderRadius:'50%',
          background:'linear-gradient(135deg,#34d399,#059669)',
          display:'flex',alignItems:'center',justifyContent:'center',
          fontSize:28,fontWeight:800,color:'#fff',flexShrink:0,
        }}>{form.name?.[0]?.toUpperCase()}</div>
        <div style={{flex:1}}>
          <div style={{fontFamily:'Sora,sans-serif',fontWeight:800,fontSize:20,color:'#064e3b'}}>{form.name}</div>
          <div style={{color:'#6b7280',fontSize:13,marginTop:2}}>{form.email}</div>
          <div style={{display:'flex',gap:12,marginTop:10}}>
            {form.age    && <span className="badge badge-green">Age: {form.age}</span>}
            {form.gender && <span className="badge badge-green">{form.gender}</span>}
            {bmi && <span style={{...{},background:`${bmiLabel.color}15`,color:bmiLabel.color,borderRadius:99,padding:'3px 10px',fontSize:11,fontWeight:700}}>BMI {bmi} — {bmiLabel.label}</span>}
          </div>
        </div>
        {bmi && (
          <div style={{textAlign:'center',padding:'12px 20px',background:'#f0fdf4',borderRadius:12,border:'1px solid #bbf7d0'}}>
            <Activity size={20} color="#064e3b" style={{marginBottom:4}}/>
            <div style={{fontFamily:'Sora,sans-serif',fontWeight:800,fontSize:22,color:bmiLabel.color}}>{bmi}</div>
            <div style={{fontSize:11,color:'#6b7280',fontWeight:600}}>BMI</div>
          </div>
        )}
      </div>

      {/* Form */}
      <div className="card">
        <h3 style={{fontFamily:'Sora,sans-serif',fontWeight:700,fontSize:16,color:'#064e3b',marginBottom:20}}>Personal Information</h3>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:18}}>
          <div>
            <label style={labelStyle}>Full Name</label>
            <input style={inputStyle} value={form.name||''} onChange={e=>set('name',e.target.value)}/>
          </div>
          <div>
            <label style={labelStyle}>Email</label>
            <input style={{...inputStyle,background:'#f9fafb',color:'#9ca3af'}} value={form.email||''} disabled/>
          </div>
          <div>
            <label style={labelStyle}>Age</label>
            <input style={inputStyle} type="number" value={form.age||''} onChange={e=>set('age',e.target.value)} placeholder="e.g. 16"/>
          </div>
          <div>
            <label style={labelStyle}>Gender</label>
            <select style={inputStyle} value={form.gender||''} onChange={e=>set('gender',e.target.value)}>
              <option value="">Select gender</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Weight (kg)</label>
            <input style={inputStyle} type="number" value={form.weight||''} onChange={e=>set('weight',e.target.value)} placeholder="e.g. 60"/>
          </div>
          <div>
            <label style={labelStyle}>Height (cm)</label>
            <input style={inputStyle} type="number" value={form.height||''} onChange={e=>set('height',e.target.value)} placeholder="e.g. 165"/>
          </div>
        </div>

        <button className="btn btn-primary" onClick={handleSave} disabled={saving}
          style={{marginTop:22,display:'flex',alignItems:'center',gap:8,opacity:saving?.7:1}}>
          <Save size={16}/> {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>

      {/* Health metrics */}
      {(form.weight && form.height) && (
        <div className="card">
          <h3 style={{fontFamily:'Sora,sans-serif',fontWeight:700,fontSize:16,color:'#064e3b',marginBottom:16}}>Health Metrics</h3>
          <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16}}>
            {[
              { label:'BMI',             val:bmi,  unit:'kg/m²',  note:bmiLabel?.label, color:bmiLabel?.color },
              { label:'Ideal Weight',    val:`${Math.round(22*Math.pow(form.height/100,2))}–${Math.round(25*Math.pow(form.height/100,2))}`, unit:'kg', note:'Based on height', color:'#064e3b' },
              { label:'Daily Cal. Need', val:form.age&&form.weight&&form.height
                  ? Math.round(form.gender==='FEMALE'
                    ? 655+(9.6*form.weight)+(1.8*form.height)-(4.7*(form.age||16))
                    : 66+(13.7*form.weight)+(5*form.height)-(6.8*(form.age||16)))
                  : '—',
                unit:'kcal', note:'Basal metabolic rate', color:'#f97316' },
            ].map((m,i) => (
              <div key={i} style={{background:'#f9fafb',borderRadius:12,padding:16,border:'1px solid #e5e7eb'}}>
                <div style={{fontSize:11,fontWeight:700,color:'#9ca3af',textTransform:'uppercase',letterSpacing:.5,marginBottom:6}}>{m.label}</div>
                <div style={{fontFamily:'Sora,sans-serif',fontWeight:800,fontSize:22,color:m.color}}>{m.val} <span style={{fontSize:12,fontWeight:400,color:'#9ca3af'}}>{m.unit}</span></div>
                <div style={{fontSize:12,color:'#6b7280',marginTop:4}}>{m.note}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
