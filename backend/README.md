# slidle-backend

API del prototipo de Slidle con [Hono](https://hono.dev) + TypeScript. Corre en Node.js
en local y se despliega en Vercel sin configuración adicional (`src/index.ts` exporta la app).
Decisión y alcance: [ADR-0001](../design/adr/0001-alcance-prototipo-(back-frontend).md).

Todavía **no hay base de datos**: el catálogo de imágenes vive en memoria (`src/catalog/images.ts`).

## Desarrollo local

```bash
cp .env.example .env
npm install
npm run dev        # http://localhost:3000 (recarga al guardar)
npm run typecheck
```

`npm run dev` usa `@hono/node-server` (`src/dev.ts`), así que no hace falta Vercel CLI.
Con Vercel CLI también se puede usar `vercel dev`.

## Endpoints

| Método | Ruta | Respuesta |
|---|---|---|
| GET | `/api/health` | `{ "status": "ok" }` |
| GET | `/api/daily` | `{ date, image: { id, name, url, width, height } }`: desafío del día |
| GET | `/api/images/:id` | Binario de la imagen (solo `APROBADA`), con `Cache-Control` de 1 día |

`date` usa la zona horaria `APP_TIMEZONE`, no la del servidor.

## Variables de entorno

| Variable | Por defecto | Uso |
|---|---|---|
| `CORS_ORIGINS` | `http://localhost:5173,http://localhost:4173` | Orígenes del frontend permitidos, separados por coma |
| `APP_TIMEZONE` | `America/Argentina/Buenos_Aires` | Zona horaria que define el "día" (provisional) |
| `PORT` | `3000` | Solo para `npm run dev` |

## Imágenes

Los archivos van en `assets/images/puzzle/` y se registran en `src/catalog/images.ts`.
El acceso pasa por la interfaz `ImageStorage` (`src/storage/image-storage.ts`); hoy la
implementa `LocalFileStorage`, y más adelante se reemplazará por un bucket.

`vercel.json` incluye `assets/**` en la función (`includeFiles`) para que los archivos
existan en tiempo de ejecución. `LocalFileStorage` resuelve la carpeta desde
`import.meta.url` y no desde `process.cwd()`: con Root Directory `backend`, Vercel deja la
función en `/var/task/backend/` pero el cwd es `/var/task`.

## Despliegue en Vercel

1. Nuevo proyecto en Vercel → importar el repositorio → **Root Directory:** `backend`.
2. Variables: `CORS_ORIGINS` con la URL del frontend en Vercel (sin `/` final).
3. Comprobar después del primer deploy: `GET /api/images/tigre` debe responder 200.

> **TypeScript 5.9, no 7.** Con `typescript@7`, `vercel build` (CLI 66) falla con
> `TS2688: Cannot find type definition file for 'node'`, aunque `npm run typecheck` pase en local.
