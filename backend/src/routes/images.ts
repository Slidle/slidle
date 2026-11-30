import { Hono } from 'hono';
import { findApprovedImage } from '../catalog/images.js';
import { imageStorage } from '../storage/image-storage.js';

export const imagesRoutes = new Hono();

/** GET /api/images/:id → binario de la imagen (solo imágenes APROBADAS). */
imagesRoutes.get('/:id', async (c) => {
  const image = findApprovedImage(c.req.param('id'));
  if (!image) return c.json({ error: 'IMAGE_NOT_FOUND' }, 404);

  const data = await imageStorage.read(image.path);
  if (!data) return c.json({ error: 'IMAGE_NOT_FOUND' }, 404);

  return c.body(data as Uint8Array<ArrayBuffer>, 200, {
    'Content-Type': image.mimeType,
    'Cache-Control': 'public, max-age=86400',
  });
});
