import type { Config } from "tailwindcss";

const config: Config = {
  theme: {
    extend: {
      colors: {
        linen: "#FAF8F5",
        paper: "#FFFFFF",
        sand: "#E6E0D6",
        forest: "#2D3E34",
        champagne: "#B89758",
        slate: "#5C635F",
      },
      fontFamily: {
        display: ["var(--font-cormorant)", "serif"],
        editorial: ["var(--font-playfair)", "serif"],
        sans: ["var(--font-jakarta)", "sans-serif"],
      },
    },
  },
};

export default config;
