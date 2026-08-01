import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#05070A",
        surface: {
          DEFAULT: "#0B0F14",
          raised: "#10151C",
          overlay: "#141A22",
          inset: "#080B0F",
        },
        line: {
          DEFAULT: "#1B232E",
          strong: "#263242",
          faint: "#12181F",
        },
        ink: {
          primary: "#E8EDF2",
          secondary: "#8A97A8",
          tertiary: "#57687D",
          disabled: "#3A4552",
        },
        saffron: {
          50: "#FFF3E9",
          100: "#FFE2C7",
          200: "#FFC594",
          300: "#FFA860",
          400: "#FF9640",
          500: "#FF8C3B",
          600: "#E86F1E",
          700: "#BD5514",
          800: "#8F3F0F",
          900: "#5C280A",
        },
        azure: {
          50: "#E8FBFF",
          100: "#C4F3FF",
          200: "#8FE9FC",
          300: "#5FDDF7",
          400: "#3DD6F5",
          500: "#22B8DA",
          600: "#1591AD",
          700: "#0F6E85",
          800: "#0A4C5C",
          900: "#062E38",
        },
        signal: {
          green: "#34D399",
          greenDim: "#1B6E52",
          red: "#FF5C5C",
          redDim: "#7A2626",
          amber: "#FFC24B",
          amberDim: "#7A5817",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        sans: ["'Inter'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem", letterSpacing: "0.02em" }],
      },
      letterSpacing: {
        widest2: "0.24em",
      },
      borderRadius: {
        xs: "4px",
        sm: "6px",
        md: "10px",
        lg: "14px",
        xl: "20px",
      },
      boxShadow: {
        "glow-saffron": "0 0 0 1px rgba(255,140,59,0.25), 0 0 24px -4px rgba(255,140,59,0.45)",
        "glow-azure": "0 0 0 1px rgba(61,214,245,0.25), 0 0 24px -4px rgba(61,214,245,0.45)",
        "glow-green": "0 0 0 1px rgba(52,211,153,0.25), 0 0 20px -4px rgba(52,211,153,0.45)",
        panel: "0 1px 0 0 rgba(255,255,255,0.03) inset, 0 20px 60px -20px rgba(0,0,0,0.65)",
        "panel-lg": "0 1px 0 0 rgba(255,255,255,0.04) inset, 0 40px 100px -30px rgba(0,0,0,0.8)",
      },
      backgroundImage: {
        "grid-fine":
          "linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)",
        "radial-fade": "radial-gradient(60% 60% at 50% 40%, rgba(255,140,59,0.10) 0%, rgba(0,0,0,0) 70%)",
        "vignette": "radial-gradient(120% 100% at 50% 0%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.55) 100%)",
      },
      backgroundSize: {
        "grid-fine": "40px 40px",
      },
      keyframes: {
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "pulse-ring": {
          "0%": { boxShadow: "0 0 0 0 rgba(52,211,153,0.55)" },
          "70%": { boxShadow: "0 0 0 8px rgba(52,211,153,0)" },
          "100%": { boxShadow: "0 0 0 0 rgba(52,211,153,0)" },
        },
        "scan-sweep": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
        "spin-slow": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
        "gradient-pan": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        "ambient-drift": {
          "0%, 100%": { transform: "translate(0, 0) scale(1)" },
          "50%": { transform: "translate(2%, -3%) scale(1.05)" },
        },
      },
      animation: {
        "fade-in-up": "fade-in-up 0.5s cubic-bezier(0.16,1,0.3,1) both",
        "fade-in": "fade-in 0.4s ease both",
        "pulse-ring": "pulse-ring 2.2s cubic-bezier(0.4,0,0.6,1) infinite",
        "scan-sweep": "scan-sweep 2.4s linear infinite",
        shimmer: "shimmer 1.6s linear infinite",
        "spin-slow": "spin-slow 8s linear infinite",
        blink: "blink 1s step-end infinite",
        "gradient-pan": "gradient-pan 8s ease infinite",
        "ambient-drift": "ambient-drift 14s ease-in-out infinite",
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      screens: {
        xs: "480px",
      },
    },
  },
  plugins: [animate],
} satisfies Config;
