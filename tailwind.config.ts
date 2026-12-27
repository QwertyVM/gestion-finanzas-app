import type { Config } from "tailwindcss";

const withAlpha = (rgbVar: string) => `rgb(var(${rgbVar}) / <alpha-value>)`;

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      colors: {
        background: withAlpha("--background-rgb"),
        foreground: withAlpha("--foreground-rgb"),
        card: withAlpha("--card-rgb"),
        "card-foreground": withAlpha("--card-foreground-rgb"),
        popover: withAlpha("--popover-rgb"),
        "popover-foreground": withAlpha("--popover-foreground-rgb"),
        "surface-subtle": withAlpha("--surface-subtle-rgb"),
        "surface-elevated": withAlpha("--surface-elevated-rgb"),
        primary: withAlpha("--primary-rgb"),
        "primary-foreground": withAlpha("--primary-foreground-rgb"),
        "primary-soft": withAlpha("--primary-soft-rgb"),
        "primary-soft-foreground": withAlpha("--primary-soft-foreground-rgb"),
        secondary: withAlpha("--secondary-rgb"),
        "secondary-foreground": withAlpha("--secondary-foreground-rgb"),
        muted: withAlpha("--muted-rgb"),
        "muted-foreground": withAlpha("--muted-foreground-rgb"),
        accent: withAlpha("--accent-rgb"),
        "accent-foreground": withAlpha("--accent-foreground-rgb"),
        destructive: withAlpha("--destructive-rgb"),
        "destructive-foreground": withAlpha("--destructive-foreground-rgb"),
        border: withAlpha("--border-rgb"),
        input: withAlpha("--input-rgb"),
        ring: withAlpha("--ring-rgb"),
        pastel: {
          indigo: {
            bg: withAlpha("--pastel-indigo-bg-rgb"),
            fg: withAlpha("--pastel-indigo-fg-rgb"),
            border: withAlpha("--pastel-indigo-border-rgb"),
          },
          mint: {
            bg: withAlpha("--pastel-mint-bg-rgb"),
            fg: withAlpha("--pastel-mint-fg-rgb"),
            border: withAlpha("--pastel-mint-border-rgb"),
          },
          amber: {
            bg: withAlpha("--pastel-amber-bg-rgb"),
            fg: withAlpha("--pastel-amber-fg-rgb"),
            border: withAlpha("--pastel-amber-border-rgb"),
          },
          rose: {
            bg: withAlpha("--pastel-rose-bg-rgb"),
            fg: withAlpha("--pastel-rose-fg-rgb"),
            border: withAlpha("--pastel-rose-border-rgb"),
          },
          lavender: {
            bg: withAlpha("--pastel-lavender-bg-rgb"),
            fg: withAlpha("--pastel-lavender-fg-rgb"),
            border: withAlpha("--pastel-lavender-border-rgb"),
          },
          sky: {
            bg: withAlpha("--pastel-sky-bg-rgb"),
            fg: withAlpha("--pastel-sky-fg-rgb"),
            border: withAlpha("--pastel-sky-border-rgb"),
          },
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        "2xs": "0 1px 1px 0 rgb(15 23 42 / 0.03)",
        xs: "0 1px 2px 0 rgb(15 23 42 / 0.05)",
      },
      backdropBlur: {
        xs: "2px",
      },
      scale: {
        98: "0.98",
      },
    },
  },
  plugins: [],
};

export default config;
