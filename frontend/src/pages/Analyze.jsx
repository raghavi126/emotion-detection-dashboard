// src/pages/Analyze.jsx
import { useState } from 'react'
import { analyzeText } from '../utils/api'
import { EMOTIONS, SENTIMENTS } from '../utils/emotions'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, PolarRadiusAxis } from 'recharts'
import PageHeader from '../components/PageHeader'

const SAMPLE_TEXTS = [
  "I'm so happy today! Everything is going wonderfully and I feel amazing!",
  "This is absolutely terrible. I can't believe how awful this situation has become.",
  "I'm really scared about what might happen. The uncertainty is making me nervous.",
  "WOW I did not see that coming at all! That's completely unexpected!",
  "I feel completely neutral about this topic. It doesn't affect me either way.",
  "I'm so angry! This is the most infuriating thing I've ever experienced!",
]

export default function Analyze() {
  const [text, setText] = useState('')
  const [username, setUsername] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [history, setHistory] = useState([])

  const handleAnalyze = async () => {
    if (!text.trim()) return
    setLoading(true); setError(null)
    try {
      const res = await analyzeText(text, username || 'analyst')
      setResult(res)
      setHistory(prev => [{ text, username: username || 'analyst', ...res, ts: new Date() }, ...prev].slice(0, 10))
    } catch (e) {
      setError('Backend offline — start the Spring Boot server first.')
    } finally {
      setLoading(false)
    }
  }

  const em = result ? EMOTIONS[result.emotion] || EMOTIONS.NEUTRAL : null
  const se = result ? SENTIMENTS[result.sentiment] || SENTIMENTS.NEUTRAL : null

  // Radar data — simulate scores for all emotions based on result
  const radarData = Object.entries(EMOTIONS).map(([key, val]) => ({
    emotion: val.emoji + ' ' + val.label,
    score: result?.emotion === key ? Math.round((result.confidence || 0.5) * 100) : Math.round(Math.random() * 15),
  }))

  return (
    <div style={{ padding: '32px 36px', maxWidth: 960 }}>
      <PageHeader
        title="Text Analyzer"
        subtitle="Manually analyze any text for emotion and sentiment"
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Left: Input */}
        <div>
          <div style={{
            background: 'rgba(22,24,34,0.7)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: 16, padding: '22px',
          }}>
            <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, color: '#E2E8F0', marginBottom: 16 }}>
              Input Text
            </div>

            {/* Username */}
            <input
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="Username (optional)"
              style={{
                width: '100%', padding: '9px 14px',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 8, color: '#94A3B8', fontSize: 13,
                fontFamily: 'DM Sans', marginBottom: 10, outline: 'none',
                boxSizing: 'border-box',
              }}
              onFocus={e => e.target.style.borderColor = 'rgba(79,156,249,0.4)'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
            />

            {/* Textarea */}
            <textarea
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && e.ctrlKey) handleAnalyze() }}
              placeholder="Type or paste any text to analyze emotions…"
              rows={5}
              style={{
                width: '100%', padding: '12px 14px',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 10, color: '#E2E8F0', fontSize: 14,
                fontFamily: 'DM Sans', resize: 'vertical', outline: 'none',
                lineHeight: 1.6, boxSizing: 'border-box',
                transition: 'border-color 0.2s',
              }}
              onFocus={e => e.target.style.borderColor = 'rgba(79,156,249,0.4)'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
              <span style={{ fontSize: 11, color: '#334155', fontFamily: 'JetBrains Mono' }}>
                {text.length} chars · Ctrl+Enter to analyze
              </span>
              <button
                onClick={handleAnalyze}
                disabled={loading || !text.trim()}
                style={{
                  padding: '10px 24px', borderRadius: 10, cursor: 'pointer',
                  background: loading || !text.trim() ? 'rgba(79,156,249,0.2)' : 'linear-gradient(135deg,#4F9CF9,#9B5CF6)',
                  color: '#fff', border: 'none', fontSize: 14, fontWeight: 600,
                  fontFamily: 'Syne', transition: 'all 0.2s',
                  opacity: loading || !text.trim() ? 0.5 : 1,
                }}
              >
                {loading ? 'Analyzing…' : 'Analyze →'}
              </button>
            </div>

            {error && (
              <div style={{
                marginTop: 12, padding: '10px 14px',
                background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)',
                borderRadius: 8, fontSize: 12, color: '#F43F5E',
              }}>
                ⚠ {error}
              </div>
            )}

            {/* Sample texts */}
            <div style={{ marginTop: 20 }}>
              <div style={{ fontSize: 11, color: '#475569', marginBottom: 8, fontFamily: 'JetBrains Mono', letterSpacing: 1 }}>
                SAMPLE TEXTS
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {SAMPLE_TEXTS.map((s, i) => (
                  <button key={i} onClick={() => setText(s)} style={{
                    textAlign: 'left', padding: '8px 12px', borderRadius: 8,
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.05)',
                    color: '#64748B', fontSize: 12, cursor: 'pointer',
                    fontFamily: 'DM Sans', lineHeight: 1.4,
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { e.target.style.color = '#94A3B8'; e.target.style.borderColor = 'rgba(255,255,255,0.1)' }}
                  onMouseLeave={e => { e.target.style.color = '#64748B'; e.target.style.borderColor = 'rgba(255,255,255,0.05)' }}
                  >
                    {s.slice(0, 60)}…
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Result */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Main result */}
          <div style={{
            background: result ? em.bg : 'rgba(22,24,34,0.7)',
            border: `1px solid ${result ? em.border : 'rgba(255,255,255,0.06)'}`,
            borderRadius: 16, padding: '22px',
            minHeight: 180,
            display: 'flex', alignItems: 'center', justifyContent: result ? 'flex-start' : 'center',
            flexDirection: 'column',
            transition: 'all 0.4s ease',
          }}>
            {!result ? (
              <div style={{ textAlign: 'center', color: '#334155' }}>
                <div style={{ fontSize: 40, marginBottom: 10 }}>🔬</div>
                <div style={{ fontSize: 13 }}>Result will appear here</div>
              </div>
            ) : (
              <div style={{ width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
                  <div style={{
                    width: 60, height: 60, borderRadius: 16,
                    background: `${em.color}22`, border: `2px solid ${em.color}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28,
                  }}>
                    {em.emoji}
                  </div>
                  <div>
                    <div style={{ fontFamily: 'Syne', fontSize: 26, fontWeight: 800, color: em.color }}>
                      {em.label}
                    </div>
                    <div style={{ fontSize: 13, color: '#64748B' }}>Detected emotion</div>
                  </div>
                </div>
                {/* Confidence */}
                <div style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                    <span style={{ fontSize: 12, color: '#64748B', fontFamily: 'JetBrains Mono' }}>Confidence</span>
                    <span style={{ fontSize: 12, color: em.color, fontFamily: 'JetBrains Mono', fontWeight: 700 }}>
                      {Math.round((result.confidence || 0) * 100)}%
                    </span>
                  </div>
                  <div style={{ height: 8, background: 'rgba(255,255,255,0.08)', borderRadius: 4 }}>
                    <div style={{
                      height: '100%', width: `${Math.round((result.confidence || 0) * 100)}%`,
                      background: `linear-gradient(90deg, ${em.color}80, ${em.color})`,
                      borderRadius: 4, boxShadow: `0 0 8px ${em.color}60`,
                      transition: 'width 1s ease',
                    }} />
                  </div>
                </div>
                {/* Sentiment */}
                <div style={{ display: 'flex', gap: 10 }}>
                  <div style={{
                    flex: 1, padding: '10px', borderRadius: 10,
                    background: `${se.color}12`, border: `1px solid ${se.color}30`,
                    textAlign: 'center',
                  }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: se.color, fontFamily: 'Syne' }}>{se.icon} {se.label}</div>
                    <div style={{ fontSize: 10, color: '#475569', fontFamily: 'JetBrains Mono' }}>Sentiment</div>
                  </div>
                  <div style={{
                    flex: 1, padding: '10px', borderRadius: 10,
                    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)',
                    textAlign: 'center',
                  }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: '#E2E8F0', fontFamily: 'Syne' }}>
                      {(result.sentimentScore > 0 ? '+' : '') + Number(result.sentimentScore || 0).toFixed(2)}
                    </div>
                    <div style={{ fontSize: 10, color: '#475569', fontFamily: 'JetBrains Mono' }}>Score</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Radar chart */}
          {result && (
            <div style={{
              background: 'rgba(22,24,34,0.7)',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: 16, padding: '18px 22px',
            }}>
              <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 13, color: '#94A3B8', marginBottom: 8 }}>
                Emotion Distribution
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.06)" />
                  <PolarAngleAxis dataKey="emotion" tick={{ fill: '#475569', fontSize: 9 }} />
                  <PolarRadiusAxis tick={false} axisLine={false} />
                  <Radar name="Score" dataKey="score" stroke={em?.color} fill={em?.color} fillOpacity={0.2} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* History */}
      {history.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, color: '#E2E8F0', marginBottom: 14 }}>
            Analysis History
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {history.map((h, i) => {
              const hEm = EMOTIONS[h.emotion] || EMOTIONS.NEUTRAL
              return (
                <div key={i} style={{
                  background: 'rgba(22,24,34,0.7)',
                  border: `1px solid ${hEm.border}`,
                  borderRadius: 12, padding: '12px 16px',
                  display: 'flex', alignItems: 'center', gap: 12,
                }}>
                  <span style={{ fontSize: 18 }}>{hEm.emoji}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, color: '#94A3B8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {h.text}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                    <span style={{ fontSize: 11, color: hEm.color, fontFamily: 'JetBrains Mono',
                      background: hEm.bg, border: `1px solid ${hEm.border}`,
                      padding: '2px 8px', borderRadius: 20 }}>
                      {hEm.label}
                    </span>
                    <span style={{ fontSize: 11, color: '#475569', fontFamily: 'JetBrains Mono' }}>
                      {Math.round((h.confidence || 0) * 100)}%
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
