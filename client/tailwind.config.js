/** @type {import('tailwindcss').Config} */
// Tailwind scans these files for class names so it knows which CSS to generate.
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [],
};
