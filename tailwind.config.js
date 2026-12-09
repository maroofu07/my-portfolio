/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        app: '#1E1E1E',
        sidebar: '#252526',
        editor: '#1E1E1E',
        term: '#0C0C0C',
        line: '#383838',
        activity: '#333333',
        titlebar: '#323233',
        status: '#007ACC',
        fg: '#D4D4D4',
        fg2: '#A0A0A0',
        muted: '#858585',
        hover: '#2A2D2E',
        selected: '#37373D',
        /* Mobile portfolio palette: a calmer, deeper take on the workspace colours. */
        ink: { 950: '#0B0D10', 900: '#0F1216', 800: '#151A20', 700: '#1C222A', line: '#262D36', line2: '#364050' },
        snow: '#E8EBEF',
        mist: '#A3ADBA',
        dim: '#7D8795',
        syn: {
          green: '#6A9955',
          blue: '#9CDCFE',
          orange: '#CE9178',
          yellow: '#DCDCAA',
          purple: '#C586C0',
          cyan: '#4EC9B0',
          number: '#B5CEA8',
          keyword: '#569CD6',
        },
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', '"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      keyframes: {
        blink: { '0%,49%': { opacity: '1' }, '50%,100%': { opacity: '0' } },
      },
      animation: { blink: 'blink 1.06s steps(1) infinite' },
      screens: { short: { raw: '(max-height: 480px)' } },
    },
  },
  plugins: [],
};
