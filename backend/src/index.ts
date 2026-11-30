import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { config } from './config/env.js';
import { dailyRoutes } from './routes/daily.js';
import { imagesRoutes } from './routes/images.js';

const app = new Hono();

app.use(logger());

// CORS antes de las rutas. Solo se responde con el origen si está en CORS_ORIGINS.
app.use(
  '/api/*',
  cors({
    origin: (origin) => (config.corsOrigins.includes(origin) ? origin : null),
    allowMethods: ['GET', 'POST', 'OPTIONS'],
    allowHeaders: ['Content-Type'],
    maxAge: 600,
  })
);

app.get('/', (c) => c.json({ name: 'slidle-backend', status: 'ok' }));
app.get('/api/health', (c) => c.json({ status: 'ok' }));

app.route('/api/daily', dailyRoutes);
app.route('/api/images', imagesRoutes);

app.notFound((c) => c.json({ error: 'NOT_FOUND' }, 404));
app.onError((err, c) => {
  console.error(err);
  return c.json({ error: 'INTERNAL_ERROR' }, 500);
});

// Vercel detecta este export por defecto (zero-config).
export default app;
