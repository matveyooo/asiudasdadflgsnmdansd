import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        bg: {
          DEFAULT: "#0A0A0C",
          soft: "#0E0E12",
          elev: "#13131A",
          card: "#15161D",
          line: "#1F2029",
        },
        fg: {
          DEFAULT: "#F5F6FA",
          muted: "#A3A6B3",
          dim: "#6B6E7B",
        },
        brand: {
          50: "#FFF1F1",
          100: "#FFDADB",
          200: "#FFB3B6",
          300: "#FF7A7E",
          400: "#F5484F",
          500: "#E01A24",
          600: "#B70F18",
          700: "#880911",
          800: "#56060B",
          900: "#2B0306",
        },
        accent: {
          DEFAULT: "#FF3B43",
          glow: "#FF5A63",
        },
        success: "#27C07C",
        warn: "#F5B748",
        danger: "#E01A24",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(224,26,36,0.25), 0 12px 40px -12px rgba(224,26,36,0.45)",
        "glow-sm": "0 0 0 1px rgba(224,26,36,0.20), 0 6px 24px -10px rgba(224,26,36,0.35)",
        panel: "0 1px 0 0 rgba(255,255,255,0.03), 0 24px 48px -20px rgba(0,0,0,0.6)",
      },
      backgroundImage: {
        "grid-faint":
          "linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)",
        "radial-brand":
          "radial-gradient(900px 400px at 75% -10%, rgba(224,26,36,0.22), transparent 60%), radial-gradient(600px 300px at 10% 0%, rgba(224,26,36,0.12), transparent 60%)",
        "brand-grad":
          "linear-gradient(135deg, #E01A24 0%, #880911 60%, #2B0306 100%)",
      },
      borderRadius: {
        xl2: "1.125rem",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-500px 0" },
          "100%": { backgroundPosition: "500px 0" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(224,26,36,0.35)" },
          "50%": { boxShadow: "0 0 0 10px rgba(224,26,36,0)" },
        },
      },
      animation: {
        shimmer: "shimmer 1.6s linear infinite",
        "fade-up": "fade-up 0.5s ease-out both",
        "fade-in": "fade-in 0.35s ease-out both",
        pulseGlow: "pulseGlow 2.2s ease-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
