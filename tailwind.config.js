/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FFF5DC',
        'cream-dark': '#FCECC3',
        forest: '#075B42',
        'forest-light': '#0B7052',
        'forest-dark': '#10392D',
        mustard: '#FFD34E',
        'mustard-deep': '#F5BC1A',
        mint: '#8BE8B8',
        'mint-soft': '#C5F5DC',
        ink: '#172C22',
        paper: '#FFFCF2',
        awning: '#EE6C3B',
        'awning-soft': '#FFE0D4',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        retro: '4px 4px 0px #172C22',
        'retro-md': '5px 5px 0px #172C22',
        'retro-lg': '8px 8px 0px #10392D',
        'retro-sm': '2px 2px 0px #172C22',
      },
      borderWidth: {
        3: '3px',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px) rotate(-1deg)' },
          '50%': { transform: 'translateY(-6px) rotate(1deg)' },
        },
        wiggleSoft: {
          '0%, 100%': { transform: 'rotate(-2deg)' },
          '50%': { transform: 'rotate(2deg)' },
        },
        popIn: {
          '0%': { opacity: '0', transform: 'translateY(12px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
      },
      animation: {
        'float-slow': 'floatSlow 4.5s ease-in-out infinite',
        'wiggle-soft': 'wiggleSoft 3.5s ease-in-out infinite',
        'pop-in': 'popIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
};
