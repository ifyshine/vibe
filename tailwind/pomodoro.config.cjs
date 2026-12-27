/** @type {import("tailwindcss").Config} */
module.exports = {
  content: ['./pomodoro/index.html'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#f0f3ff',
          100: '#e0e7ff',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
        },
        work: {
          light: '#fff1f2',
          DEFAULT: '#f43f5e',
          dark: '#e11d48',
          glow: 'rgba(244, 63, 94, 0.35)',
        },
        shortBreak: {
          light: '#ecfdf5',
          DEFAULT: '#10b981',
          dark: '#059669',
          glow: 'rgba(16, 185, 129, 0.35)',
        },
        longBreak: {
          light: '#f0f9ff',
          DEFAULT: '#0284c7',
          dark: '#0369a1',
          glow: 'rgba(2, 132, 199, 0.35)',
        }
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        }
      }
    }
  }
};
