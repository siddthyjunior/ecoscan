/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FCFBF7',
          100: '#F7F5EF',
          200: '#EFECE2',
          300: '#E2DDD0',
        },
        forest: {
          50: '#ECF3EE',
          100: '#D8E7DC',
          600: '#2D6A4F',
          700: '#1B4332',
          800: '#143326',
          900: '#0D2219',
        },
        sage: {
          100: '#E6EEE8',
          200: '#DDE7DF',
          400: '#84A98C',
          600: '#52796F',
          700: '#3B5951',
        },
        citrus: {
          100: '#EDF6C9',
          200: '#D9ED92',
          300: '#B5E48C',
          800: '#2B461B',
        },
        charcoal: {
          600: '#4E5852',
          700: '#343D38',
          900: '#1F2421',
        },
      },
      fontFamily: {
        sans: ['"Segoe UI"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        serif: ['Georgia', 'Cambria', '"Times New Roman"', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(27, 67, 50, 0.04), 0 8px 24px -12px rgba(31, 36, 33, 0.08)',
        receipt: '0 2px 6px rgba(27, 67, 50, 0.05), 0 18px 40px -20px rgba(31, 36, 33, 0.14)',
      },
    },
  },
  plugins: [],
};
