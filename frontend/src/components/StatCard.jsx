// src/components/StatCard.jsx
export default function StatCard({ label, value, sub, accent = '#4F9CF9', icon }) {
  return (
    <div style={{
      background: 'rgba(22,24,34,0.7)',
      border: `1px solid rgba(255,255,255,0.06)`,
      borderRadius: 16,
      padding: '22px 24px',
      position: 'relative',
      overflow: 'hidden',
      transition: 'all 0.2s ease',
    }}
    onMouseEnter={e => { e.currentTarget.style.borderColor = `${accent}40`; e.currentTarget.style.transform = 'translateY(-2px)' }}
    onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'; e.currentTarget.style.transform = 'translateY(0)' }}
    >
      {/* Glow */}
      <div style={{
        position: 'absolute', top: 0, right: 0,
        width: 80, height: 80,
        background: `radial-gradient(circle at 100% 0%, ${accent}20, transparent 70%)`,
        pointerEvents: 'none',
      }} />
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: 12, color: '#64748B', letterSpacing: 1, textTransform: 'uppercase', fontFamily: 'JetBrains Mono', marginBottom: 8 }}>
            {label}
          </div>
          <div style={{ fontSize: 36, fontWeight: 800, fontFamily: 'Syne', color: '#F1F5F9', lineHeight: 1 }}>
            {value ?? '—'}
          </div>
          {sub && (
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 6 }}>{sub}</div>
          )}
        </div>
        {icon && (
          <div style={{
            width: 42, height: 42, borderRadius: 12,
            background: `${accent}18`,
            border: `1px solid ${accent}30`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 20,
          }}>
            {icon}
          </div>
        )}
      </div>
    </div>
  )
}
