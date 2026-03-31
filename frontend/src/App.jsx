import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Dashboard from './pages/Dashboard'
import Messages from './pages/Messages'
import Groups from './pages/Groups'
import Analyze from './pages/Analyze'
import { checkHealth } from './utils/api'

const NAV = [
  { to: '/',         label: 'Dashboard',  icon: '⬡' },
  { to: '/messages', label: 'Messages',   icon: '◈' },
  { to: '/groups',   label: 'Groups',     icon: '◉' },
  { to: '/analyze',  label: 'Analyzer',   icon: '◎' },
]

function Sidebar({ apiOnline }) {
  const loc = useLocation()
  return (
    <aside style={{
      width: 220, minHeight: '100vh', background: '#0F1117',
      borderRight: '1px solid rgba(255,255,255,0.05)',
      display: 'flex', flexDirection: 'column', padding: '24px 0',
      position: 'fixed', left: 0, top: 0, zIndex: 100,
    }}>
      <div style={{ padding: '0 24px 32px' }}>
        <div style={{ fontFamily: 'Syne', fontSize: 22, fontWeight: 800, color: '#fff' }}>
          Emo<span style={{ color: '#4F9CF9' }}>Sense</span>
        </div>
        <div style={{ fontSize: 11, color: '#4F9CF9', marginTop: 4, letterSpacing: 2, fontFamily: 'JetBrains Mono' }}>
          EMOTION INTELLIGENCE
        </div>
      </div>

      <nav style={{ flex: 1 }}>
        {NAV.map(n => {
          const active = loc.pathname === n.to
          return (
            <NavLink key={n.to} to={n.to} style={{ textDecoration: 'none' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '11px 24px', margin: '2px 12px', borderRadius: 10,
                color: active ? '#fff' : '#64748B',
                background: active ? 'rgba(79,156,249,0.12)' : 'transparent',
                borderLeft: active ? '2px solid #4F9CF9' : '2px solid transparent',
                fontSize: 14, fontWeight: active ? 600 : 400,
                transition: 'all 0.18s ease', cursor: 'pointer',
              }}>
                <span style={{ fontSize: 16, opacity: 0.9 }}>{n.icon}</span>
                {n.label}
              </div>
            </NavLink>
          )
        })}
      </nav>

      <div style={{ padding: '0 24px 8px' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '10px 14px', borderRadius: 10,
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.06)',
        }}>
          <div style={{
            width: 8, height: 8, borderRadius: '50%',
            background: apiOnline ? '#06D6A0' : '#F43F5E',
            boxShadow: apiOnline ? '0 0 8px rgba(6,214,160,0.6)' : 'none',
          }} />
          <span style={{ fontSize: 12, color: '#64748B', fontFamily: 'JetBrains Mono' }}>
            API {apiOnline ? 'Online' : 'Offline'}
          </span>
        </div>
      </div>

      <div style={{ padding: '12px 24px 0', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ fontSize: 10, color: '#334155', fontFamily: 'JetBrains Mono', lineHeight: 1.8 }}>
          <div>NLP + Deep Learning</div>
          <div>BERT • GRU • LSTM</div>
        </div>
      </div>
    </aside>
  )
}

export default function App() {
  const [apiOnline, setApiOnline] = useState(false)

  useEffect(() => {
    const ping = () => checkHealth().then(() => setApiOnline(true)).catch(() => setApiOnline(false))
    ping()
    const t = setInterval(ping, 15000)
    return () => clearInterval(t)
  }, [])

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div style={{ display: 'flex', minHeight: '100vh', background: '#0A0B0F' }}>
        <Sidebar apiOnline={apiOnline} />
        <main style={{ marginLeft: 220, flex: 1, minHeight: '100vh' }}>
          <Routes>
            <Route path="/"         element={<Dashboard />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/groups"   element={<Groups />} />
            <Route path="/analyze"  element={<Analyze />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}