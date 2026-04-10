import { useState, useEffect } from 'react'
import { foodAPI, logAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { Search, Plus, Trash2, CheckCircle } from 'lucide-react'

const MEAL_TYPES = ['BREAKFAST','LUNCH','DINNER','SNACK']

export default function LogMeal() {
  const [foods,    setFoods]    = useState([])
  const [query,    setQuery]    = useState('')
  const [filtered, setFiltered] = useState([])
  const [selected, setSelected] = useState(null)
  const [qty,      setQty]      = useState(100)
  const [mealType, setMealType] = useState('BREAKFAST')
  const [logDate,  setLogDate]  = useState(new Date().toISOString().split('T')[0])
  const [todayLog, setTodayLog] = useState([])
  const [loading,  setLoading]  = useState(false)

  useEffect(() => {
    foodAPI.getAll().then(r => { setFoods(r.data); setFiltered(r.data) })
    logAPI.getToday().then(r => setTodayLog(r.data))
  }, [])

  useEffect(() => {
    if (!query.trim()) { setFiltered(foods); return }
    setFiltered(foods.filter(f => f.name.toLowerCase().includes(query.toLowerCase()) || f.category?.toLowerCase().includes(query.toLowerCase())))
  }, [query, foods])

  const nutrientsFor = (food, q) => ({
    cal:  ((food.calories||0)*q/100).toFixed(0),
    prot: ((food.protein||0)*q/100).toFixed(1),
    iron: ((food.iron||0)*q/100).toFixed(1),
    ca:   ((food.calcium||0)*q/100).toFixed(0),
  })

  const handleAdd = async () => {
    if (!selected) return toast.error('Select a food item first')
    setLoading(true)
    try {
      await logAPI.logMeal({ foodItemId: selected.id, quantity: +qty, loggedAt: logDate, mealType })
      toast.success(`${selected.name} logged!`)
      const r = await logAPI.getByDate(logDate)
      setTodayLog(r.data)
      setSelected(null)
      setQty(100)
    } catch { toast.error('Failed to log meal') }
    finally { setLoading(false) }
  }

  const handleDelete = async (id) => {
    try { await logAPI.delete(id); setTodayLog(t => t.filter(l=>l.id!==id)); toast.success('Removed') }
    catch { toast.error('Failed to remove') }
  }

  return (
    <div style={{display:'flex',flexDirection:'column',gap:24}} className="fade-up">
      <div>
        <h1 style={{fontFamily:'Sora,sans-serif',fontSize:26,fontWeight:800,color:'#064e3b'}}>Log a Meal</h1>
        <p style={{color:'#6b7280',fontSize:14,marginTop:3}}>Search for food items and track your intake.</p>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 380px',gap:20,alignItems:'start'}}>
        {/* Left: Search + select */}
        <div className="card" style={{display:'flex',flexDirection:'column',gap:18}}>
          <div style={{position:'relative'}}>
            <Search size={16} style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'#9ca3af'}}/>
            <input className="input" placeholder="Search food items…" value={query}
              onChange={e=>setQuery(e.target.value)}
              style={{paddingLeft:38}} />
          </div>

          {/* Food list */}
          <div style={{maxHeight:340,overflowY:'auto',display:'flex',flexDirection:'column',gap:6}}>
            {filtered.slice(0,30).map(f => (
              <div key={f.id} onClick={()=>setSelected(f)}
                style={{
                  padding:'12px 14px', borderRadius:10, cursor:'pointer',
                  border:`1.5px solid ${selected?.id===f.id?'#064e3b':'#e5e7eb'}`,
                  background: selected?.id===f.id?'#f0fdf4':'#fff',
                  display:'flex', alignItems:'center', justifyContent:'space-between',
                  transition:'all .15s',
                }}>
                <div>
                  <div style={{fontWeight:600,fontSize:14,color:'#111827'}}>{f.name}</div>
                  <div style={{fontSize:11,color:'#9ca3af',marginTop:2}}>{f.category} • {f.calories} kcal/100g</div>
                </div>
                <div style={{display:'flex',gap:12,fontSize:12,color:'#6b7280'}}>
                  <span>P: {f.protein}g</span>
                  <span>Fe: {f.iron}mg</span>
                  {selected?.id===f.id && <CheckCircle size={16} color="#064e3b"/>}
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div style={{textAlign:'center',padding:32,color:'#9ca3af'}}>No food items found</div>
            )}
          </div>
        </div>

        {/* Right: Add form */}
        <div style={{display:'flex',flexDirection:'column',gap:16}}>
          <div className="card">
            <h3 style={{fontFamily:'Sora,sans-serif',fontWeight:700,fontSize:15,color:'#064e3b',marginBottom:16}}>Meal Details</h3>

            {selected ? (
              <div style={{background:'#f0fdf4',borderRadius:10,padding:14,marginBottom:16,border:'1px solid #bbf7d0'}}>
                <div style={{fontWeight:700,color:'#064e3b',marginBottom:4}}>{selected.name}</div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:6,fontSize:12,color:'#6b7280'}}>
                  {['calories','protein','carbs','fat','iron','calcium'].map(k => (
                    <div key={k}><span style={{textTransform:'capitalize'}}>{k}:</span> {((selected[k]||0)*qty/100).toFixed(1)}{k==='calories'?'kcal':k==='calcium'?'mg':k==='iron'?'mg':'g'}</div>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{background:'#f9fafb',borderRadius:10,padding:14,marginBottom:16,textAlign:'center',color:'#9ca3af',fontSize:13}}>
                ← Select a food item
              </div>
            )}

            <div style={{display:'flex',flexDirection:'column',gap:12}}>
              <div>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#374151',marginBottom:5}}>Quantity (grams)</label>
                <input className="input" type="number" min={1} max={2000} value={qty} onChange={e=>setQty(e.target.value)}/>
              </div>
              <div>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#374151',marginBottom:5}}>Meal Type</label>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
                  {MEAL_TYPES.map(m=>(
                    <button key={m} onClick={()=>setMealType(m)}
                      style={{padding:'8px',borderRadius:8,border:`1.5px solid ${mealType===m?'#064e3b':'#e5e7eb'}`,
                        background:mealType===m?'#064e3b':'#fff',color:mealType===m?'#fff':'#374151',
                        fontSize:12,fontWeight:600,transition:'all .15s'}}>
                      {m==='BREAKFAST'?'🌅':m==='LUNCH'?'☀️':m==='DINNER'?'🌙':'🍎'} {m}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:'#374151',marginBottom:5}}>Date</label>
                <input className="input" type="date" value={logDate} onChange={e=>setLogDate(e.target.value)}/>
              </div>
              <button className="btn btn-primary" onClick={handleAdd} disabled={!selected||loading}
                style={{justifyContent:'center',opacity:(!selected||loading)?0.6:1}}>
                <Plus size={16}/> {loading?'Adding…':'Add to Log'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Today's log */}
      {todayLog.length > 0 && (
        <div className="card">
          <h3 style={{fontFamily:'Sora,sans-serif',fontWeight:700,fontSize:15,color:'#064e3b',marginBottom:16}}>Today's Log</h3>
          <table className="table">
            <thead><tr><th>Food</th><th>Qty</th><th>Calories</th><th>Protein</th><th>Meal</th><th></th></tr></thead>
            <tbody>
              {todayLog.map(l=>(
                <tr key={l.id}>
                  <td style={{fontWeight:600}}>{l.foodItem?.name}</td>
                  <td>{l.quantity}g</td>
                  <td style={{color:'#f97316',fontWeight:600}}>{Math.round((l.foodItem?.calories||0)*l.quantity/100)} kcal</td>
                  <td style={{color:'#3b82f6'}}>{((l.foodItem?.protein||0)*l.quantity/100).toFixed(1)}g</td>
                  <td><span className="badge badge-green">{l.mealType}</span></td>
                  <td>
                    <button onClick={()=>handleDelete(l.id)} className="btn btn-danger" style={{padding:'4px 10px',fontSize:12}}>
                      <Trash2 size={12}/>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
