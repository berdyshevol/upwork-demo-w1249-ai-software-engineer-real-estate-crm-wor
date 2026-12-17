import type { Config } from 'tailwindcss';

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#18232e',
        bayou: { 50: '#eef6f6', 100: '#d5e9ea', 500: '#2a7f84', 600: '#1f6a6f', 700: '#185357' },
        clay: { 100: '#fbe9df', 500: '#c8643b', 600: '#a9512e' },
      },
    },
  },
  plugins: [],
} satisfies Config;
