/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        surface: {
          DEFAULT: '#f8fafc',
          muted: '#f1f5f9',
          inverse: '#0f172a',
        },
        accent: {
          DEFAULT: '#6366f1',
          soft: '#818cf8',
          glow: '#a5b4fc',
        },
      },
      boxShadow: {
        soft: '0 22px 60px -18px rgba(15, 23, 42, 0.18)',
        card: '0 12px 40px -12px rgba(15, 23, 42, 0.12)',
        glow: '0 0 80px -20px rgba(99, 102, 241, 0.55)',
      },
      backgroundImage: {
        'hero-mesh':
          'radial-gradient(ellipse 120% 80% at 50% -20%, rgba(99, 102, 241, 0.35), transparent 55%), radial-gradient(ellipse 80% 50% at 100% 0%, rgba(14, 165, 233, 0.2), transparent 50%), radial-gradient(ellipse 60% 40% at 0% 100%, rgba(168, 85, 247, 0.18), transparent 45%)',
        noise:
          "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E\")",
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'float-delayed': 'float 6s ease-in-out 2s infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
      },
    },
  },
  plugins: [],
}
