/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Plus Jakarta Sans'", "sans-serif"],
        sans: ["Inter", "sans-serif"],
      },
      colors: {
        surface: "#F6F8FC",
        ink: {
          DEFAULT: "#12172B",
          soft: "#5B6478",
          faint: "#94A0B8",
        },
        brand: {
          50: "#EEF2FE",
          100: "#DCE5FD",
          400: "#6C86EE",
          500: "#456AE8",
          600: "#2F5DE3",
          700: "#2447BB",
        },
        success: {
          DEFAULT: "#12986B",
          tint: "#E5F6EF",
        },
        pending: {
          DEFAULT: "#B8790F",
          tint: "#FBF1DF",
        },
      },
      boxShadow: {
        soft: "0 1px 2px rgba(18, 23, 43, 0.04), 0 8px 24px rgba(18, 23, 43, 0.06)",
        card: "0 1px 3px rgba(18, 23, 43, 0.05), 0 12px 32px rgba(18, 23, 43, 0.07)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};
