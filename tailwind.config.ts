import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#C2185B',
          light:   '#F8BBD0',
          dark:    '#880E4F',
          gold:    '#D4AF37',
          cream:   '#F5EFE6',
          border:  '#EDD5CC',
        },
      },
      fontFamily: {
        display: ['var(--font-playfair)', 'serif'],
        sans:    ['var(--font-inter)', 'system-ui', 'sans-serif'],
        accent:  ['var(--font-cormorant)', 'serif'],
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}
export default config
