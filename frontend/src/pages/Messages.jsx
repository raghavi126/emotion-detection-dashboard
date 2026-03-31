// src/pages/Messages.jsx
import { useState, useEffect, useCallback, useRef } from 'react'
import { fetchMessages, searchMessages } from '../utils/api'
import { useWebSocket } from '../hooks/useWebSocket'
import { EMOTIONS } from '../utils/emotions'
import MessageCard from '../components/MessageCard'
import PageHeader from '../components/PageHeader'

export default function Messages() {
  const [messages, setMessages] = useState([])
  const [liveNew, setLiveNew] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterEmotion, setFilterEmotion] = useState('ALL')
  const [page, setPage] = useState(0)
  const [searching, setSearching] = useState(false)
  const searchTimer = useRef(null)

  const load = useCallback((p = 0) => {
    setLoading(true)
    fetchMessages(p, 30)
      .then(data => { setMessages(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  useEffect(() => { load(0) }, [load])

  // Live messages via WS
  const { connected } = useWebSocket(useCallback((msg) => {
    setLiveNew(prev => [msg, ...prev].slice(0, 20))
  }, []))

  // Search
  useEffect(() => {
    if (!search.trim()) { load(0); return }
    clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => {
      setSearching(true)
      searchMessages(search).then(data => { setMessages(data); setSearching(false) })
    }, 400)
  }, [search, load])

  const allMessages = [...liveNew, ...messages]
  const displayed = allMessages.filter(m =>
    filterEmotion === 'ALL' || m.emotion === filterEmotion
  )

  return (
    <div style={{ padding: '32px 36px', maxWidth: 960 }}>
      <PageHeader
        title="Messages"
        subtitle="All analyzed messages from Telegram groups"
      />

      {/* Controls */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        {/* Search */}
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#475569', fontSize: 14 }}>⌕</span>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search messages..."
            style={{
              width: '100%', padding: '10px 14px 10px 38px',
              background: 'rgba(22,24,34,0.7)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 10, color: '#E2E8F0', fontSize: 13,
              fontFamily: 'DM Sans', outline: 'none',
              transition: 'border-color 0.2s',
            }}
            onFocus={e => e.target.style.borderColor = 'rgba(79,156,249,0.4)'}
            onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
          />
          {searching && (
            <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 11, color: '#475569' }}>
              searching...
            </span>
          )}
        </div>

        {/* Emotion filter pills */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          {['ALL', ...Object.keys(EMOTIONS)].map(key => {
            const em = EMOTIONS[key]
            const active = filterEmotion === key
            return (
              <button key={key} onClick={() => setFilterEmotion(key)} style={{
                padding: '7px 13px', borderRadius: 20, cursor: 'pointer',
                fontSize: 12, fontFamily: 'JetBrains Mono',
                background: active ? (em?.bg || 'rgba(79,156,249,0.15)') : 'rgba(255,255,255,0.04)',
                color: active ? (em?.color || '#4F9CF9') : '#64748B',
                border: `1px solid ${active ? (em?.border || 'rgba(79,156,249,0.3)') : 'rgba(255,255,255,0.06)'}`,
                transition: 'all 0.15s',
              }}>
                {key === 'ALL' ? 'All' : `${em.emoji} ${em.label}`}
              </button>
            )
          })}
        </div>
      </div>

      {/* Count */}
      <div style={{ fontSize: 12, color: '#475569', marginBottom: 16, fontFamily: 'JetBrains Mono' }}>
        {displayed.length} messages
        {liveNew.length > 0 && (
          <span style={{ marginLeft: 10, color: '#06D6A0', background: 'rgba(6,214,160,0.1)', padding: '2px 8px', borderRadius: 10 }}>
            +{liveNew.length} live
          </span>
        )}
      </div>

      {/* Message list */}
      {loading ? (
        <div style={{ color: '#334155', textAlign: 'center', padding: '40px 0', fontSize: 13 }}>Loading...</div>
      ) : displayed.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#334155' }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>💬</div>
          <div style={{ fontSize: 14 }}>No messages yet. Add your bot to a Telegram group!</div>
        </div>
      ) : (
        <div>
          {displayed.map((msg, i) => (
            <MessageCard key={msg.id || i} msg={msg} animate={i < liveNew.length} />
          ))}
        </div>
      )}

      {/* Load more */}
      {!search && displayed.length >= 30 && (
        <button onClick={() => { setPage(p => p + 1); load(page + 1) }} style={{
          width: '100%', padding: '12px', marginTop: 16,
          background: 'rgba(22,24,34,0.7)', border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 10, color: '#64748B', cursor: 'pointer', fontSize: 13,
          fontFamily: 'DM Sans', transition: 'all 0.15s',
        }}
        onMouseEnter={e => { e.target.style.color = '#E2E8F0'; e.target.style.borderColor = 'rgba(79,156,249,0.3)' }}
        onMouseLeave={e => { e.target.style.color = '#64748B'; e.target.style.borderColor = 'rgba(255,255,255,0.08)' }}
        >
          Load more
        </button>
      )}
    </div>
  )
}
