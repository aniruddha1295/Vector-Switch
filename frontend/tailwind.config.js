/** @type {import('tailwindcss').Config} */
// Whiteboard-sketch theme tokens — see ARCHITECTURE.md §7.
// Colors resolve through CSS variables (defined in index.css) so the .dark
// class flips the whole app to the chalkboard variant; the rgb(var()/<alpha>)
// form keeps Tailwind opacity modifiers (e.g. border-ink/20) working.
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        paper: 'rgb(var(--paper) / <alpha-value>)',
        card: 'rgb(var(--card) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        pencil: 'rgb(var(--pencil) / <alpha-value>)',
        marker: {
          yellow: 'rgb(var(--marker-yellow) / <alpha-value>)',
          red: 'rgb(var(--marker-red) / <alpha-value>)',
          blue: 'rgb(var(--marker-blue) / <alpha-value>)',
          green: 'rgb(var(--marker-green) / <alpha-value>)',
        },
        // Fixed dark ink for text sitting on solid marker-yellow surfaces
        // (e.g. the submit CTA): chalk-white on bright yellow would fail
        // contrast in dark mode, so this one does not flip with the theme.
        'ink-static': '#1F2328',
      },
      fontFamily: {
        sketch: ['"Shantell Sans"', 'cursive'],
        body: ['Nunito', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        cutout: '3px 3px 0 var(--cutout-color)',
        'cutout-sm': '2px 2px 0 var(--cutout-color)',
        'cutout-lg': '5px 5px 0 var(--cutout-color)',
      },
    },
  },
  plugins: [],
};
