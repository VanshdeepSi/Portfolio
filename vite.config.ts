import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { PORTFOLIO_DATA } from './src/data/portfolio';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      // WebKit may restore the scroll offset before the JS module runs.
      // Reserve the full course in the initial HTML, including on /arcade.html.
      name: 'project-scroll-height',
      transformIndexHtml(html) {
        return html.replace('__LEVEL_COUNT__', String(PORTFOLIO_DATA.projects.length));
      },
    },
    {
      // Keep the original arcade URL and the homepage on the same build.
      name: 'arcade-url',
      enforce: 'post',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (req.url) req.url = req.url.replace(/^\/arcade\.html(?=\?|$)/, '/index.html');
          next();
        });
      },
      generateBundle(_options, bundle) {
        const page = bundle['index.html'];
        if (page?.type === 'asset') {
          this.emitFile({ type: 'asset', fileName: 'arcade.html', source: page.source });
        }
      },
    },
  ],
});
