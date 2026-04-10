import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'

import Login     from './pages/Login'
import Register  from './pages/Register'
import Dashboard from './pages/user/Dashboard'
import LogMeal   from './pages/user/LogMeal'
import Alerts    from './pages/user/Alerts'
import Profile   from './pages/user/Profile'
import AdminDashboard  from './pages/admin/AdminDashboard'
import ManageFood      from './pages/admin/ManageFood'
import ManageUsers     from './pages/admin/ManageUsers'
import Recommendations from './pages/admin/Recommendations'
import Layout    from './components/Layout'

function PrivateRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth()
  if (loading) return <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'100vh', fontFamily:'Sora,sans-serif', color:'#064e3b' }}>Loading…</div>
  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && user.role !== 'ADMIN') return <Navigate to="/dashboard" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* User routes */}
        <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
          <Route index            element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="log-meal"  element={<LogMeal />} />
          <Route path="alerts"    element={<Alerts />} />
          <Route path="profile"   element={<Profile />} />
        </Route>

        {/* Admin routes */}
        <Route path="/admin" element={<PrivateRoute adminOnly><Layout /></PrivateRoute>}>
          <Route index                  element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard"       element={<AdminDashboard />} />
          <Route path="food"            element={<ManageFood />} />
          <Route path="users"           element={<ManageUsers />} />
          <Route path="recommendations" element={<Recommendations />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AuthProvider>
  )
}
