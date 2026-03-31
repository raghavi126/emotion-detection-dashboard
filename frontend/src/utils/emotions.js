// src/utils/emotions.js

export const EMOTIONS = {
  HAPPINESS: { label: 'Happiness', emoji: '😊', color: '#F59E0B', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.3)' },
  SADNESS:   { label: 'Sadness',   emoji: '😢', color: '#4F9CF9', bg: 'rgba(79,156,249,0.12)',  border: 'rgba(79,156,249,0.3)' },
  ANGER:     { label: 'Anger',     emoji: '😠', color: '#F43F5E', bg: 'rgba(244,63,94,0.12)',   border: 'rgba(244,63,94,0.3)' },
  FEAR:      { label: 'Fear',      emoji: '😨', color: '#9B5CF6', bg: 'rgba(155,92,246,0.12)',  border: 'rgba(155,92,246,0.3)' },
  SURPRISE:  { label: 'Surprise',  emoji: '😲', color: '#06D6A0', bg: 'rgba(6,214,160,0.12)',   border: 'rgba(6,214,160,0.3)' },
  DISGUST:   { label: 'Disgust',   emoji: '🤢', color: '#84CC16', bg: 'rgba(132,204,22,0.12)',  border: 'rgba(132,204,22,0.3)' },
  NEUTRAL:   { label: 'Neutral',   emoji: '😐', color: '#64748B', bg: 'rgba(100,116,139,0.12)', border: 'rgba(100,116,139,0.3)' },
}

export const SENTIMENTS = {
  POSITIVE: { label: 'Positive', color: '#06D6A0', icon: '↑' },
  NEGATIVE: { label: 'Negative', color: '#F43F5E', icon: '↓' },
  NEUTRAL:  { label: 'Neutral',  color: '#64748B', icon: '→' },
}

export function getEmotion(key) {
  return EMOTIONS[key] || EMOTIONS.NEUTRAL
}

export function getSentiment(key) {
  return SENTIMENTS[key] || SENTIMENTS.NEUTRAL
}

export function timeAgo(dateStr) {
  if (!dateStr) return ''
  const diff = Date.now() - new Date(dateStr).getTime()
  const s = Math.floor(diff / 1000)
  if (s < 60) return `${s}s ago`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

export function confidencePct(v) {
  return `${Math.round((v || 0) * 100)}%`
}
