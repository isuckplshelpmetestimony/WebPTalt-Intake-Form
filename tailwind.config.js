/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'cairos-bg': '#FFFFFC',
        'cairos-bgSecondary': '#F8F8F8',
        'cairos-border': '#EAE5E3',
        'cairos-primary': '#333f91',
        'cairos-success': '#62bd2d',
        'cairos-warning': '#ff9e0b',
        'cairos-alert': '#e1516c',
      },
      fontFamily: {
        sans: ['Avenir', 'System UI', 'sans-serif'],
      },
      borderRadius: {
        'cairos': '24px',
      },
      spacing: {
        'cairos-card': '32px',
      },
    },
  },
  plugins: [],
}

