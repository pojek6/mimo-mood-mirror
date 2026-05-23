/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./pages/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        mood: {
          happy: "#22c55e", sad: "#6366f1", angry: "#ef4444",
          anxious: "#f59e0b", grateful: "#ec4899", excited: "#f97316",
          content: "#14b8a6", neutral: "#6b7280", stressed: "#e11d48",
          tired: "#8b5cf6", lonely: "#64748b", ecstatic: "#eab308",
        },
      },
    },
  },
  plugins: [],
};