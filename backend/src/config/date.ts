import { config } from './env.js';

/** Fecha actual (YYYY-MM-DD) en la zona horaria del proyecto, no la del servidor ni del navegador. */
export function todayInProjectTimeZone(now: Date = new Date()): string {
  // 'en-CA' formatea como YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: config.timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}
