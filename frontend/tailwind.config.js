/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          950: '#040814',
          900: '#0A1128',
          800: '#101B3B',
          700: '#1A2952',
          600: '#273A6E',
        },
        brand: {
          blue: '#3B82F6',
          indigo: '#4F46E5',
          violet: '#7C3AED',
          cyan: '#06B6D4',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px -6px rgba(15, 23, 42, 0.06)',
        'card-hover': '0 4px 10px -2px rgba(15, 23, 42, 0.06), 0 20px 36px -12px rgba(59, 130, 246, 0.14)',
        'btn-primary': '0 1px 2px rgba(15, 23, 42, 0.12), 0 8px 20px -6px rgba(59, 130, 246, 0.45)',
        glass: '0 24px 64px -16px rgba(2, 6, 23, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
        glow: '0 0 48px rgba(59, 130, 246, 0.25)',
        'glow-cyan': '0 0 48px rgba(6, 182, 212, 0.22)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.55s cubic-bezier(0.16, 1, 0.3, 1) both',
        'float-slow': 'float-slow 6s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
