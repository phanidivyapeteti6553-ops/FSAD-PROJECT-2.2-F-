import { useState, useEffect } from 'react'
import { adminAPI } from '../../services/api'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { Users, Apple, Bell, BookOpen, Activity } from 'lucide-react'

const COLORS = ['#ef4444','#f97316','#eab308','#22c55e']

export default function AdminDashboard() {
  const [stats,  setStats]  = useState(null)
  const [alerts, setAlerts] = useState([])
  const [users,  setUsers]  = useState([])
  const [loading,setLoading]= useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    Promise.allSettled([adminAPI.getStats(), adminAPI.getAlerts(), adminAPI.getUsers()])
      .then(([statsRes, alertsRes, usersRes]) => {
        if (statsRes.status === 'fulfilled') {
          setStats(statsRes.value.data)
        }

        if (alertsRes.status === 'fulfilled') {
          setAlerts(alertsRes.value.data)
        }

        if (usersRes.status === 'fulfilled') {
          setUsers(usersRes.value.data)
        }

        if (statsRes.status === 'rejected' || alertsRes.status === 'rejected' || usersRes.status === 'rejected') {
          setLoadError('Some dashboard data could not be loaded. Please refresh after backend is running.')
        }
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'60vh',color:'#064e3b',fontFamily:'Sora,sans-serif'}}>Loading dashboard…</div>

  // Severity distribution for pie
  const sevCounts = ['HIGH','MODERATE','LOW'].map(s => ({
    name: s, value: alerts.filter(a=>a.severity===s).length
  })).filter(s=>s.value>0)

  // Nutrient frequency from alerts
  const nutrientFreq = {}
  alerts.forEach(a => { nutrientFreq[a.nutrient] = (nutrientFreq[a.nutrient]||0)+1 })
  const nutrientData = Object.entries(nutrientFreq)
    .map(([name,count])=>({name,count}))
    .sort((a,b)=>b.count-a.count).slice(0,6)

  // Age distribution
  const ageBuckets = { 'Under 12':0,'12–18':0,'19–30':0,'30+':0 }
  users.forEach(u => {
    if (!u.age) return
    if (u.age<12) ageBuckets['Under 12']++
    else if (u.age<=18) ageBuckets['12–18']++
    else if (u.age<=30) ageBuckets['19–30']++
    else ageBuckets['30+']++
  })
  const ageData = Object.entries(ageBuckets).map(([name,value])=>({name,value}))

  const atRiskUsers = Object.entries(
    alerts.reduce((acc, alert) => {
      const key = alert.user?.id
      if (!key) return acc
      if (!acc[key]) {
        acc[key] = {
          id: alert.user.id,
          name: alert.user.name || 'Unknown',
          email: alert.user.email || 'N/A',
          alerts: 0,
        }
      }
      acc[key].alerts += 1
      return acc
    }, {})
  )
    .map(([, value]) => value)
    .sort((a, b) => b.alerts - a.alerts)
    .slice(0, 5)

  return (
    <div className="flex flex-col gap-6 fade-up">
      {/* Header */}
      <div>
        <h1 style={{fontFamily:'Sora,sans-serif',fontSize:26,fontWeight:800,color:'#064e3b'}}>Admin Dashboard</h1>
        <p style={{color:'#6b7280',fontSize:14,marginTop:3}}>Platform-wide nutritional health overview.</p>
        {loadError && <p style={{color:'#b45309',fontSize:13,marginTop:8}}>{loadError}</p>}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon:<Users size={22}/>,    label:'Total Users',  val:stats?.totalUsers||0,  color:'#3b82f6', bg:'#eff6ff' },
          { icon:<Bell size={22}/>,     label:'Total Alerts', val:stats?.totalAlerts||0, color:'#ef4444', bg:'#fef2f2' },
          { icon:<Apple size={22}/>,    label:'Food Items',   val:stats?.totalFood||0,   color:'#22c55e', bg:'#f0fdf4' },
          { icon:<Activity size={22}/>, label:'Meal Logs',    val:stats?.totalLogs||0,   color:'#8b5cf6', bg:'#f5f3ff' },
        ].map((s,i) => (
          <div key={i} className="card" style={{padding:22,borderTop:`3px solid ${s.color}`}}>
            <div style={{width:44,height:44,borderRadius:12,background:s.bg,display:'flex',alignItems:'center',justifyContent:'center',color:s.color,marginBottom:14}}>{s.icon}</div>
            <div style={{fontFamily:'Sora,sans-serif',fontWeight:800,fontSize:28,color:s.color}}>{s.val}</div>
            <div style={{fontSize:13,color:'#6b7280',marginTop:4,fontWeight:500}}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Nutrient deficiency bar */}
        <div className="card lg:col-span-2">
          <div style={{fontFamily:'Sora,sans-serif',fontWeight:700,fontSize:15,color:'#064e3b',marginBottom:16}}>Most Common Deficiencies</div>
          {nutrientData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={nutrientData} margin={{top:0,right:0,left:-20,bottom:0}}>
                <XAxis dataKey="name" tick={{fontSize:12,fill:'#6b7280'}}/>
                <YAxis tick={{fontSize:11,fill:'#6b7280'}} allowDecimals={false}/>
                <Tooltip contentStyle={{fontSize:13,borderRadius:8,border:'1px solid #e5e7eb'}}/>
                <Bar dataKey="count" radius={[6,6,0,0]}>
                  {nutrientData.map((_,i) => <Cell key={i} fill={['#064e3b','#065f46','#047857','#34d399','#6ee7b7','#a7f3d0'][i]}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{height:220,display:'flex',alignItems:'center',justifyContent:'center',color:'#9ca3af',fontSize:14}}>No alert data yet</div>
          )}
        </div>

        {/* Severity pie */}
        <div className="card">
          <div style={{fontFamily:'Sora,sans-serif',fontWeight:700,fontSize:15,color:'#064e3b',marginBottom:16}}>Alert Severity</div>
          {sevCounts.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={sevCounts} cx="50%" cy="45%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {sevCounts.map((_,i)=><Cell key={i} fill={['#ef4444','#f97316','#eab308'][i]}/>)}
                </Pie>
                <Legend iconType="circle" iconSize={10} wrapperStyle={{fontSize:12}}/>
                <Tooltip contentStyle={{fontSize:13,borderRadius:8}}/>
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{height:220,display:'flex',alignItems:'center',justifyContent:'center',color:'#9ca3af',fontSize:14}}>No alerts yet</div>
          )}
        </div>
      </div>

      {/* Age distribution + recent users */}
      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-5">
        <div className="card">
          <div style={{fontFamily:'Sora,sans-serif',fontWeight:700,fontSize:15,color:'#064e3b',marginBottom:16}}>Age Distribution</div>
          {ageData.some(d=>d.value>0) ? (
            <div style={{display:'flex',flexDirection:'column',gap:10}}>
              {ageData.map((d,i)=>(
                <div key={d.name}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
                    <span style={{fontSize:13,color:'#374151',fontWeight:500}}>{d.name}</span>
                    <span style={{fontSize:13,fontWeight:700,color:'#064e3b'}}>{d.value}</span>
                  </div>
                  <div style={{height:8,background:'#f0f0f0',borderRadius:99,overflow:'hidden'}}>
                    <div style={{
                      height:'100%',borderRadius:99,
                      background:`linear-gradient(90deg,#064e3b,#34d399)`,
                      width:`${users.length ? (d.value/users.length*100) : 0}%`,
                      transition:'width .6s ease',
                    }}/>
                  </div>
                </div>
              ))}
            </div>
          ) : <div style={{color:'#9ca3af',fontSize:13}}>No user data</div>}
        </div>

        <div className="card">
          <div style={{fontFamily:'Sora,sans-serif',fontWeight:700,fontSize:15,color:'#064e3b',marginBottom:16}}>Recent Users</div>
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead><tr><th>Name</th><th>Email</th><th>Age</th><th>Gender</th><th>Role</th></tr></thead>
              <tbody>
                {users.slice(0,8).map(u=>(
                  <tr key={u.id}>
                    <td style={{fontWeight:600}}>{u.name}</td>
                    <td style={{color:'#6b7280'}}>{u.email}</td>
                    <td>{u.age||'—'}</td>
                    <td>{u.gender||'—'}</td>
                    <td><span className={`badge ${u.role==='ADMIN'?'badge-orange':'badge-green'}`}>{u.role}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="font-bold text-[15px] font-['Sora'] text-emerald-900 mb-4">Top At-Risk Users (By Active Alerts)</div>
        {atRiskUsers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead><tr><th>User</th><th>Email</th><th>Active Alerts</th><th>Priority</th></tr></thead>
              <tbody>
                {atRiskUsers.map(u => (
                  <tr key={u.id}>
                    <td style={{fontWeight:600}}>{u.name}</td>
                    <td style={{color:'#6b7280'}}>{u.email}</td>
                    <td>{u.alerts}</td>
                    <td>
                      <span className={`badge ${u.alerts >= 3 ? 'badge-red' : u.alerts === 2 ? 'badge-orange' : 'badge-yellow'}`}>
                        {u.alerts >= 3 ? 'High' : u.alerts === 2 ? 'Moderate' : 'Low'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{color:'#9ca3af',fontSize:14}}>No user risk data yet.</div>
        )}
      </div>
    </div>
  )
}
