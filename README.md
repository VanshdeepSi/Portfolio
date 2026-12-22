# Vanshdeep Singh Bagga — Portfolio

The homepage is an interactive pocket console. Scroll into the screen, press Start, or open the project map to explore the nine illustrated projects. Use the arrow keys to move between projects, A to open a case study, M for the map, and B to return.

Vite serves the same page at `/` and `/arcade.html`. The interface uses native HTML, CSS and Canvas 2D. Lenis handles wheel scrolling and navigation. Touch scrolling stays native. Reduced motion switches to direct level selection.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Editing

- Edit projects, skills and experience in `src/data/portfolio.ts`.
- Edit the console markup in `index.html` and its styles in `src/arcade/arcade.css`.
- The controls and animation loop live in `src/arcade/main.js`. Each project has a matching illustration and palette in `src/arcade/scenes.js`, in project order.
- Local fonts and their licenses live under `public/fonts/`.
