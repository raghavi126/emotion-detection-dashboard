// src/pages/Groups.jsx
import { useState, useEffect } from 'react'
import { fetchGroups } from '../utils/api'
import { EMOTIONS } from '../utils/emotions'
import PageHeader from '../components/PageHeader'

function GroupCard({ group }) {
  const totalEm = Object.values(group.emotions || {}).reduce((a, b) => a + Number(b), 0)
  const dominant = Object.entries(group.emotions || {})
    .sort((a, b) => Number(b[1]) - Number(a[1]))[0]
  const domEm = dominant ? EMOTIONS[dominant[0]] : EMOTIONS.NEUTRAL
  const sentiment = group.avgSentiment || 0
  const sentColor = sentiment > 0.1 ? '#06D6A0' : sentiment < -0.1 ? '#F43F5E' : '#64748B'
  const sentLabel = sentiment > 0.1 ? 'Positive' : sentiment < -0.1 ? 'Negative' : 'Neutral'

  return (
    <div style={{
      background: 'rgba(22,24,34,0.7)',
      border: `1px solid ${domEm.border}`,
      borderRadius: 16, padding: '22px 24px',
      transition: 'all 0.2s ease',
      position: 'relative', overflow: 'hidden',
    }}
    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = `0 8px 32px ${domEm.color}20` }}
    onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}
    >
      {/* BG glow */}
      <div style={{
        position: 'absolute', top: -20, right: -20, width: 120, height: 120,
        background: `radial-gradient(circle, ${domEm.color}15, transparent 70%)`,
        pointerEvents: 'none',
      }} />

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 18 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10,
              background: `${domEm.color}20`, border: `1px solid ${domEm.border}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18,
            }}>
              {domEm.emoji}
            </div>
            <div>
              <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, color: '#F1F5F9' }}>
                {group.name || `Group ${group.chatId}`}
              </div>
              <div style={{ fontSize: 10, color: '#334155', fontFamily: 'JetBrains Mono', marginTop: 2 }}>
                ID: {group.chatId}
              </div>
            </div>
          </div>
        </div>
        <span style={{
          fontSize: 10, padding: '3px 10px', borderRadius: 20,
          background: group.isActive ? 'rgba(6,214,160,0.12)' : 'rgba(244,63,94,0.1)',
          color: group.isActive ? '#06D6A0' : '#F43F5E',
          border: `1px solid ${group.isActive ? 'rgba(6,214,160,0.3)' : 'rgba(244,63,94,0.3)'}`,
          fontFamily: 'JetBrains Mono',
        }}>
          {group.isActive ? '● Active' : '○ Inactive'}
        </span>
      </div>

      {/* Stats row */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 18 }}>
        {[
          { label: 'Messages', value: group.messageCount || 0, color: '#4F9CF9' },
          { label: 'Members',  value: group.memberCount || 0,  color: '#9B5CF6' },
          { label: 'Sentiment', value: sentLabel,              color: sentColor  },
        ].map(s => (
          <div key={s.label} style={{
            flex: 1, padding: '10px 12px', borderRadius: 10,
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.05)',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: 18, fontWeight: 800, fontFamily: 'Syne', color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 10, color: '#475569', marginTop: 2, fontFamily: 'JetBrains Mono' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Emotion breakdown mini-bars */}
      {totalEm > 0 && (
        <div>
          <div style={{ fontSize: 10, color: '#475569', marginBottom: 8, fontFamily: 'JetBrains Mono', letterSpacing: 1 }}>
            EMOTION DISTRIBUTION
          </div>
          <div style={{ display: 'flex', height: 8, borderRadius: 4, overflow: 'hidden', gap: 1 }}>
            {Object.entries(group.emotions || {})
              .filter(([, c]) => Number(c) > 0)
              .sort((a, b) => Number(b[1]) - Number(a[1]))
              .map(([key, count]) => {
                const em = EMOTIONS[key]
                const pct = Math.round(Number(count) / totalEm * 100)
                return (
                  <div key={key} title={`${em?.label}: ${pct}%`} style={{
                    height: '100%', width: `${pct}%`,
                    background: em?.color || '#64748B',
                    transition: 'width 0.8s ease',
                  }} />
                )
              })}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 10px', marginTop: 8 }}>
            {Object.entries(group.emotions || {})
              .filter(([, c]) => Number(c) > 0)
              .sort((a, b) => Number(b[1]) - Number(a[1]))
              .slice(0, 4)
              .map(([key, count]) => {
                const em = EMOTIONS[key]
                return (
                  <span key={key} style={{ fontSize: 11, color: em?.color, fontFamily: 'JetBrains Mono' }}>
                    {em?.emoji} {count}
                  </span>
                )
              })}
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{ marginTop: 14, fontSize: 10, color: '#334155', fontFamily: 'JetBrains Mono' }}>
        Last active: {group.lastActivity ? new Date(group.lastActivity).toLocaleString() : 'N/A'}
      </div>
    </div>
  )
}

export default function Groups() {
  const [groups, setGroups] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchGroups().then(setGroups).catch(console.error).finally(() => setLoading(false))
  }, [])

  return (
    <div style={{ padding: '32px 36px', maxWidth: 1200 }}>
      <PageHeader
        title="Telegram Groups"
        subtitle="Monitor and analyze connected Telegram groups"
        right={
          <div style={{
            padding: '8px 16px', borderRadius: 10,
            background: 'rgba(79,156,249,0.1)', border: '1px solid rgba(79,156,249,0.2)',
            fontSize: 12, color: '#4F9CF9', fontFamily: 'JetBrains Mono',
          }}>
            {groups.length} groups
          </div>
        }
      />

      {/* Setup guide card */}
      <div style={{
        background: 'rgba(79,156,249,0.05)',
        border: '1px solid rgba(79,156,249,0.15)',
        borderRadius: 14, padding: '18px 22px',
        marginBottom: 24,
      }}>
        <div style={{ fontFamily: 'Syne', fontWeight: 700, color: '#4F9CF9', marginBottom: 10, fontSize: 14 }}>
          📱 How to add your bot to a Telegram group
        </div>
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          {[
            { step: '1', text: 'Create a group in telegram' },
            { step: '2', text: 'Add this bot to the group - t.me/senseemobot' },
            { step: '3', text: 'Make the bot as Admin' },
            { step: '4', text: 'Send /start in the group — analysis begins!' },
          ].map(s => (
            <div key={s.step} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 24, height: 24, borderRadius: '50%',
                background: 'rgba(79,156,249,0.2)', color: '#4F9CF9',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 700, fontFamily: 'JetBrains Mono', flexShrink: 0,
              }}>{s.step}</div>
              <span style={{ fontSize: 13, color: '#94A3B8' }}>{s.text}</span>
            </div>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#334155', fontSize: 13 }}>Loading groups...</div>
      ) : groups.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '80px 0',
          background: 'rgba(22,24,34,0.7)',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: 16,
        }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>📲</div>
          <div style={{ fontFamily: 'Syne', fontSize: 18, color: '#475569', marginBottom: 8 }}>No groups yet</div>
          <div style={{ fontSize: 13, color: '#334155' }}>Add your bot to a Telegram group to start monitoring</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
          {groups.map(g => <GroupCard key={g.id} group={g} />)}
        </div>
      )}
    </div>
  )
}
