/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Editorial wedge-serif for display, Inter for body
        display: ['Cormorant Garamond', '"Times New Roman"', 'Georgia', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        // Gallery palette — paper-white forward with refined warmth
        chalk: '#ffffff',
        bone: '#f7f4ee',
        cream: '#f0ebe0',
        ash: {
          50: '#f3f1ec',
          100: '#e7e3da',
          200: '#cfc8b8',
          300: '#a8a094',
          400: '#7b746a',
          500: '#56504a',
          600: '#3a3631',
          700: '#23211e',
          800: '#15141b',
          900: '#0c0b0a',
        },
        ink: '#0c0b0a',
        gold: '#c2914a',
        amber: '#9a6a36',
        oxblood: '#5e1f1f',
      },
      fontSize: {
        'display-xl': ['clamp(4rem, 14vw, 16rem)',  { lineHeight: '0.88', letterSpacing: '-0.04em' }],
        'display-lg': ['clamp(3rem, 9vw, 9rem)',    { lineHeight: '0.92', letterSpacing: '-0.03em' }],
        'display-md': ['clamp(2.25rem, 6vw, 5rem)', { lineHeight: '0.95', letterSpacing: '-0.02em' }],
        'display-sm': ['clamp(1.75rem, 4vw, 3rem)', { lineHeight: '1',    letterSpacing: '-0.01em' }],
      },
      letterSpacing: {
        editorial: '0.32em',
        wide2: '0.18em',
      },
      transitionTimingFunction: {
        silk: 'cubic-bezier(0.16, 1, 0.3, 1)',
        smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },
  },
  plugins: [],
}
