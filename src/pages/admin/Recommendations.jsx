import { useState, useEffect } from 'react'
import { adminAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { Plus, Trash2, X, BookOpen } from 'lucide-react'

const EMPTY = { title:'', content:'', targetAgeGroup:'', nutrientFocus:'', targetUserId: '' }
const AGE_GROUPS = ['Children (5–12)','Adolescents (13–18)','Adults (19–30)','Adults (30+)','All Ages']
const NUTRIENTS  = ['Iron','Calcium','Vitamin D','Vitamin C','Protein','Zinc','Fiber','Calories']

export default function Recommendations() {
  const [recs,   setRecs]   = useState([])
  const [modal,  setModal]  = useState(false)
  const [form,   setForm]   = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState('')

  const [users, setUsers]   = useState([])

  useEffect(() => { 
    load()
    adminAPI.getUsers()
      .then(u => setUsers(u.data))
      .catch(() => setLoadError('Unable to load users for recommendations.'))
  }, [])

  const load = () => {
    setLoadError('')
    return adminAPI.getRecommendations()
      .then(r => setRecs(Array.isArray(r.data) ? r.data : []))
      .catch(() => {
        setRecs([])
        setLoadError('Unable to load recommendations. Please check backend and refresh.')
      })
  }
  const set  = (k,v) => setForm(f=>({...f,[k]:v}))

  const handleSave = async () => {
    if (!form.title?.trim() || !form.content?.trim()) return toast.error('Title and content required')
    setSaving(true)
    try {
      const payload = { ...form };
      if (form.targetUserId) {
        payload.targetUser = { id: parseInt(form.targetUserId, 10) };
      }
      delete payload.targetUserId;
      await adminAPI.createRec(payload)
      toast.success('Recommendation added!')
      setModal(false); setForm(EMPTY); load()
    } catch { toast.error('Failed to save') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this recommendation?')) return
    try { await adminAPI.deleteRec(id); toast.success('Deleted'); load() }
    catch { toast.error('Failed to delete') }
  }

  const inputStyle = { width:'100%', padding:'9px 13px', borderRadius:8, border:'1.5px solid #e5e7eb', fontSize:14, outline:'none', fontFamily:'inherit', boxSizing:'border-box' }
  const labelStyle = { display:'block', fontSize:13, fontWeight:600, color:'#374151', marginBottom:6 }

  return (
    <div style={{display:'flex',flexDirection:'column',gap:20}} className="fade-up">
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <div>
          <h1 style={{fontFamily:'Sora,sans-serif',fontSize:26,fontWeight:800,color:'#064e3b'}}>Dietary Recommendations</h1>
          <p style={{color:'#6b7280',fontSize:14,marginTop:3}}>Manage intervention tips shown to users.</p>
          {loadError && <p style={{color:'#b45309',fontSize:13,marginTop:8}}>{loadError}</p>}
        </div>
        <button className="btn btn-primary" onClick={()=>{setForm(EMPTY);setModal(true)}}><Plus size={16}/> Add Recommendation</button>
      </div>

      {recs.length === 0 ? (
        <div className="card" style={{textAlign:'center',padding:56,border:'2px dashed #bbf7d0'}}>
          <BookOpen size={40} color="#bbf7d0" style={{marginBottom:12}}/>
          <div style={{fontFamily:'Sora,sans-serif',fontWeight:700,fontSize:18,color:'#064e3b',marginBottom:8}}>No Recommendations Yet</div>
          <p style={{color:'#6b7280',marginBottom:20,fontSize:14}}>Add dietary recommendations to guide users with detected deficiencies.</p>
          <button className="btn btn-primary" onClick={()=>{setForm(EMPTY);setModal(true)}}><Plus size={16}/> Add First Recommendation</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
          {recs.map(r => (
            <div key={r.id} className="card" style={{borderTop:'3px solid #064e3b',position:'relative'}}>
              <button onClick={()=>handleDelete(r.id)}
                style={{position:'absolute',top:16,right:16,background:'none',border:'none',cursor:'pointer',color:'#d1d5db'}}>
                <Trash2 size={16}/>
              </button>
              <div style={{display:'flex',gap:8,marginBottom:12,flexWrap:'wrap'}}>
                {r.targetUser && <span className="badge badge-purple">User: {r.targetUser.name}</span>}
                {(!r.targetUser && r.targetAgeGroup) && <span className="badge badge-green">{r.targetAgeGroup}</span>}
                {r.nutrientFocus  && <span className="badge badge-orange">{r.nutrientFocus}</span>}
              </div>
              <h3 style={{fontFamily:'Sora,sans-serif',fontWeight:700,fontSize:15,color:'#064e3b',marginBottom:8,paddingRight:28}}>{r.title}</h3>
              <p style={{fontSize:13,color:'#6b7280',lineHeight:1.7}}>{r.content}</p>
              <div style={{marginTop:14,fontSize:11,color:'#9ca3af'}}>
                Added {r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}) : ''}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,.45)',backdropFilter:'blur(4px)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:1000,padding:20}}>
          <div style={{background:'#fff',borderRadius:18,padding:28,width:'100%',maxWidth:540,boxShadow:'0 24px 64px rgba(0,0,0,.2)'}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:22}}>
              <h3 style={{fontFamily:'Sora,sans-serif',fontWeight:800,fontSize:18,color:'#064e3b'}}>New Recommendation</h3>
              <button onClick={()=>setModal(false)} style={{background:'none',border:'none',cursor:'pointer',color:'#9ca3af'}}><X size={20}/></button>
            </div>

            <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
              <div>
                <label style={labelStyle}>Title *</label>
                <input style={inputStyle} value={form.title} onChange={e=>set('title',e.target.value)} placeholder="e.g. Boost Iron Intake for Adolescents"/>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>Content *</label>
                <textarea style={{...inputStyle,minHeight:110,resize:'vertical'}} value={form.content} onChange={e=>set('content',e.target.value)}
                  placeholder="Write dietary advice, meal suggestions, or intervention tips…"/>
              </div>
              <div>
                <label style={labelStyle}>Target User (Optional)</label>
                <select style={inputStyle} value={form.targetUserId} onChange={e=>set('targetUserId',e.target.value)}>
                  <option value="">All Users (General/Age-based)</option>
                  {users.map(u=><option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Target Age Group</label>
                <select style={inputStyle} disabled={!!form.targetUserId} value={form.targetAgeGroup} onChange={e=>set('targetAgeGroup',e.target.value)}>
                  <option value="">All ages</option>
                  {AGE_GROUPS.map(g=><option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Nutrient Focus</label>
                <select style={inputStyle} value={form.nutrientFocus} onChange={e=>set('nutrientFocus',e.target.value)}>
                  <option value="">General</option>
                  {NUTRIENTS.map(n=><option key={n} value={n}>{n}</option>)}
                </select>
              </div>
            </div>

            <div style={{display:'flex',gap:10,marginTop:22,justifyContent:'flex-end'}}>
              <button onClick={()=>setModal(false)} className="btn btn-outline">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="btn btn-primary">
                <Plus size={14}/> {saving?'Saving…':'Add Recommendation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
