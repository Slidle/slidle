import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Acceso a los binarios de las imágenes (ADR-0001 §4.3). El resto del código depende
 * solo de esta interfaz, para poder cambiar a un bucket sin tocar las rutas.
 */
export interface ImageStorage {
  /** Devuelve el contenido del archivo o `null` si no existe. */
  read(relativePath: string): Promise<Uint8Array | null>;
}

/**
 * `<backend>/assets/images/puzzle/`, resuelto desde este archivo (`src/storage/`).
 *
 * No se usa `process.cwd()`: en Vercel, con Root Directory `backend`, la función queda en
 * `/var/task/backend/{src,assets}` pero el cwd es `/var/task`. Vercel conserva la
 * estructura `src/…` al compilar, así que la ruta relativa vale en local (tsx) y en
 * Vercel. `vercel.json` incluye `assets/**` en la función.
 */
const DEFAULT_IMAGES_DIR = fileURLToPath(new URL('../../assets/images/puzzle/', import.meta.url));

/** Lee imágenes del sistema de archivos local (solo lectura en Vercel). */
export class LocalFileStorage implements ImageStorage {
  private readonly baseDir: string;

  constructor(baseDir = DEFAULT_IMAGES_DIR) {
    this.baseDir = path.resolve(baseDir);
  }

  async read(relativePath: string): Promise<Uint8Array | null> {
    const fullPath = path.resolve(this.baseDir, relativePath);
    // Evita salir del directorio base (p. ej. "../../.env").
    if (!fullPath.startsWith(this.baseDir + path.sep)) return null;

    try {
      return await readFile(fullPath);
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') return null;
      throw err;
    }
  }
}

export const imageStorage: ImageStorage = new LocalFileStorage();
