/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'climate-blue': '#1e40af',
        'climate-cyan': '#06b6d4',
      },
    },
  },
  plugins: [],
}

