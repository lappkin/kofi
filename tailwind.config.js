/** @type {import('tailwindcss').Config} */
/**
 * Tokens from Figma «Кредо · Компоненты» (70:9769) variable defs.
 * primary (#2C1249) — CTA / shell accent; brand (#351747) — sliders / share bars.
 */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#F4F5F6',
        surface: '#FFFFFF',
        ink: '#202124',
        muted: '#666A73',
        soft: '#9D9D9C',
        brand: '#351747',
        primary: '#2C1249',
        brandtint: '#F5F0F8',
        green: '#27B879',
        greentext: '#18784F',
        greentint: '#EAF8F1',
        success: '#2FC26E',
        warning: '#FA9313',
        danger: '#F53C14',
        border: '#E5E6E9',
        line: '#D0D0D0',
        link: '#2A77EF',
        track: '#E9E6ED',
        /* aliases kept for existing classNames */
        authbg: '#F2F3F5',
        authmuted: '#9D9D9C',
        authbrand: '#2C1249',
        authborder: '#D0D0D0',
        sidebar: '#151E2A',
        sidebaractive: '#253142',
        sidebartext: '#F0F2F5',
        sidebarmuted: '#A0A9B6',
        sidebarborder: '#2C3849',
      },
      fontFamily: {
        sans: ['Rubik', 'Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        authcard: '28px',
        input: '14px',
        button: '16px',
        control: '12px',
        badge: '8px',
      },
      spacing: {
        4.5: '18px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(32, 33, 36, 0.04)',
        panel: '0px 4px 24px 0px rgba(0, 0, 0, 0.06)',
      },
    },
  },
  plugins: [],
};
