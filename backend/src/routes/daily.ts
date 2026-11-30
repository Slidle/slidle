import { Hono } from 'hono';
import { listApprovedImages } from '../catalog/images.js';
import { todayInProjectTimeZone } from '../config/date.js';

export const dailyRoutes = new Hono();

/**
 * GET /api/daily → desafío del día: fecha (según la zona horaria del proyecto) e imagen.
 *
 * Sin base de datos, la imagen se elige de forma determinista por la fecha dentro de la
 * galería aprobada. Cuando exista `daily_challenges`, se leerá de ahí, junto con las
 * semillas de `daily_challenge_boards`.
 */
dailyRoutes.get('/', (c) => {
  const date = todayInProjectTimeZone();
  const gallery = listApprovedImages();
  if (gallery.length === 0) return c.json({ error: 'NO_IMAGES_AVAILABLE' }, 503);

  const dayNumber = Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);
  const image = gallery[dayNumber % gallery.length];

  return c.json({
    date,
    image: {
      id: image.id,
      name: image.name,
      url: new URL(`/api/images/${image.id}`, c.req.url).toString(),
      width: image.width,
      height: image.height,
    },
  });
});
