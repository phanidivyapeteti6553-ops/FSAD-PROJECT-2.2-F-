import { useState, useEffect } from 'react'
import { alertAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { Bell, CheckCircle, AlertTriangle, AlertOctagon, Info } from 'lucide-react'

const SEV = {
  HIGH:     { color:'#ef4444', bg:'#fef2f2', border:'#fca5a5', icon:<AlertOctagon size={20} color="#ef4444"/>, label:'Critical' },
  MODERATE: { color:'#f97316', bg:'#fff7ed', border:'#fed7aa', icon:<AlertTriangle size={20} color="#f97316"/>, label:'Moderate' },
  LOW:      { color:'#eab308', bg:'#fefce8', border:'#fde047', icon:<Info size={20} color="#eab308"/>,         label:'Mild'     },
}

const ADVICE = {
  iron:      { foods:['Spinach','Lentils','Red meat','Tofu','Pumpkin seeds'], tip:'Pair with Vitamin C to boost absorption.' },
  calcium:   { foods:['Milk','Yogurt','Paneer','Kale','Almonds'],            tip:'Avoid excess caffeine which inhibits absorption.' },
  vitaminC:  { foods:['Orange','Strawberries','Broccoli','Bell peppers'],    tip:'Cook lightly — heat destroys Vitamin C.' },
  vitaminD:  { foods:['Salmon','Eggs','Fortified milk','Mushrooms'],         tip:'15–30 min of morning sunlight also helps.' },
  zinc:      { foods:['Chickpeas','Nuts','Seeds','Whole grains','Meat'],     tip:'Avoid pairing with high-phytate foods.' },
  protein:   { foods:['Chicken','Eggs','Lentils','Greek yogurt','Tofu'],     tip:'Spread intake across meals for best utilization.' },
  fiber:     { foods:['Oats','Beans','Fruits','Whole grains','Vegetables'],  tip:'Increase water intake alongside fiber.' },
  calories:  { foods:['Whole grains','Nuts','Avocado','Legumes','Dairy'],    tip:'Focus on nutrient-dense calorie sources.' },
}

export default function Alerts() {
  const [alerts,   setAlerts]   = useState([])
  const [resolved, setResolved] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [expanded, setExpanded] = useState(null)

  useEffect(() => {
    alertAPI.getAlerts()
      .then(r => setAlerts(r.data))
      .catch(() => toast.error('Failed to load alerts'))
      .finally(() => setLoading(false))
  }, [])

  const handleResolve = async (id) => {
    try {
      await alertAPI.resolve(id)
      setResolved(r => [...r, id])
      toast.success('Alert marked as resolved ✓')
    } catch { toast.error('Failed to resolve') }
  }

  const active   = alerts.filter(a => !resolved.includes(a.id))
  const high     = active.filter(a => a.severity === 'HIGH')
  const moderate = active.filter(a => a.severity === 'MODERATE')
  const low      = active.filter(a => a.severity === 'LOW')

  if (loading) return (
    <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'60vh',color:'#064e3b',fontFamily:'Sora,sans-serif'}}>
      Loading alerts…
    </div>
  )

  return (
    <div style={{display:'flex',flexDirection:'column',gap:24}} className="fade-up">

      {/* Header */}
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <div>
          <h1 style={{fontFamily:'Sora,sans-serif',fontSize:26,fontWeight:800,color:'#064e3b'}}>Deficiency Alerts</h1>
          <p style={{color:'#6b7280',fontSize:14,marginTop:3}}>Nutrient deficiencies detected from your dietary logs.</p>
        </div>
        <div style={{display:'flex',gap:10}}>
          {[
            { label:'Critical', count:high.length,     color:'#ef4444', bg:'#fef2f2' },
            { label:'Moderate', count:moderate.length, color:'#f97316', bg:'#fff7ed' },
            { label:'Mild',     count:low.length,      color:'#eab308', bg:'#fefce8' },
          ].map(s => (
            <div key={s.label} style={{background:s.bg,border:`1px solid ${s.color}30`,borderRadius:10,padding:'8px 16px',textAlign:'center'}}>
              <div style={{fontSize:20,fontWeight:800,color:s.color,fontFamily:'Sora,sans-serif'}}>{s.count}</div>
              <div style={{fontSize:11,color:s.color,fontWeight:600}}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Empty state */}
      {active.length === 0 && (
        <div className="card" style={{textAlign:'center',padding:64}}>
          <div style={{fontSize:56,marginBottom:16}}>🎉</div>
          <h2 style={{fontFamily:'Sora,sans-serif',fontWeight:800,fontSize:22,color:'#064e3b',marginBottom:8}}>
            All Clear!
          </h2>
          <p style={{color:'#6b7280',fontSize:15}}>
            No active nutrient deficiencies detected. Keep logging meals to stay on track.
          </p>
        </div>
      )}

      {/* Alert cards */}
      {active.length > 0 && (
        <div style={{display:'flex',flexDirection:'column',gap:14}}>
          {active.map(alert => {
            const s   = SEV[alert.severity] || SEV.LOW
            const key = alert.nutrient?.toLowerCase().replace(' ','')
            const adv = ADVICE[key] || ADVICE.protein
            const open = expanded === alert.id

            return (
              <div key={alert.id} style={{
                background: s.bg,
                border:`1px solid ${s.border}`,
                borderLeft:`4px solid ${s.color}`,
                borderRadius:14,
                overflow:'hidden',
                transition:'box-shadow .2s',
                boxShadow: open ? '0 8px 24px rgba(0,0,0,.1)' : '0 2px 8px rgba(0,0,0,.05)',
              }}>
                {/* Main row */}
                <div style={{padding:'18px 22px',display:'flex',alignItems:'center',gap:16}}>
                  <div style={{
                    width:48,height:48,borderRadius:12,
                    background:`${s.color}18`,
                    display:'flex',alignItems:'center',justifyContent:'center',
                    flexShrink:0,
                  }}>{s.icon}</div>

                  <div style={{flex:1}}>
                    <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:3}}>
                      <span style={{fontFamily:'Sora,sans-serif',fontWeight:700,fontSize:15,color:'#111827'}}>
                        {alert.nutrient?.charAt(0).toUpperCase() + alert.nutrient?.slice(1)} Deficiency
                      </span>
                      <span style={{
                        background:s.color,color:'#fff',
                        borderRadius:99,padding:'2px 10px',fontSize:11,fontWeight:700,
                      }}>{s.label}</span>
                    </div>
                    <div style={{fontSize:13,color:'#6b7280'}}>
                      Detected: {new Date(alert.detectedAt).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}
                    </div>
                  </div>

                  <div style={{display:'flex',gap:10,flexShrink:0}}>
                    <button onClick={() => setExpanded(open ? null : alert.id)}
                      style={{
                        padding:'8px 16px',borderRadius:8,border:`1.5px solid ${s.color}`,
                        background:'transparent',color:s.color,fontSize:13,fontWeight:600,
                        transition:'all .15s',
                      }}>
                      {open ? 'Hide' : 'View Advice'}
                    </button>
                    <button onClick={() => handleResolve(alert.id)}
                      style={{
                        padding:'8px 16px',borderRadius:8,border:'none',
                        background:s.color,color:'#fff',fontSize:13,fontWeight:600,
                        display:'flex',alignItems:'center',gap:6,
                      }}>
                      <CheckCircle size={14}/> Resolve
                    </button>
                  </div>
                </div>

                {/* Expanded advice */}
                {open && (
                  <div style={{
                    borderTop:`1px solid ${s.border}`,
                    padding:'18px 22px',
                    display:'grid',gridTemplateColumns:'1fr 1fr',gap:20,
                    background:'rgba(255,255,255,.6)',
                  }}>
                    <div>
                      <div style={{fontWeight:700,fontSize:13,color:'#374151',marginBottom:10}}>
                        🥗 Recommended Foods
                      </div>
                      <div style={{display:'flex',flexWrap:'wrap',gap:7}}>
                        {adv.foods.map(f => (
                          <span key={f} style={{
                            background:'#fff',border:`1px solid ${s.border}`,
                            borderRadius:8,padding:'4px 12px',fontSize:13,
                            color:'#374151',fontWeight:500,
                          }}>{f}</span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div style={{fontWeight:700,fontSize:13,color:'#374151',marginBottom:10}}>
                        💡 Tip
                      </div>
                      <div style={{
                        background:'#fff',border:`1px solid ${s.border}`,
                        borderRadius:10,padding:'12px 16px',fontSize:13,color:'#374151',lineHeight:1.6,
                      }}>{adv.tip}</div>
                      <div style={{marginTop:12,fontSize:13,color:'#9ca3af'}}>
                        Add these foods via <strong style={{color:'#064e3b'}}>Log Meal</strong> to improve your score.
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Resolved count */}
      {resolved.length > 0 && (
        <div style={{
          background:'#f0fdf4',border:'1px solid #bbf7d0',
          borderRadius:12,padding:'14px 20px',
          display:'flex',alignItems:'center',gap:10,color:'#065f46',fontSize:14,
        }}>
          <CheckCircle size={18} color="#22c55e"/>
          {resolved.length} alert{resolved.length>1?'s':''} resolved this session. Keep logging meals!
        </div>
      )}
    </div>
  )
}
