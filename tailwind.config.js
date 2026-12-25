export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        night: '#06111F',
        glacier: '#0C1E33',
        card: '#0E2136',
        snow: '#F1F7FC',
        ice: '#7DD3FC',
        frost: '#BAE6FD',
        paid: '#34D399',
        warn: '#FBBF24',
        due: '#FB7185',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glass: 'inset 0 1px 0 rgba(255,255,255,0.14), 0 12px 40px -12px rgba(2,8,20,0.65)',
        glow: '0 0 28px -6px rgba(125,211,252,0.45)',
      },
    },
  },
}
