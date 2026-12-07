/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["Space Grotesk", "Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        "mono-sm": "0 1px 2px 0 rgba(0, 0, 0, 0.06)",
        "mono-md": "0 10px 30px -12px rgba(0, 0, 0, 0.25)",
        "mono-lg": "0 24px 50px -18px rgba(0, 0, 0, 0.45)",
      },
    },
  },
  plugins: [],
};
