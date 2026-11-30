/**
 * Servidor de desarrollo local (`npm run dev`), sin Vercel CLI.
 * No se llama `server.ts` a propósito: Vercel usaría ese nombre como entrada.
 */
import { serve } from '@hono/node-server';
import app from './index.js';
import { config } from './config/env.js';

serve({ fetch: app.fetch, port: config.port }, (info) => {
  console.log(`slidle-backend en http://localhost:${info.port}`);
  console.log(`CORS permitido para: ${config.corsOrigins.join(', ')}`);
});
