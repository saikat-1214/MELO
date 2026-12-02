/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        page: 'rgb(var(--page) / <alpha-value>)',
        surface: {
          DEFAULT: 'rgb(var(--surface) / <alpha-value>)',
          2: 'rgb(var(--surface-2) / <alpha-value>)',
          3: 'rgb(var(--surface-3) / <alpha-value>)',
        },
        line: {
          DEFAULT: 'rgb(var(--line) / <alpha-value>)',
          strong: 'rgb(var(--line-strong) / <alpha-value>)',
        },
        ink: {
          DEFAULT: 'rgb(var(--ink) / <alpha-value>)',
          2: 'rgb(var(--ink-2) / <alpha-value>)',
          3: 'rgb(var(--ink-3) / <alpha-value>)',
          4: 'rgb(var(--ink-4) / <alpha-value>)',
        },
        melo: {
          bg: '#FAFAFA',
          surface: '#FFFFFF',
          soft: '#F5F5F5',
          heading: '#262626',
          body: '#525252',
          secondary: '#737373',
          muted: '#A8A8A8',
          plum: '#121212',
          'plum-light': '#262626',
          purple: '#0095F6',
          'purple-light': '#4CB5F9',
          orange: '#FF3040',
          'orange-hover': '#E0263A',
          lavender: '#EFEFEF',
          'lavender-light': '#FAFAFA',
          peach: '#FFEEF0',
          'peach-light': '#FFF5F6',
          sage: '#6D8B75',
          'sage-light': '#EAF0E9',
          border: '#DBDBDB',
        },
        brand: {
          50: '#E0F1FF',
          100: '#B2DFFC',
          200: '#80CBFA',
          300: '#4CB5F9',
          400: '#1AA1F7',
          500: '#0095F6', // Instagram blue
          600: '#1877F2',
          700: '#0064D1',
          800: '#00376B',
          900: '#002142',
        },
        accent: {
          50: '#FFF5F6',
          100: '#FFEEF0',
          200: '#FFD0D5',
          300: '#FFA3AD',
          400: '#FF6B78',
          500: '#FF3040', // Instagram red
          600: '#E0263A',
          700: '#C81E30',
        },
        sage: {
          50: '#F4F7F4',
          100: '#EAF0E9',
          200: '#D5E2D4',
          300: '#B0C9AE',
          400: '#8DAF8C',
          500: '#6D8B75', // MELO Supporting Sage Green
          600: '#56715E',
          700: '#415748',
        },
        sunset: {
          50: '#fff7ed',
          100: '#ffedd5',
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
        },
      },
      boxShadow: {
        'soft': '0 8px 32px rgba(0, 0, 0, 0.06)',
        'melo': '0 12px 36px -4px rgba(0, 0, 0, 0.08)',
        'glow-purple': '0 0 0 1px rgba(0, 0, 0, 0.06)',
        'glow-orange': '0 0 0 1px rgba(0, 0, 0, 0.06)',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
