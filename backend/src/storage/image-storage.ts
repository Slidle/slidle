import { readFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * Acceso a los binarios de las imágenes (ADR-0001 §4.3). El resto del código depende
 * solo de esta interfaz, para poder cambiar a un bucket sin tocar las rutas.
 */
export interface ImageStorage {
  /** Devuelve el contenido del archivo o `null` si no existe. */
  read(relativePath: string): Promise<Uint8Array | null>;
}

/**
 * Lee de `./assets/images/puzzle/`. Se usa `process.cwd()` (y no `import.meta.url`)
 * porque en Vercel el código se empaqueta y cambia de ubicación; `vercel.json`
 * incluye `assets/**` en la función.
 */
export class LocalFileStorage implements ImageStorage {
  private readonly baseDir: string;

  constructor(baseDir = path.join(process.cwd(), 'assets', 'images', 'puzzle')) {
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
