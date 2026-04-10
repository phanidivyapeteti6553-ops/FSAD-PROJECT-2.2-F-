import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { nutrientAPI, logAPI, alertAPI, userAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts'
import { PlusCircle, Bell, TrendingUp, Utensils } from 'lucide-react'

const RDI = { calories:2000, protein:50, iron:18, calcium:1000, vitaminC:90, vitaminD:20, zinc:11, fiber:30 }
const COLORS = ['#f97316','#3b82f6','#ef4444','#8b5cf6','#22c55e','#eab308','#06b6d4','#f59e0b']

function RadialRing({ pct, color, size=72 }) {
  const r = (size-10)/2, c = 2*Math.PI*r, dash = Math.min(pct/100,1)*c
  return (
    <svg width={size} height={size} style={{transform:'rotate(-90deg)'}}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#f0f0f0" strokeWidth={7}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={7}
        strokeDasharray={`${dash} ${c}`} strokeLinecap="round"
        style={{transition:'stroke-dasharray .7s cubic-bezier(.4,0,.2,1)'}}/>
    </svg>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const [todaySummary,  setTodaySummary]  = useState(null)
  const [weekSummary,   setWeekSummary]   = useState(null)
  const [todayLogs, setTodayLogs] = useState([])
  const [alerts,   setAlerts]   = useState([])
  const [recommendations, setRecommendations] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [loadError, setLoadError] = useState('')
  const [mode, setMode] = useState('today')

  useEffect(() => {
    Promise.allSettled([
      nutrientAPI.todaySummary(),
      nutrientAPI.weekSummary(),
      logAPI.getToday(),
      alertAPI.getAlerts(),
      userAPI.getRecommendations(),
    ]).then(([todayRes, weekRes, logsRes, alertsRes, recsRes]) => {
      if (todayRes.status === 'fulfilled') setTodaySummary(todayRes.value.data)
      if (weekRes.status === 'fulfilled') setWeekSummary(weekRes.value.data)
      if (logsRes.status === 'fulfilled') setTodayLogs(logsRes.value.data)
      if (alertsRes.status === 'fulfilled') setAlerts(alertsRes.value.data)
      if (recsRes.status === 'fulfilled') setRecommendations(recsRes.value.data)

      if ([todayRes, weekRes, logsRes, alertsRes, recsRes].some(r => r.status === 'rejected')) {
        setLoadError('Some analytics data failed to load. Showing available data.')
      }
    }).finally(() => setLoading(false))
  }, [])

  const summary = mode === 'week' ? (weekSummary || todaySummary) : (todaySummary || weekSummary)

  const nutrientCards = summary ? [
    { name:'Calories',  val:summary.calories,  unit:'kcal', pct:summary.percentages?.calories||0,  color:COLORS[0] },
    { name:'Protein',   val:summary.protein,   unit:'g',    pct:summary.percentages?.protein||0,   color:COLORS[1] },
    { name:'Iron',      val:summary.iron,       unit:'mg',   pct:summary.percentages?.iron||0,      color:COLORS[2] },
    { name:'Calcium',   val:summary.calcium,   unit:'mg',   pct:summary.percentages?.calcium||0,   color:COLORS[3] },
    { name:'Vitamin C', val:summary.vitaminC,  unit:'mg',   pct:summary.percentages?.vitaminC||0,  color:COLORS[4] },
    { name:'Vitamin D', val:summary.vitaminD,  unit:'µg',   pct:summary.percentages?.vitaminD||0,  color:COLORS[5] },
    { name:'Zinc',      val:summary.zinc,       unit:'mg',   pct:summary.percentages?.zinc||0,      color:COLORS[6] },
    { name:'Fiber',     val:summary.fiber,      unit:'g',    pct:summary.percentages?.fiber||0,     color:COLORS[7] },
  ] : []

  const weakest = nutrientCards.length
    ? nutrientCards.reduce((min, current) => (current.pct < min.pct ? current : min), nutrientCards[0])
    : null

  const strongest = nutrientCards.length
    ? nutrientCards.reduce((max, current) => (current.pct > max.pct ? current : max), nutrientCards[0])
    : null

  const coverageAvg = nutrientCards.length
    ? nutrientCards.reduce((acc, n) => acc + n.pct, 0) / nutrientCards.length
    : 0

  const atGoalCount = nutrientCards.filter(n => n.pct >= 100).length

  const radarData = nutrientCards.map(n => ({ nutrient:n.name, value:n.pct, fullMark:100 }))

  const mealDist = Object.entries(
    todayLogs.reduce((acc, log) => {
      const key = log.mealType || 'OTHER'
      acc[key] = (acc[key] || 0) + 1
      return acc
    }, {})
  ).map(([name, count]) => ({ name, count }))

  const totalCal = todayLogs.reduce((s, l) => s + (l.foodItem?.calories || 0) * (l.quantity/100), 0)

  if (loading) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'60vh',color:'#064e3b',fontFamily:'Sora,sans-serif',fontSize:16}}>Analyzing your nutrition…</div>

  return (
    <div className="flex flex-col gap-6 fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
        <div>
          <h1 style={{fontFamily:'Sora,sans-serif',fontSize:26,fontWeight:800,color:'#064e3b'}}>
            Good {new Date().getHours()<12?'morning':new Date().getHours()<17?'afternoon':'evening'}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p style={{color:'#6b7280',fontSize:14,marginTop:3}}>Here's your nutritional summary for today.</p>
          {loadError && <p style={{color:'#b45309',fontSize:13,marginTop:8}}>{loadError}</p>}
        </div>
        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <div style={{display:'flex',background:'#ecfdf5',border:'1px solid #a7f3d0',borderRadius:10,padding:3}}>
            <button
              onClick={() => setMode('today')}
              style={{border:'none',padding:'6px 12px',borderRadius:8,cursor:'pointer',fontSize:12,fontWeight:700,
                background:mode==='today'?'#064e3b':'transparent',color:mode==='today'?'#fff':'#065f46'}}
            >
              Today
            </button>
            <button
              onClick={() => setMode('week')}
              style={{border:'none',padding:'6px 12px',borderRadius:8,cursor:'pointer',fontSize:12,fontWeight:700,
                background:mode==='week'?'#064e3b':'transparent',color:mode==='week'?'#fff':'#065f46'}}
            >
              7 Days
            </button>
          </div>
          <Link to="/log-meal" className="btn btn-primary" style={{display:'flex',alignItems:'center',gap:8,textDecoration:'none'}}>
            <PlusCircle size={16}/> Log Meal
          </Link>
        </div>
      </div>

      {/* Alert banner */}
      {alerts.length > 0 && (
        <div style={{
          background:'linear-gradient(135deg,#fef3c7,#fde68a)',
          border:'1px solid #f59e0b', borderRadius:12,
          padding:'14px 20px', display:'flex', alignItems:'center', gap:12,
        }}>
          <Bell size={18} color="#92400e"/>
          <div>
            <strong style={{color:'#92400e',fontSize:14}}>{alerts.length} Nutrient Deficiencie{alerts.length>1?'s':''} Detected</strong>
            <span style={{color:'#b45309',fontSize:13,marginLeft:8}}>
              {alerts.slice(0,3).map(a=>a.nutrient).join(', ')} {alerts.length>3?`+${alerts.length-3} more`:''} below recommended levels.
            </span>
          </div>
          <Link to="/alerts" style={{marginLeft:'auto',color:'#92400e',fontWeight:700,fontSize:13,textDecoration:'none'}}>View →</Link>
        </div>
      )}

      {/* Recommendations */}
      {recommendations && recommendations.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
          {recommendations.map(r => (
            <div key={r.id} className="card" style={{ borderLeft: '4px solid #10b981', padding: '16px', background: '#ecfdf5' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                 <h3 style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, fontSize: 15, color: '#064e3b' }}>{r.title}</h3>
                 {r.nutrientFocus && <span className="badge" style={{background:'#d1fae5', color:'#047857'}}>{r.nutrientFocus} Focus</span>}
              </div>
              <p style={{ fontSize: 13, color: '#065f46', lineHeight: 1.6 }}>{r.content}</p>
            </div>
          ))}
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon:'🔥', label:mode === 'week' ? 'Calories (7 Days)' : 'Calories Today', val:`${Math.round(summary?.calories || totalCal)} kcal`, sub:mode === 'week' ? 'Weekly intake sum' : 'Goal: 2000 kcal', color:'#f97316' },
          { icon:'🍽️', label:'Meals Logged',   val:todayLogs.length,               sub:'Today',          color:'#8b5cf6' },
          { icon:'🔔', label:'Active Alerts',  val:alerts.length,                  sub:'Deficiencies',   color:'#ef4444' },
          { icon:'💚', label:'Health Score',   val:`${Math.round(coverageAvg)}%`, sub:mode === 'week' ? '7-day nutrient coverage' : 'Daily nutrient coverage', color:'#22c55e' },
        ].map((s,i) => (
          <div key={i} className="card" style={{borderTop:`3px solid ${s.color}`,padding:20}}>
            <div style={{fontSize:26,marginBottom:8}}>{s.icon}</div>
            <div style={{fontSize:26,fontWeight:900,color:s.color,fontFamily:'Sora,sans-serif'}}>{s.val}</div>
            <div style={{fontSize:12,color:'#9ca3af',marginTop:1}}>{s.sub}</div>
            <div style={{fontSize:13,color:'#374151',fontWeight:600,marginTop:4}}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Analytics insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card" style={{borderLeft:'4px solid #22c55e'}}>
          <div style={{fontSize:12,color:'#6b7280',fontWeight:600}}>Strongest Nutrient</div>
          <div style={{fontFamily:'Sora,sans-serif',fontSize:20,fontWeight:800,color:'#166534',marginTop:4}}>
            {strongest ? strongest.name : 'No data'}
          </div>
          <div style={{color:'#16a34a',fontWeight:700,fontSize:13,marginTop:4}}>{strongest ? `${Math.round(strongest.pct)}% of goal` : ''}</div>
        </div>

        <div className="card" style={{borderLeft:'4px solid #f97316'}}>
          <div style={{fontSize:12,color:'#6b7280',fontWeight:600}}>Focus Nutrient</div>
          <div style={{fontFamily:'Sora,sans-serif',fontSize:20,fontWeight:800,color:'#9a3412',marginTop:4}}>
            {weakest ? weakest.name : 'No data'}
          </div>
          <div style={{color:'#ea580c',fontWeight:700,fontSize:13,marginTop:4}}>{weakest ? `${Math.round(weakest.pct)}% of goal` : ''}</div>
        </div>

        <div className="card" style={{borderLeft:'4px solid #3b82f6'}}>
          <div style={{fontSize:12,color:'#6b7280',fontWeight:600}}>Goals Reached</div>
          <div style={{fontFamily:'Sora,sans-serif',fontSize:20,fontWeight:800,color:'#1d4ed8',marginTop:4}}>
            {atGoalCount}/{nutrientCards.length || 0}
          </div>
          <div style={{color:'#2563eb',fontWeight:700,fontSize:13,marginTop:4}}>Nutrients at 100%+</div>
        </div>
      </div>

      {/* Nutrient grid + radar */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5">
        {/* Nutrient rings */}
        <div className="card">
          <div className="font-bold text-lg text-emerald-900 mb-5 flex items-center gap-2" style={{fontFamily:'Sora,sans-serif'}}>
            <TrendingUp size={18}/> {mode === 'week' ? '7-Day Nutrient Intake' : "Today's Nutrient Intake"}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-5">
            {nutrientCards.map((n,i) => (
              <div key={i} style={{display:'flex',flexDirection:'column',alignItems:'center',gap:8,
                padding:14, borderRadius:12, background:n.pct<40?'#fef2f2':n.pct<70?'#fffbeb':'#f0fdf4',
                border:`1px solid ${n.pct<40?'#fca5a5':n.pct<70?'#fde68a':'#bbf7d0'}`}}>
                <div style={{position:'relative'}}>
                  <RadialRing pct={n.pct} color={n.color} size={72}/>
                  <div style={{position:'absolute',top:'50%',left:'50%',transform:'translate(-50%,-50%)',
                    fontSize:12,fontWeight:800,color:n.color}}>{Math.round(n.pct)}%</div>
                </div>
                <div style={{textAlign:'center'}}>
                  <div style={{fontWeight:700,fontSize:13,color:'#111827'}}>{n.name}</div>
                  <div style={{fontSize:11,color:'#9ca3af'}}>{n.val}{n.unit}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Radar chart */}
        <div className="card flex flex-col">
          <div className="font-bold text-base text-emerald-900 mb-3" style={{fontFamily:'Sora,sans-serif'}}>
            Nutrient Radar
          </div>
          <div className="flex-1 min-h-[220px]">
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e5e7eb"/>
                <PolarAngleAxis dataKey="nutrient" tick={{fontSize:10,fill:'#6b7280'}}/>
                <Radar name="Today" dataKey="value" stroke="#064e3b" fill="#34d399" fillOpacity={0.35}/>
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Third row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Priority Nutrient */}
        <div className="card">
          <div style={{fontFamily:'Sora,sans-serif',fontWeight:700,fontSize:16,color:'#064e3b',marginBottom:10}}>Priority Nutrient</div>
          {weakest ? (
            <>
              <div style={{fontSize:14,color:'#6b7280',marginBottom:12}}>Focus on improving this nutrient first for faster overall recovery.</div>
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'14px 16px',borderRadius:12,background:'#fff7ed',border:'1px solid #fed7aa'}}>
                <div>
                  <div style={{fontSize:12,color:'#9ca3af'}}>Lowest Coverage Today</div>
                  <div style={{fontFamily:'Sora,sans-serif',fontSize:20,fontWeight:800,color:'#c2410c'}}>{weakest.name}</div>
                </div>
                <div style={{fontFamily:'Sora,sans-serif',fontSize:26,fontWeight:900,color:'#f97316'}}>{Math.round(weakest.pct)}%</div>
              </div>
            </>
          ) : (
            <div style={{fontSize:14,color:'#9ca3af'}}>No nutrient data yet.</div>
          )}
        </div>

        <div className="card">
          <div style={{fontFamily:'Sora,sans-serif',fontWeight:700,fontSize:16,color:'#064e3b',marginBottom:10}}>Today's Meal Distribution</div>
          {mealDist.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={mealDist} margin={{ top: 8, right: 6, left: -8, bottom: 0 }}>
                <XAxis dataKey="name" tick={{fontSize:12,fill:'#6b7280'}} />
                <YAxis allowDecimals={false} tick={{fontSize:11,fill:'#6b7280'}} />
                <Tooltip contentStyle={{fontSize:13,borderRadius:8,border:'1px solid #e5e7eb'}}/>
                <Bar dataKey="count" radius={[7,7,0,0]} fill="#22c55e" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{height:220,display:'flex',alignItems:'center',justifyContent:'center',color:'#9ca3af',fontSize:14}}>Log meals to view distribution.</div>
          )}
        </div>
      </div>

      {/* Today's meals */}
      {todayLogs.length > 0 && (
        <div className="card">
          <div style={{fontFamily:'Sora,sans-serif',fontWeight:700,fontSize:16,color:'#064e3b',marginBottom:16,display:'flex',alignItems:'center',gap:8}}>
            <Utensils size={18}/> Today's Meals
          </div>
          <table className="table">
            <thead><tr>
              <th>Meal</th><th>Food Item</th><th>Qty</th><th>Calories</th><th>Protein</th><th>Meal Type</th>
            </tr></thead>
            <tbody>
              {todayLogs.map((l,i) => (
                <tr key={i}>
                  <td>{i+1}</td>
                  <td style={{fontWeight:600}}>{l.foodItem?.name}</td>
                  <td>{l.quantity}g</td>
                  <td style={{color:'#f97316',fontWeight:600}}>{Math.round((l.foodItem?.calories||0)*l.quantity/100)} kcal</td>
                  <td style={{color:'#3b82f6'}}>{((l.foodItem?.protein||0)*l.quantity/100).toFixed(1)}g</td>
                  <td><span className="badge badge-green">{l.mealType}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {todayLogs.length === 0 && (
        <div className="card" style={{textAlign:'center',padding:48,border:'2px dashed #bbf7d0'}}>
          <div style={{fontSize:48,marginBottom:12}}>🥗</div>
          <div style={{fontFamily:'Sora,sans-serif',fontWeight:700,fontSize:18,color:'#064e3b',marginBottom:8}}>No meals logged today</div>
          <p style={{color:'#6b7280',marginBottom:20}}>Start tracking your nutrition by logging your first meal.</p>
          <Link to="/log-meal" className="btn btn-primary" style={{textDecoration:'none',display:'inline-flex'}}>
            <PlusCircle size={16}/> Log Your First Meal
          </Link>
        </div>
      )}
    </div>
  )
}
