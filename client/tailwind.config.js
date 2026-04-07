/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
  theme: {
    extend: {
      colors: {
        babyPink: {
          50: '#fff1f7',
          100: '#ffe4ef',
          200: '#ffbfdc'
        },
        skyBlue: {
          50: '#eefaff',
          100: '#d8f2ff',
          200: '#b8e6ff'
        }
      }
    }
  },
  plugins: []
};
