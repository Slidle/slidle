import { apiGet } from './client';

/** Respuesta de `GET /api/daily`. */
export interface DailyChallengeResponse {
  /** Fecha del desafío (YYYY-MM-DD) según la zona horaria del servidor. */
  date: string;
  image: {
    id: string;
    name: string;
    /** URL absoluta de la imagen servida por el backend. */
    url: string;
    width: number;
    height: number;
  };
}

export function getDailyChallenge(signal?: AbortSignal): Promise<DailyChallengeResponse> {
  return apiGet<DailyChallengeResponse>('/api/daily', signal);
}
