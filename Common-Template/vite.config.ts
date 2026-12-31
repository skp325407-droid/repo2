import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** Serves the bundled Android APK with the correct install MIME type. */
function apkDownloadPlugin(): Plugin {
  const apkMiddleware = (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (req.url?.split('?')[0].toLowerCase().endsWith('.apk')) {
      res.setHeader('Content-Type', 'application/vnd.android.package-archive');
      res.setHeader('Content-Disposition', 'attachment; filename="PlateBuilder.apk"');
    }
    next();
  };

  return {
    name: 'platebuilder-apk-download',
    configureServer(server) {
      server.middlewares.use(apkMiddleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(apkMiddleware);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), apkDownloadPlugin()],
  server: {
    port: 5173,
    open: false,
  },
  build: {
    chunkSizeWarningLimit: 650,
  },
});
