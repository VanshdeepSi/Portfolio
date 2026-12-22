import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [
    react(),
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
