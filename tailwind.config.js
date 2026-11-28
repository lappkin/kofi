/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#F4F5F6',
        ink: '#171717',
        muted: '#666A73',
        brand: '#351747',
        brandtint: '#F5F0F8',
        green: '#27B879',
        greentext: '#18784F',
        greentint: '#EAF8F1',
        border: '#E5E6E9',
        track: '#E9E6ED',
        sidebar: '#151E2A',
        sidebaractive: '#253142',
        sidebartext: '#F0F2F5',
        sidebarmuted: '#A0A9B6',
        sidebarborder: '#2C3849',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(23, 23, 23, 0.04)',
      },
    },
  },
  plugins: [],
};
