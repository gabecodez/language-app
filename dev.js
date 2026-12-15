import { createServer } from 'vite';
import { start } from './server.js';

const vite = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'spa',
});
start(vite.middlewares);
