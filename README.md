# Vanshdeep Singh Bagga — Portfolio

The homepage is an interactive pocket console. Scroll into the screen, press Start, or open the project map to explore eleven illustrated projects, including Airfall and meniq. Use the arrow keys to move between projects, A to open a case study, M for the map, and B to return. On desktop, hover over the rail on the right to preview a destination, then click or drag to travel there. On touchscreens, swipe left or right to change projects.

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

- Edit projects, skills and experience in `src/data/portfolio.ts`. The project list sets the display order and level numbers.
- The timeline groups milestones by their starting year and keeps their order within each year. Add a project ID and contribution to a milestone’s `work` list to link its case study.
- Edit the console markup in `index.html` and its styles in `src/arcade/arcade.css`.
- The controls and animation loop live in `src/arcade/main.js`. In `src/arcade/scenes.js`, `sceneByProject` links each project ID to its illustration and palette.
- `src/arcade/stage.js` animates the player and scenery. It caches the artwork prepared by `scene-worker.js` using OffscreenCanvas. Browsers without worker canvas support prepare scenes during idle time.
- The name particles, navigation shutters, portrait reveal and transition into the tech stack live in `src/arcade/motion.js`. They share the page's animation loop.
- Local fonts and their licenses live under `public/fonts/`.
