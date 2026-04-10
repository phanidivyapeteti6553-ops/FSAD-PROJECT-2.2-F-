import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from './ThemeToggle'
import {
  LayoutDashboard, Utensils, Bell, User,
  Users, Apple, BookOpen, LogOut
} from 'lucide-react'

export default function Layout() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  const userNav = [
    { to: '/dashboard', icon: <LayoutDashboard size={17}/>, label: 'Dashboard'  },
    { to: '/log-meal',  icon: <Utensils size={17}/>,        label: 'Log Meal'   },
    { to: '/alerts',    icon: <Bell size={17}/>,            label: 'Alerts'     },
    { to: '/profile',   icon: <User size={17}/>,            label: 'Profile'    },
  ]
  const adminNav = [
    { to: '/admin/dashboard',       icon: <LayoutDashboard size={17}/>, label: 'Dashboard'      },
    { to: '/admin/users',           icon: <Users size={17}/>,           label: 'Users'          },
    { to: '/admin/food',            icon: <Apple size={17}/>,           label: 'Food Items'     },
    { to: '/admin/recommendations', icon: <BookOpen size={17}/>,        label: 'Recommendations'},
  ]

  const navItems = isAdmin ? adminNav : userNav

  return (
    <div style={{ display:'flex', minHeight:'100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: 230, background: 'linear-gradient(180deg,#064e3b 0%,#065f46 100%)',
        display:'flex', flexDirection:'column', padding:'24px 16px',
        position:'sticky', top:0, height:'100vh', flexShrink:0,
      }}>
        {/* Logo */}
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:32, padding:'0 4px' }}>
          <div style={{
            width:38, height:38, borderRadius:10,
            background:'linear-gradient(135deg,#34d399,#6ee7b7)',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:18, fontWeight:900, color:'#064e3b', flexShrink:0,
          }}>N</div>
          <div>
            <div style={{ fontFamily:'Sora,sans-serif', fontWeight:800, color:'#fff', fontSize:15, lineHeight:1.1 }}>NutriBalance</div>
            <div style={{ color:'#6ee7b7', fontSize:11 }}>{isAdmin ? 'Admin Panel' : 'Health Monitor'}</div>
          </div>
          <div style={{ marginLeft:'auto' }}>
            <ThemeToggle compact />
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex:1, display:'flex', flexDirection:'column', gap:4 }}>
          {navItems.map(n => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              style={({ isActive }) => ({
                display:'flex', alignItems:'center', gap:10,
                padding:'10px 14px', borderRadius:10,
                textDecoration:'none', fontSize:14, fontWeight:500,
                color: isActive ? '#fff' : 'rgba(255,255,255,.65)',
                background: isActive ? 'rgba(255,255,255,.15)' : 'transparent',
                transition:'all .2s',
              })}>
              {n.icon} {n.label}
            </NavLink>
          ))}
        </nav>

        {/* User info + logout */}
        <div style={{ borderTop:'1px solid rgba(255,255,255,.12)', paddingTop:16, marginTop:8 }}>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12, padding:'0 4px' }}>
            <div style={{
              width:34, height:34, borderRadius:'50%',
              background:'linear-gradient(135deg,#34d399,#059669)',
              display:'flex', alignItems:'center', justifyContent:'center',
              color:'#fff', fontWeight:700, fontSize:14, flexShrink:0,
            }}>{user?.name?.[0]?.toUpperCase()}</div>
            <div style={{ overflow:'hidden' }}>
              <div style={{ color:'#fff', fontWeight:600, fontSize:13, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{user?.name}</div>
              <div style={{ color:'rgba(255,255,255,.5)', fontSize:11 }}>{user?.role}</div>
            </div>
          </div>
          <button onClick={handleLogout} style={{
            width:'100%', display:'flex', alignItems:'center', gap:8,
            padding:'9px 14px', borderRadius:10, border:'none',
            background:'rgba(255,255,255,.08)', color:'rgba(255,255,255,.7)',
            fontSize:13, fontWeight:500, transition:'all .2s',
          }}
          onMouseEnter={e=>e.currentTarget.style.background='rgba(239,68,68,.2)'}
          onMouseLeave={e=>e.currentTarget.style.background='rgba(255,255,255,.08)'}>
            <LogOut size={15}/> Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex:1, padding:'28px 32px', overflowY:'auto', minWidth:0 }}>
        <Outlet />
      </main>
    </div>
  )
}
