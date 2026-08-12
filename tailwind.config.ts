import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Saffron — warm and fitting for Hindu temples
        brand: {
          50:  '#FFF8F0',
          100: '#FEE9D3',
          200: '#FDD0A8',
          400: '#E8711C',
          600: '#C45A0F',
          800: '#8B3D09',
        },
        warm: {
          50:  '#FFFDF8',
          100: '#FDF6EC',
        },
      },
      fontFamily: {
        sans:    ['var(--font-sans)',    'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'Georgia',   'serif'],
      },
    },
  },
  plugins: [],
}

export default config
