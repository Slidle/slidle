import { useCallback, useEffect, useState } from 'react';
import { getDailyChallenge } from '../api/daily';
import type { PuzzleImage } from '../types';

export type DailyImageState =
  | { status: 'loading' }
  | { status: 'ready'; image: PuzzleImage }
  | { status: 'error' };

/** Precarga la imagen para que las fichas no aparezcan vacías al empezar. */
function preload(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => reject(new Error(`No se pudo cargar la imagen: ${url}`));
    img.src = url;
  });
}

/** Obtiene del backend la imagen del desafío diario. */
export function useDailyImage() {
  const [state, setState] = useState<DailyImageState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getDailyChallenge(controller.signal)
      .then(async ({ image }) => {
        await preload(image.url);
        if (!controller.signal.aborted) {
          setState({ status: 'ready', image: { name: image.name, url: image.url } });
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        console.error('[slidle] Error al obtener el desafío diario', err);
        setState({ status: 'error' });
      });

    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  return { state, retry };
}
