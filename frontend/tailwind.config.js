/** Box-Office Noir: aubergine-black stage, ticket-paper ivory, champagne gold, one rose accent. */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { ink: "#0d0a13", plum: "#171022", plum2: "#21172f", paper: "#efe6d6", gold: "#d8b26a", rose: "#e2476c" },
      fontFamily: { display: ['"Bodoni Moda"', "Georgia", "serif"], sans: ["Outfit", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};
