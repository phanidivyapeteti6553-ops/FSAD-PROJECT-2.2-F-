import { useState, useEffect } from 'react'
import { foodAPI, adminAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, X, Save } from 'lucide-react'

const EMPTY = { name:'',category:'',calories:'',protein:'',carbs:'',fat:'',fiber:'',vitaminA:'',vitaminC:'',vitaminD:'',iron:'',calcium:'',zinc:'' }

export default function ManageFood() {
  const [foods,   setFoods]   = useState([])
  const [modal,   setModal]   = useState(false)
  const [editing, setEditing] = useState(null)
  const [form,    setForm]    = useState(EMPTY)
  const [search,  setSearch]  = useState('')
  const [saving,  setSaving]  = useState(false)

  useEffect(() => { load() }, [])
  const load = () => foodAPI.getAll().then(r => setFoods(r.data))

  const openAdd  = () => { setEditing(null); setForm(EMPTY); setModal(true) }
  const openEdit = (f) => { setEditing(f); setForm(f); setModal(true) }
  const set = (k,v) => setForm(f=>({...f,[k]:v}))

  const handleSave = async () => {
    if (!form.name?.trim()) return toast.error('Name is required')
    setSaving(true)
    try {
      const payload = Object.fromEntries(
        Object.entries(form).map(([k,v]) => [k, (k==='name'||k==='category') ? v : (v===''||v===null) ? null : +v])
      )
      if (editing) await adminAPI.updateFood(editing.id, payload)
      else         await adminAPI.createFood(payload)
      toast.success(editing ? 'Food item updated!' : 'Food item added!')
      setModal(false); load()
    } catch { toast.error('Failed to save') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"?`)) return
    try { await adminAPI.deleteFood(id); toast.success('Deleted'); load() }
    catch { toast.error('Failed to delete') }
  }

  const filtered = foods.filter(f =>
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    (f.category||'').toLowerCase().includes(search.toLowerCase())
  )

  const categories = [...new Set(foods.map(f=>f.category).filter(Boolean))]

  const inputStyle = { width:'100%', padding:'8px 12px', borderRadius:7, border:'1.5px solid #e5e7eb', fontSize:13, outline:'none', fontFamily:'inherit', boxSizing:'border-box' }
  const labelStyle = { display:'block', fontSize:12, fontWeight:600, color:'#6b7280', marginBottom:4 }

  return (
    <div style={{display:'flex',flexDirection:'column',gap:20}} className="fade-up">
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <div>
          <h1 style={{fontFamily:'Sora,sans-serif',fontSize:26,fontWeight:800,color:'#064e3b'}}>Food Items</h1>
          <p style={{color:'#6b7280',fontSize:14,marginTop:3}}>{foods.length} items in database</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={16}/> Add Food Item</button>
      </div>

      {/* Category pills */}
      <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
        {categories.map(c=>(
          <button key={c} onClick={()=>setSearch(c)}
            style={{padding:'5px 14px',borderRadius:99,border:'1.5px solid #e5e7eb',background:'#fff',fontSize:12,fontWeight:600,color:'#374151',cursor:'pointer'}}>
            {c}
          </button>
        ))}
        {search && <button onClick={()=>setSearch('')} style={{padding:'5px 14px',borderRadius:99,border:'1.5px solid #fca5a5',background:'#fef2f2',fontSize:12,fontWeight:600,color:'#ef4444',cursor:'pointer'}}>✕ Clear</button>}
      </div>

      {/* Search */}
      <input className="input" placeholder="Search food items…" value={search} onChange={e=>setSearch(e.target.value)} style={{maxWidth:380}}/>

      {/* Table */}
      <div className="card" style={{padding:0,overflow:'hidden'}}>
        <table className="table">
          <thead><tr>
            <th>Food Name</th><th>Category</th><th>Cal</th><th>Protein</th><th>Iron</th><th>Calcium</th><th>Vit D</th><th style={{textAlign:'right',paddingRight:20}}>Actions</th>
          </tr></thead>
          <tbody>
            {filtered.map(f=>(
              <tr key={f.id}>
                <td style={{fontWeight:600}}>{f.name}</td>
                <td><span className="badge badge-green">{f.category||'—'}</span></td>
                <td>{f.calories}</td>
                <td>{f.protein}g</td>
                <td>{f.iron}mg</td>
                <td>{f.calcium}mg</td>
                <td>{f.vitaminD}µg</td>
                <td style={{textAlign:'right',paddingRight:16}}>
                  <div style={{display:'flex',gap:6,justifyContent:'flex-end'}}>
                    <button onClick={()=>openEdit(f)} className="btn" style={{padding:'5px 12px',fontSize:12,background:'#f0fdf4',color:'#064e3b',border:'1px solid #bbf7d0'}}>
                      <Pencil size={12}/> Edit
                    </button>
                    <button onClick={()=>handleDelete(f.id,f.name)} className="btn btn-danger" style={{padding:'5px 12px',fontSize:12}}>
                      <Trash2 size={12}/>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length===0 && <div style={{padding:32,textAlign:'center',color:'#9ca3af'}}>No food items found</div>}
      </div>

      {/* Modal */}
      {modal && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,.45)',backdropFilter:'blur(4px)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:1000,padding:20}}>
          <div style={{background:'#fff',borderRadius:18,padding:28,width:'100%',maxWidth:620,maxHeight:'90vh',overflowY:'auto',boxShadow:'0 24px 64px rgba(0,0,0,.2)'}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:22}}>
              <h3 style={{fontFamily:'Sora,sans-serif',fontWeight:800,fontSize:18,color:'#064e3b'}}>{editing?'Edit':'Add'} Food Item</h3>
              <button onClick={()=>setModal(false)} style={{background:'none',border:'none',cursor:'pointer',color:'#9ca3af'}}><X size={20}/></button>
            </div>

            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
              <div style={{gridColumn:'span 2'}}>
                <label style={labelStyle}>Food Name *</label>
                <input style={inputStyle} value={form.name||''} onChange={e=>set('name',e.target.value)} placeholder="e.g. Chicken Breast"/>
              </div>
              <div>
                <label style={labelStyle}>Category</label>
                <input style={inputStyle} value={form.category||''} onChange={e=>set('category',e.target.value)} placeholder="e.g. Protein"/>
              </div>
              <div>
                <label style={labelStyle}>Calories (kcal/100g)</label>
                <input style={inputStyle} type="number" value={form.calories||''} onChange={e=>set('calories',e.target.value)}/>
              </div>
              {[['protein','Protein (g)'],['carbs','Carbs (g)'],['fat','Fat (g)'],['fiber','Fiber (g)'],
                ['iron','Iron (mg)'],['calcium','Calcium (mg)'],['zinc','Zinc (mg)'],
                ['vitaminA','Vitamin A (µg)'],['vitaminC','Vitamin C (mg)'],['vitaminD','Vitamin D (µg)']
              ].map(([k,label])=>(
                <div key={k}>
                  <label style={labelStyle}>{label}</label>
                  <input style={inputStyle} type="number" step="0.1" value={form[k]||''} onChange={e=>set(k,e.target.value)}/>
                </div>
              ))}
            </div>

            <div style={{display:'flex',gap:10,marginTop:22,justifyContent:'flex-end'}}>
              <button onClick={()=>setModal(false)} className="btn btn-outline">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="btn btn-primary">
                <Save size={14}/> {saving?'Saving…':editing?'Update':'Add Food'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
