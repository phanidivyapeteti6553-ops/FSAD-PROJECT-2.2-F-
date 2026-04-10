import { useState, useEffect } from 'react'
import { adminAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { Search, Trash2, Users, UserCheck } from 'lucide-react'

export default function ManageUsers() {
  const [users,  setUsers]  = useState([])
  const [search, setSearch] = useState('')
  const [loading,setLoading]= useState(true)

  useEffect(() => {
    adminAPI.getUsers()
      .then(r => setUsers(r.data))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete user "${name}"? This cannot be undone.`)) return
    try {
      await adminAPI.deleteUser(id)
      setUsers(u => u.filter(x => x.id !== id))
      toast.success(`${name} deleted`)
    } catch { toast.error('Failed to delete user') }
  }

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  )

  const totalUsers  = users.filter(u=>u.role==='USER').length
  const totalAdmins = users.filter(u=>u.role==='ADMIN').length

  const bmi = (w, h) => w && h ? (w / Math.pow(h/100, 2)).toFixed(1) : null

  if (loading) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'60vh',color:'#064e3b',fontFamily:'Sora,sans-serif'}}>Loading users…</div>

  return (
    <div style={{display:'flex',flexDirection:'column',gap:20}} className="fade-up">
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <div>
          <h1 style={{fontFamily:'Sora,sans-serif',fontSize:26,fontWeight:800,color:'#064e3b'}}>Manage Users</h1>
          <p style={{color:'#6b7280',fontSize:14,marginTop:3}}>{users.length} total registered users</p>
        </div>
        <div style={{display:'flex',gap:12}}>
          <div style={{background:'#f0fdf4',border:'1px solid #bbf7d0',borderRadius:10,padding:'10px 18px',textAlign:'center'}}>
            <div style={{fontFamily:'Sora,sans-serif',fontWeight:800,fontSize:20,color:'#064e3b'}}>{totalUsers}</div>
            <div style={{fontSize:11,color:'#6b7280',fontWeight:600}}>Users</div>
          </div>
          <div style={{background:'#fff7ed',border:'1px solid #fed7aa',borderRadius:10,padding:'10px 18px',textAlign:'center'}}>
            <div style={{fontFamily:'Sora,sans-serif',fontWeight:800,fontSize:20,color:'#f97316'}}>{totalAdmins}</div>
            <div style={{fontSize:11,color:'#6b7280',fontWeight:600}}>Admins</div>
          </div>
        </div>
      </div>

      <div style={{position:'relative',maxWidth:380}}>
        <Search size={16} style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'#9ca3af'}}/>
        <input className="input" placeholder="Search by name or email…" value={search}
          onChange={e=>setSearch(e.target.value)} style={{paddingLeft:38}}/>
      </div>

      <div className="card" style={{padding:0,overflow:'hidden'}}>
        <table className="table">
          <thead><tr>
            <th>User</th><th>Email</th><th>Age</th><th>Gender</th><th>Weight</th><th>Height</th><th>BMI</th><th>Role</th><th>Joined</th><th></th>
          </tr></thead>
          <tbody>
            {filtered.map(u => {
              const b = bmi(u.weight, u.height)
              const bmiColor = !b?'#9ca3af': b<18.5?'#3b82f6': b<25?'#22c55e': b<30?'#f97316':'#ef4444'
              return (
                <tr key={u.id}>
                  <td>
                    <div style={{display:'flex',alignItems:'center',gap:10}}>
                      <div style={{
                        width:34,height:34,borderRadius:'50%',flexShrink:0,
                        background:'linear-gradient(135deg,#34d399,#059669)',
                        display:'flex',alignItems:'center',justifyContent:'center',
                        color:'#fff',fontWeight:700,fontSize:13,
                      }}>{u.name?.[0]?.toUpperCase()}</div>
                      <span style={{fontWeight:600}}>{u.name}</span>
                    </div>
                  </td>
                  <td style={{color:'#6b7280',fontSize:13}}>{u.email}</td>
                  <td>{u.age||'—'}</td>
                  <td>{u.gender||'—'}</td>
                  <td>{u.weight ? `${u.weight} kg` : '—'}</td>
                  <td>{u.height ? `${u.height} cm` : '—'}</td>
                  <td><span style={{fontWeight:700,color:bmiColor}}>{b||'—'}</span></td>
                  <td><span className={`badge ${u.role==='ADMIN'?'badge-orange':'badge-green'}`}>{u.role}</span></td>
                  <td style={{color:'#9ca3af',fontSize:12}}>
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}) : '—'}
                  </td>
                  <td>
                    {u.role !== 'ADMIN' && (
                      <button onClick={()=>handleDelete(u.id,u.name)} className="btn btn-danger" style={{padding:'5px 10px',fontSize:12}}>
                        <Trash2 size={12}/>
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div style={{padding:32,textAlign:'center',color:'#9ca3af'}}>No users found</div>
        )}
      </div>
    </div>
  )
}
