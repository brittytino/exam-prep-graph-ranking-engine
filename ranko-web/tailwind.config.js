/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        admin: {
          bg: "#F9FAFB",
          card: "#FFFFFF",
          sidebar: "#0B1120",
          "sidebar-hover": "#1E293B",
          primary: "#2563EB",
          "primary-light": "#3B82F6",
          success: "#10B981",
          warning: "#F59E0B",
          danger: "#EF4444",
          text: "#111827",
          muted: "#6B7280",
          border: "#E5E7EB",
        }
      },
      fontFamily: {
        sans: ['Montserrat', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
