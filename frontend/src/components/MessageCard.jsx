// src/components/MessageCard.jsx
import { getEmotion, getSentiment, timeAgo, confidencePct } from '../utils/emotions'

export default function MessageCard({ msg, animate = false }) {
  const em = getEmotion(msg.emotion)
  const se = getSentiment(msg.sentiment)

  return (
    <div
      className={animate ? 'card-enter' : ''}
      style={{
        background: 'rgba(22,24,34,0.7)',
        border: `1px solid ${em.border}`,
        borderRadius: 14,
        padding: '16px 18px',
        marginBottom: 10,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Left emotion bar */}
      <div style={{
        position: 'absolute', left: 0, top: 0, bottom: 0,
        width: 3, background: em.color, borderRadius: '0 0 0 0',
      }} />

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        {/* Avatar + name */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 10,
            background: `${em.color}22`,
            border: `1px solid ${em.color}44`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, flexShrink: 0,
          }}>
            {em.emoji}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#E2E8F0', fontFamily: 'Syne' }}>
                @{msg.username || msg.firstName || 'unknown'}
              </span>
              {msg.chatName && msg.chatName !== 'Manual Analysis' && (
                <span style={{
                  fontSize: 10, color: '#475569',
                  background: 'rgba(255,255,255,0.05)',
                  padding: '2px 7px', borderRadius: 20,
                  fontFamily: 'JetBrains Mono',
                }}>
                  {msg.chatName}
                </span>
              )}
              {msg.source === 'MANUAL' && (
                <span style={{
                  fontSize: 10, color: '#9B5CF6',
                  background: 'rgba(155,92,246,0.12)',
                  padding: '2px 7px', borderRadius: 20,
                  fontFamily: 'JetBrains Mono',
                }}>
                  manual
                </span>
              )}
            </div>
            <div style={{ fontSize: 13, color: '#94A3B8', marginTop: 4, lineHeight: 1.5, wordBreak: 'break-word' }}>
              {msg.text}
            </div>
          </div>
        </div>

        {/* Right badges */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6, flexShrink: 0 }}>
          <span style={{
            fontSize: 11, fontWeight: 600, color: em.color,
            background: em.bg, border: `1px solid ${em.border}`,
            padding: '3px 10px', borderRadius: 20,
            fontFamily: 'JetBrains Mono', whiteSpace: 'nowrap',
          }}>
            {em.emoji} {em.label}
          </span>
          <span style={{
            fontSize: 11, color: se.color,
            background: `${se.color}12`,
            padding: '3px 10px', borderRadius: 20,
            fontFamily: 'JetBrains Mono',
          }}>
            {se.icon} {se.label}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 11, color: '#475569', fontFamily: 'JetBrains Mono' }}>
              {confidencePct(msg.confidence)} conf
            </span>
          </div>
          <span style={{ fontSize: 11, color: '#334155', fontFamily: 'JetBrains Mono' }}>
            {timeAgo(msg.createdAt)}
          </span>
        </div>
      </div>

      {/* Confidence bar */}
      <div style={{ marginTop: 12, height: 2, background: 'rgba(255,255,255,0.05)', borderRadius: 2 }}>
        <div style={{
          height: '100%', width: confidencePct(msg.confidence),
          background: `linear-gradient(90deg, ${em.color}80, ${em.color})`,
          borderRadius: 2, transition: 'width 0.8s ease',
        }} />
      </div>
    </div>
  )
}
