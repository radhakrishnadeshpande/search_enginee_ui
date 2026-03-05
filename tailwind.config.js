/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./app/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "hsl(0 0% 100%)",   // light bg
        foreground: "hsl(222.2 84% 4.9%)", // dark text
        border: "hsl(214.3 31.8% 91.4%)", // gray border
      },
    },
  },
  plugins: [],
};
