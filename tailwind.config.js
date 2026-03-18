/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0a0a0f',
        cardAdmin: '#13131a',
        primary: '#6c63ff',
        secondary: '#ff6584',
        textPrimary: '#ffffff',
        textSecondary: '#8b8b9e',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
