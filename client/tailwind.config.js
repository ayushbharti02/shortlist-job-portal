/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0E1A3A',
        klein: { DEFAULT: '#2340F0', dark: '#1A31C4' },
        mark: '#FFE14D',
        mist: '#EEF1F8',
        line: '#D9DFEE',
        paper: '#FAFBFE',
        slate: '#55617F',
        mint: '#0F9D6E',
        coral: '#E5484D',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body: ['Geist', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
