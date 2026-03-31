// src/components/TrendChart.jsx
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { EMOTIONS } from '../utils/emotions'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: '#161822', border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: 10, padding: '10px 14px',
      fontFamily: 'DM Sans', fontSize: 13,
    }}>
      <div style={{ color: '#94A3B8', marginBottom: 6, fontFamily: 'JetBrains Mono', fontSize: 11 }}>{label}</div>
      {payload.map(p => (
        <div key={p.dataKey} style={{ color: p.color, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
          <span>{EMOTIONS[p.dataKey]?.emoji}</span>
          <span>{EMOTIONS[p.dataKey]?.label}: <b>{p.value}</b></span>
        </div>
      ))}
    </div>
  )
}

export default function TrendChart({ trendData }) {
  // Convert { date: { EMOTION: count } } → flat array for recharts
  const chartData = Object.entries(trendData || {}).map(([date, emotions]) => ({
    date: date.slice(5), // MM-DD
    ...emotions,
  }))

  const emotionKeys = Object.keys(EMOTIONS)

  if (!chartData.length) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200, color: '#334155', fontSize: 13 }}>
      No trend data yet
    </div>
  )

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
        <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} />
        {emotionKeys.map(key => (
          <Line key={key} type="monotone" dataKey={key}
            stroke={EMOTIONS[key].color} strokeWidth={2}
            dot={false} activeDot={{ r: 4, fill: EMOTIONS[key].color }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  )
}
