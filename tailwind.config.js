/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{html,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        evergreen: "#163d35",
        "evergreen-deep": "#0e2a24",
        "evergreen-line": "#2a5248",
        sand: "#f6f1e7",
        "sand-deep": "#efe8d9",
        cream: "#fffdf8",
        line: "#e4ddcf",
        "line-strong": "#d6cebe",
        ink: "#17211e",
        muted: "#5b6661",
        body: "#3f4a45",
        gold: "#c49a4a",
        "gold-soft": "#e8cf9a",
        "gold-text": "#7a5b22",
        mist: "#c9d6d0",
        sage: "#eef3ef"
      },
      fontFamily: {
        sans: ["Figtree", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["Newsreader", "Georgia", "serif"],
        arabic: ["Amiri", "Noto Naskh Arabic", "serif"]
      }
    }
  },
  plugins: []
};
