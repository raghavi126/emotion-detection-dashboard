/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Syne"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        ink: {
          950: '#0A0B0F',
          900: '#0F1117',
          800: '#161822',
          700: '#1E2130',
          600: '#252840',
        },
        neon: {
          blue:   '#4F9CF9',
          purple: '#9B5CF6',
          cyan:   '#06D6A0',
          amber:  '#F59E0B',
          rose:   '#F43F5E',
          lime:   '#84CC16',
        },
        emotion: {
          happiness: '#F59E0B',
          sadness:   '#4F9CF9',
          anger:     '#F43F5E',
          fear:      '#9B5CF6',
          surprise:  '#06D6A0',
          disgust:   '#84CC16',
          neutral:   '#64748B',
        }
      },
      boxShadow: {
        glow: '0 0 20px rgba(79,156,249,0.15)',
        'glow-purple': '0 0 20px rgba(155,92,246,0.2)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'fade-in': 'fadeIn 0.4s ease forwards',
        'slide-up': 'slideUp 0.4s ease forwards',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
      }
    }
  },
  plugins: []
}
