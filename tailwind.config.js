/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        base: "#0D0D12",
        surface: "#17171F",
        surface2: "#1F1F2A",
        edge: "#2A2A38",
        accent: "#7C5CFC",
        accent2: "#5B3FE0",
        warm: "#FFB648",
        ink: "#F5F3EF",
        muted: "#8A8894",
        good: "#4ADE80",
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "serif"],
        body: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-jbmono)", "monospace"],
      },
      keyframes: {
        clap: {
          "0%": { transform: "rotate(-8deg)" },
          "50%": { transform: "rotate(2deg)" },
          "100%": { transform: "rotate(0deg)" },
        },
        filmscroll: {
          "0%": { backgroundPosition: "0 0" },
          "100%": { backgroundPosition: "-400px 0" },
        },
        rise: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        clap: "clap 0.4s ease-out",
        filmscroll: "filmscroll 18s linear infinite",
        rise: "rise 0.6s cubic-bezier(0.16,1,0.3,1) both",
      },
    },
  },
  plugins: [],
};
