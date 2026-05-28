import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        sy: {
          bg: "#FFFFFF",
          surface: "#FFFFFF",
          surface2: "#FAFAFA",
          surface3: "#F3F4F6",
          border: "#E5E7EB",
          borderStrong: "#9CA3AF",
          text: "#111111",
          muted: "#4B5563",
          faint: "#6B7280",
          teal: "#111111",
          tealDim: "#D8D8D2",
          tealFaint: "#F0F0EC",
          amber: "#55524A",
          amberDim: "#E9E4D6"
        }
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        mono: ["DM Mono", "JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"]
      },
      boxShadow: {
        console: "0 1px 2px rgba(17, 17, 17, 0.04)"
      }
    }
  },
  plugins: []
};

export default config;
