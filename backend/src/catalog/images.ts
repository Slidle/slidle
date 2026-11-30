/**
 * Catálogo de imágenes en memoria. Sin base de datos todavía: cuando exista la tabla
 * `images`, este módulo se reemplaza por un repositorio con los mismos campos.
 * Solo guarda metadatos; el binario lo entrega `ImageStorage`.
 */

export type ModerationStatus = 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';

export interface ImageRecord {
  id: string;
  name: string;
  /** Ruta relativa dentro del almacenamiento (`assets/images/puzzle/`). */
  path: string;
  mimeType: string;
  width: number;
  height: number;
  moderationStatus: ModerationStatus;
  createdAt: string;
}

const IMAGES: readonly ImageRecord[] = [
  {
    id: 'tigre',
    name: 'Tigre',
    path: 'tigre.jpg',
    mimeType: 'image/jpeg',
    width: 679,
    height: 450,
    moderationStatus: 'APROBADA',
    createdAt: '2026-11-29T00:00:00Z',
  },
  {
    id: 'loro',
    name: 'Loro',
    path: 'loro.jpg',
    mimeType: 'image/jpeg',
    width: 800,
    height: 597,
    moderationStatus: 'APROBADA',
    createdAt: '2026-11-29T00:00:00Z',
  },
];

export function findApprovedImage(id: string): ImageRecord | undefined {
  return IMAGES.find((img) => img.id === id && img.moderationStatus === 'APROBADA');
}

export function listApprovedImages(): ImageRecord[] {
  return IMAGES.filter((img) => img.moderationStatus === 'APROBADA');
}
