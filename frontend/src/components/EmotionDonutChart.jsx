// src/components/EmotionDonutChart.jsx
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { EMOTIONS } from '../utils/emotions'

const RADIAN = Math.PI / 180
const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.04) return null
  const r = innerRadius + (outerRadius - innerRadius) * 0.5
  const x = cx + r * Math.cos(-midAngle * RADIAN)
  const y = cy + r * Math.sin(-midAngle * RADIAN)
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central"
      style={{ fontSize: 11, fontFamily: 'JetBrains Mono', fontWeight: 600 }}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  )
}

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  const d = payload[0]
  return (
    <div style={{
      background: '#161822', border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: 10, padding: '10px 14px',
      fontFamily: 'DM Sans', boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
    }}>
      <div style={{ color: d.payload.color, fontWeight: 700, fontSize: 14 }}>
        {d.payload.emoji} {d.name}
      </div>
      <div style={{ color: '#94A3B8', fontSize: 13, marginTop: 2 }}>
        {d.value} messages
      </div>
    </div>
  )
}

export default function EmotionDonutChart({ data }) {
  const chartData = Object.entries(data || {}).map(([key, count]) => ({
    name: EMOTIONS[key]?.label || key,
    value: Number(count),
    color: EMOTIONS[key]?.color || '#64748B',
    emoji: EMOTIONS[key]?.emoji || '?',
  })).filter(d => d.value > 0)

  const total = chartData.reduce((s, d) => s + d.value, 0)

  if (!total) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 220, color: '#334155', fontSize: 13 }}>
      No emotion data yet
    </div>
  )

  return (
    <div style={{ position: 'relative' }}>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie data={chartData} cx="50%" cy="50%"
            innerRadius={65} outerRadius={95}
            paddingAngle={3} dataKey="value"
            labelLine={false} label={renderCustomLabel}
          >
            {chartData.map((entry, i) => (
              <Cell key={i} fill={entry.color} stroke="transparent" />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      {/* Center label */}
      <div style={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        textAlign: 'center', pointerEvents: 'none',
      }}>
        <div style={{ fontSize: 26, fontWeight: 800, fontFamily: 'Syne', color: '#F1F5F9' }}>{total}</div>
        <div style={{ fontSize: 10, color: '#475569', fontFamily: 'JetBrains Mono', letterSpacing: 1 }}>TOTAL</div>
      </div>
      {/* Legend */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', marginTop: 14, justifyContent: 'center' }}>
        {chartData.map(d => (
          <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#94A3B8' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: d.color, flexShrink: 0 }} />
            {d.emoji} {d.name}
          </div>
        ))}
      </div>
    </div>
  )
}
