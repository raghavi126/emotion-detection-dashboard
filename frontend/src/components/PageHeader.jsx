// src/components/PageHeader.jsx
export default function PageHeader({ title, subtitle, right }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      marginBottom: 28, paddingBottom: 20,
      borderBottom: '1px solid rgba(255,255,255,0.05)',
    }}>
      <div>
        <h1 style={{ margin: 0, fontFamily: 'Syne', fontSize: 26, fontWeight: 800, color: '#F1F5F9' }}>
          {title}
        </h1>
        {subtitle && (
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#475569' }}>{subtitle}</p>
        )}
      </div>
      {right}
    </div>
  )
}
