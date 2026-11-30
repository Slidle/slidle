/**
 * Configuración leída de variables de entorno (ver `.env.example`).
 * En Vercel se definen en Project Settings → Environment Variables.
 */

const DEFAULT_CORS_ORIGINS = ['http://localhost:5173', 'http://localhost:4173'];

function parseList(value: string | undefined): string[] {
  return (value ?? '')
    .split(',')
    .map((item) => item.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

export const config = {
  /** Orígenes del frontend autorizados por CORS, separados por coma. */
  corsOrigins: parseList(process.env.CORS_ORIGINS).length
    ? parseList(process.env.CORS_ORIGINS)
    : DEFAULT_CORS_ORIGINS,

  /**
   * Zona horaria fija del proyecto: define el "día" del desafío diario (ADR-0001 §4.5).
   * Provisional hasta que el equipo responda la pregunta abierta del ADR.
   */
  timeZone: process.env.APP_TIMEZONE || 'America/Argentina/Buenos_Aires',

  /** Puerto del servidor de desarrollo local (`npm run dev`). En Vercel no se usa. */
  port: Number(process.env.PORT) || 3000,
} as const;
