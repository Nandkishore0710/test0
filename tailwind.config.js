/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'cosmic-black': '#0D0D1F',
        'midnight-blue': '#1E1E60',
        'deep-purple': '#4C1D95',
        'starlight-gold': '#FFD700',
        'nebula-purple': '#A855F7',
        'star-white': '#FFFFFF',
        'celestial-blue': '#3B82F6',
      },
      fontFamily: {
        'sans': ['Inter', 'sans-serif'],
        'display': ['Cinzel', 'serif'],
        'body': ['Lato', 'sans-serif'],
      },
      backgroundImage: {
        'star-gradient': 'linear-gradient(to bottom, #0D0D1F, #1E1E60)',
        'mystic-radial': 'radial-gradient(circle at center, #4C1D95 0%, #0D0D1F 100%)',
        'aurora-gradient': 'linear-gradient(to right, #A855F7, #3B82F6)',
      },
      animation: {
        'spin-slow': 'spin 12s linear infinite',
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 3s infinite',
        'twinkle': 'twinkle 4s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 10px rgba(107, 44, 145, 0.5)' },
          '50%': { boxShadow: '0 0 25px rgba(244, 208, 63, 0.6)' },
        },
        twinkle: {
          '0%, 100%': { opacity: '0.8' },
          '50%': { opacity: '0.3' },
        }
      }
    },
  },
  plugins: [],
}
