/**
 * Every colour is a CSS variable (channels, so opacity utilities like bg-wash/5 keep working).
 * The dark and light values live in src/app/globals.css.
 */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        app: v('app'),
        sidebar: v('sidebar'),
        editor: v('editor'),
        term: v('term'),
        line: v('line'),
        activity: v('activity'),
        titlebar: v('titlebar'),
        status: v('status'),
        fg: v('fg'),
        fg2: v('fg2'),
        muted: v('muted'),
        hover: v('hover'),
        selected: v('selected'),
        strong: v('strong'),
        wash: v('wash'),
        field: v('field'),
        codebg: v('codebg'),
        rowsel: v('rowsel'),
        searchbox: v('searchbox'),
        gbg: v('gbg'),
        gfield: v('gfield'),
        gcard: v('gcard'),
        err: v('err'),
        onaccent: v('onaccent'),
        folder: v('folder'),
        lineno: v('lineno'),
        snow: v('snow'),
        mist: v('mist'),
        dim: v('dim'),
        ic: { md: v('ic-md'), json: v('ic-json'), java: v('ic-java'), sh: v('ic-sh'), yaml: v('ic-yaml'), pdf: v('ic-pdf') },
        /* Mobile portfolio palette: a calmer, deeper take on the workspace colours. */
        ink: { 950: v('ink-950'), 900: v('ink-900'), 800: v('ink-800'), 700: v('ink-700'), line: v('ink-line'), line2: v('ink-line2') },
        syn: { green: v('syn-green'), blue: v('syn-blue'), orange: v('syn-orange'), yellow: v('syn-yellow'), purple: v('syn-purple'), cyan: v('syn-cyan'), number: v('syn-number'), keyword: v('syn-keyword') },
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
