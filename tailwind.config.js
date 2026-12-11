/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#17324D',
          50: '#EEF3F8',
          100: '#D8E3EE',
          700: '#1F4266',
          800: '#17324D',
          900: '#102438',
        },
        teal: {
          DEFAULT: '#247C78',
          50: '#EDF7F6',
          100: '#D3ECEA',
          600: '#247C78',
          700: '#1C6360',
        },
        surface: {
          DEFAULT: '#F5F7F8',
          card: '#FFFFFF',
          subtle: '#E8F0F5',
        },
        ink: {
          DEFAULT: '#0F172A',
          secondary: '#334155',
          muted: '#64748B',
        },
        border: {
          DEFAULT: '#E2E8F0',
          strong: '#CBD5E1',
        },
        status: {
          success: '#27845A',
          warning: '#C58A32',
          error: '#C65353',
        },
      },
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
