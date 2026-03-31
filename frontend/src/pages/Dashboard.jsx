// src/pages/Dashboard.jsx
import { useState, useEffect, useCallback } from 'react'
import { fetchDashboard, fetchTrend } from '../utils/api'
import { useWebSocket } from '../hooks/useWebSocket'
import { EMOTIONS, SENTIMENTS } from '../utils/emotions'
import StatCard from '../components/StatCard'
import EmotionDonutChart from '../components/EmotionDonutChart'
import TrendChart from '../components/TrendChart'
import MessageCard from '../components/MessageCard'
import PageHeader from '../components/PageHeader'

const CARD = ({ children, style = {} }) => (
  <div style={{
    background: 'rgba(22,24,34,0.7)',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: 16, padding: '20px 22px',
    ...style,
  }}>{children}</div>
)

const CardTitle = ({ children }) => (
  <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, color: '#E2E8F0', marginBottom: 16 }}>
    {children}
  </div>
)

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [trend, setTrend] = useState(null)
  const [trendDays, setTrendDays] = useState(7)
  const [liveMessages, setLiveMessages] = useState([])
  const [loading, setLoading] = useState(true)

  const loadData = useCallback(() => {
    fetchDashboard().then(setData).catch(console.error).finally(() => setLoading(false))
  }, [])

  useEffect(() => { loadData(); const t = setInterval(loadData, 30000); return () => clearInterval(t) }, [loadData])
  useEffect(() => {
    fetchTrend(trendDays).then(r => setTrend(r.trend)).catch(console.error)
  }, [trendDays])

  const { connected } = useWebSocket(useCallback((msg) => {
    setLiveMessages(prev => [msg, ...prev].slice(0, 5))
    loadData()
  }, [loadData]))

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: '#475569' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>⬡</div>
        <div style={{ fontFamily: 'JetBrains Mono', fontSize: 13 }}>Loading dashboard...</div>
      </div>
    </div>
  )

  const eb = data?.emotionBreakdown || {}
  const sb = data?.sentimentBreakdown || {}

  return (
    <div style={{ padding: '32px 36px', maxWidth: 1400 }}>
      <PageHeader
        title="Dashboard"
        subtitle="Real-time emotion intelligence from Telegram groups"
        right={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="dot-live" />
            <span style={{ fontSize: 12, color: connected ? '#06D6A0' : '#F43F5E', fontFamily: 'JetBrains Mono' }}>
              {connected ? 'Live' : 'Polling'}
            </span>
          </div>
        }
      />

      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Messages"  value={data?.totalMessages ?? 0}  icon="◈" accent="#4F9CF9" sub="All time" />
        <StatCard label="Today"           value={data?.todayMessages ?? 0}   icon="⬡" accent="#06D6A0" sub="Messages today" />
        <StatCard label="Active Groups"   value={data?.totalGroups ?? 0}     icon="◉" accent="#9B5CF6" sub="Telegram groups" />
        <StatCard label="Members"         value={data?.totalMembers ?? 0}    icon="◎" accent="#F59E0B" sub="Tracked users" />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16, marginBottom: 24 }}>
        <CARD>
          <CardTitle>Emotion Breakdown</CardTitle>
          <EmotionDonutChart data={eb} />
        </CARD>

        <CARD>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <CardTitle>Emotion Trend</CardTitle>
            <div style={{ display: 'flex', gap: 6 }}>
              {[7, 14, 30].map(d => (
                <button key={d} onClick={() => setTrendDays(d)} style={{
                  padding: '4px 12px', borderRadius: 20, fontSize: 11, cursor: 'pointer',
                  fontFamily: 'JetBrains Mono',
                  background: trendDays === d ? '#4F9CF9' : 'rgba(255,255,255,0.05)',
                  color: trendDays === d ? '#fff' : '#64748B',
                  border: `1px solid ${trendDays === d ? '#4F9CF9' : 'rgba(255,255,255,0.08)'}`,
                  transition: 'all 0.15s',
                }}>
                  {d}d
                </button>
              ))}
            </div>
          </div>
          <TrendChart trendData={trend} />
        </CARD>
      </div>

      {/* Bottom row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Sentiment bar */}
        <CARD>
          <CardTitle>Sentiment Overview</CardTitle>
          {Object.entries(sb).length === 0 ? (
            <div style={{ color: '#334155', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>No data yet</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {Object.entries(sb).map(([key, count]) => {
                const s = SENTIMENTS[key] || SENTIMENTS.NEUTRAL
                const total = Object.values(sb).reduce((a, b) => a + Number(b), 0)
                const pct = total > 0 ? Math.round(Number(count) / total * 100) : 0
                return (
                  <div key={key}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                      <span style={{ fontSize: 13, color: s.color, fontWeight: 500 }}>{s.icon} {s.label}</span>
                      <span style={{ fontSize: 12, color: '#64748B', fontFamily: 'JetBrains Mono' }}>{count} ({pct}%)</span>
                    </div>
                    <div style={{ height: 6, background: 'rgba(255,255,255,0.05)', borderRadius: 3 }}>
                      <div style={{
                        height: '100%', width: `${pct}%`,
                        background: s.color, borderRadius: 3,
                        transition: 'width 1s ease',
                        boxShadow: `0 0 8px ${s.color}60`,
                      }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
          {/* Emotion frequency list */}
          <div style={{ marginTop: 22, borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 18 }}>
            <div style={{ fontSize: 12, color: '#475569', marginBottom: 12, fontFamily: 'JetBrains Mono', letterSpacing: 1 }}>
              EMOTION FREQUENCY
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {Object.entries(eb)
                .sort((a, b) => Number(b[1]) - Number(a[1]))
                .map(([key, count]) => {
                  const em = EMOTIONS[key]
                  if (!em || !count) return null
                  return (
                    <div key={key} style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      padding: '5px 12px', borderRadius: 20,
                      background: em.bg, border: `1px solid ${em.border}`,
                      fontSize: 12, color: em.color, fontFamily: 'JetBrains Mono',
                    }}>
                      {em.emoji} {count}
                    </div>
                  )
                })}
            </div>
          </div>
        </CARD>

        {/* Recent live feed */}
        <CARD>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <CardTitle>Recent Messages</CardTitle>
            {liveMessages.length > 0 && (
              <span style={{ fontSize: 10, color: '#06D6A0', fontFamily: 'JetBrains Mono',
                background: 'rgba(6,214,160,0.1)', padding: '2px 8px', borderRadius: 10 }}>
                {liveMessages.length} new
              </span>
            )}
          </div>
          <div style={{ maxHeight: 340, overflowY: 'auto' }}>
            {[...liveMessages, ...(data?.recentMessages || [])].slice(0, 8).map((msg, i) => (
              <MessageCard key={msg.id || i} msg={msg} animate={i < liveMessages.length} />
            ))}
            {(!data?.recentMessages?.length && !liveMessages.length) && (
              <div style={{ color: '#334155', fontSize: 13, textAlign: 'center', padding: '32px 0' }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>💬</div>
                Add bot to a Telegram group to start analyzing
              </div>
            )}
          </div>
        </CARD>
      </div>
    </div>
  )
}
