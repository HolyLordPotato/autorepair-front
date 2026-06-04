/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
      },
      colors: {
        parchment: '#f7efe3',
        sepia: '#50352d',
        wine: '#6c1f1a',
        moss: '#7b6a48',
        brass: '#b58f53',
        ivory: '#fbf3eb',
        ember: '#7c2c23',
      },
      boxShadow: {
        victorian: '0 25px 70px -28px rgba(51, 33, 23, 0.78)',
      },
    },
  },
  plugins: [],
}
