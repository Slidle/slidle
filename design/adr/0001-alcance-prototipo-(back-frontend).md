# ADR-0001: Prototipo funcional con usuario invitado.

| Campo          | Valor                                              |
|----------------|----------------------------------------------------|
| **Estado**     | Aceptado                                           |
| **Fecha**      | 2026-11-21 (revisado 2026-11-29: backend en Hono)  |
| **Autor**  | Andrés (Backend)                                   |
| **Revisores**  | PM, UX/UI, Frontend, QA                            |
| **Fase**       | Prototipo                                          |
| **Relacionado**| ADR-0002 (despliegue), ADR-0003 (tipo de API), ADR-0004 (bucket), ADR-0005 (moderación) |

---

## 1. Contexto

La aplicación es un juego web de puzzles deslizantes: una imagen (animales) se corta
en una cuadrícula de N×N (3×3, 4×4, ...), se desordena y el usuario la ordena moviendo
las fichas. Se registran estadísticas: tiempo, movimientos, puntuación, meta del día,
racha y logros.

Lo que muestra el prototipo de UI (*Slidle puzzle*, "Un nuevo desafío cada día"):

- **Desafío diario** con fecha en la cabecera.
- **Dificultades:** 3×3 Principiante (**8 piezas**) y 4×4 Desafío (**15 piezas**, más puntos).
  Es un puzzle deslizante clásico: N²−1 fichas y un hueco.
- **Inicio de partida:** al pulsar "Comenzar desafío" se mezclan las piezas y arranca el cronómetro.
- **Estadísticas de la partida:** tiempo, movimientos, puntuación.
- **Progreso:** meta del día (ej. 0 / 2.000 pts), racha.
- **Secciones:** desafíos anteriores, estadísticas (evolución), logros (0 de 30), ajustes
  (sonido, tema y cuenta).
- **Usuario:** "Invitado" en la cabecera.

Estado actual:

- **Frontend:** React + TypeScript + Vite, el más avanzado. Publicado en GitHub Pages
  (`github.io`, hosting estático) y preparado para desplegarse en Vercel.
- **Repositorio:** monorepo en GitHub.
- **Backend:** Hono + TypeScript sobre Node.js, en `backend`. Se desarrolla
  en `localhost` y se despliega en Vercel. PostgreSQL sigue acordado, pero aún no se implementa.
  *(Revisión 2026-11-29: reemplaza a JDK 21 / Spring; ver §4.0.)*
- **Equipo:** una persona por rol (PM, UX/UI, QA, Frontend, Backend).

Necesitamos un primer prototipo funcional que integre frontend y backend, sin bloquearnos en decisiones de infraestructura, autenticación o moderación
que aún no están tomadas.

## 2. Fuerzas y restricciones

- **Obligatorio:** empezar por lo más sencillo y poder escalar sin reescribir.
- **Obligatorio:** el frontend ya trocea la imagen; el backend no duplica esa lógica.
- **Restricción técnica:** GitHub Pages solo sirve archivos estáticos; no ejecuta el backend.
- **Deseable:** desplegar frontend y backend con poca configuración y sin administrar servidores.
- **Deseable:** que QA pueda probar flujos completos (jugar → guardar estadísticas).
- **Pendiente:** login con Google, bucket de imágenes, moderación automática.

## 3. Opciones consideradas

### Opción A: Prototipo con login desde el inicio
- **Ventajas:** el modelo de usuario queda definitivo desde el día uno.
- **Desventajas:** retrasa el primer entregable; obliga a decidir proveedor OAuth,
  sesiones/JWT y despliegue HTTPS antes de tener el juego funcionando.

### Opción B: Prototipo con usuario invitado (elegida)
- **Ventajas:** se integra el flujo principal (puzzle + estadísticas) de inmediato.
- **Desventajas:** las estadísticas no se pueden atar a una persona real; habrá migración.

### Opción C: Solo frontend, sin backend hasta tener login
- **Desventajas:** la QA no puede probar persistencia; el backend queda sin validar.

## 4. Decisión

0. **Tecnología del backend: Hono + TypeScript, desplegado en Vercel** *(revisión 2026-11-29)*.
   - Se descarta Java 21 + Spring Boot, acordado al inicio. Spring es más maduro y estable
     para un backend grande, pero Hono se despliega en Vercel sin configuración (la app es una
     función), comparte lenguaje con el frontend y arranca rápido en serverless.
   - El monorepo genera **dos proyectos de Vercel**: `frontend/` (Vite) y
     `backend/` (Hono). El frontend llama al backend con `VITE_API_URL` y el
     backend autoriza al frontend por CORS (`CORS_ORIGINS`).
   - Para desarrollar no hace falta Vercel CLI: `npm run dev` levanta la misma app con
     `@hono/node-server`.
   - Coste aceptado: en serverless no hay sistema de archivos persistente ni procesos largos.
     Afecta al almacenamiento de imágenes (punto 3) y a la conexión con PostgreSQL, que
     deberá usar un proveedor con *pooling* compatible con funciones.
**Construiremos un prototipo con usuario invitado y almacenamiento local de imágenes:**

1. **Usuario invitado:** el backend genera un identificador de invitado (UUID) en la
   primera visita; el frontend lo guarda y lo envía en cada petición. Las estadísticas
   se asocian a ese ID.
2. **Modelo preparado para login:** la tabla `users` existe desde ya con un campo
   `auth_provider` (`GUEST` ahora, `GOOGLE` después). Así, al llegar el login, la cuenta
   invitada se puede **vincular** a la de Google sin perder la racha.
3. **Imágenes en `./assets/images/puzzle/` del backend:** se cargan manualmente en el
   prototipo y se sirven en `GET /api/images/:id`. La base de datos guardará solo metadatos
   (id, ruta, estado de moderación, fecha) y nunca el binario. Mientras no haya base de datos,
   esos metadatos viven en un catálogo en memoria (`src/catalog/images.ts`).
   El acceso a archivos pasa por una interfaz (`ImageStorage`) con una implementación
   `LocalFileStorage`, para cambiarla por un bucket sin tocar el resto del código.
   En Vercel los archivos van empaquetados en la función (solo lectura).
4. **Troceado en el frontend:** el backend entrega la imagen completa y la configuración
   del puzzle (tamaño N, semilla de desordenado); el frontend corta y renderiza.
   - La mezcla **debe ser resoluble**: en un puzzle deslizante, la mitad de las
     permutaciones aleatorias no tienen solución. Se mezcla aplicando movimientos válidos
     desde el estado resuelto (o se comprueba la paridad), con la misma semilla en
     frontend y backend para poder validar después.
5. **Dos modos de juego:**
   - **Desafío diario (`DAILY`):** una imagen del día, con la **misma semilla para todos los
     jugadores** (una semilla por dificultad), así que todos reciben el mismo tablero
     desordenado. Da **más puntos** y permite logros exclusivos. El usuario puede no jugarlo.
   - **Juego libre (`FREE`):** cualquier imagen aprobada de la galería (y las subidas, cuando
     haya login), con una **semilla aleatoria** generada por el servidor en cada partida.
     Da menos puntos.
   - Tablas: `daily_challenges (fecha, image_id)` y
     `daily_challenge_boards (challenge_id, difficulty, seed)`. La semilla la genera el
     servidor al crear el desafío del día y no cambia.
   - El "día" lo define el **servidor con una zona horaria fija** del proyecto, no el reloj
     del navegador. De eso dependen el desafío vigente, la racha y la meta del día.
   - Que todos jueguen el mismo tablero hace que las partidas diarias sean comparables. Esto
     deja preparado un futuro ranking diario y la validación en el servidor (ADR-0007).
6. **Partidas:** `game_sessions` con `mode` (`DAILY`/`FREE`), `difficulty` (3, 4, …),
   `image_id`, `challenge_id` (solo en `DAILY`, nulo en `FREE`), `seed`, `started_at`,
   `finished_at`, `moves`, `time_ms`, `score`. El puntaje se calcula con una fórmula base y
   un multiplicador por modo y dificultad, guardados como configuración. "Desafíos anteriores" y
   "Estadísticas" se obtienen con consultas sobre esta tabla; no se guardan totales duplicados
   en el prototipo.
7. **Meta del día y racha:** se calculan a partir de las partidas del día (suma de `score`
   frente a la meta). La meta es una configuración (2.000 pts), no un valor fijo en el código.
8. **Logros:** catálogo `achievements` (los 30, cargados por migración) y
   `user_achievements (user_id, achievement_id, unlocked_at)`. Se evalúan al cerrar una partida.
9. **Moderación:** en el prototipo, toda imagen se carga como `APROBADA` manualmente
   (campo `moderation_status` ya presente: `PENDIENTE`, `APROBADA`, `RECHAZADA`).

## 5. Consecuencias

### Positivas
- Primer flujo completo probable por QA en poco tiempo.
- Las decisiones aplazadas (login, bucket, moderación) quedan aisladas detrás de
  interfaces y campos de estado, no esparcidas en el código.

### Negativas / deuda que aceptamos
- Las estadísticas se envían desde el cliente y se confían tal cual; cualquiera puede
  falsear puntuación. Se aborda cuando haya ranking (validar movimientos en el servidor
  con la semilla del puzzle).
- Si el invitado borra el almacenamiento del navegador, pierde su historial.
- `./assets` no sirve en un despliegue con varias instancias o sistema de archivos efímero.
  En Vercel es de solo lectura: añadir imágenes exige redesplegar, y las subidas de usuarios
  requieren el bucket (ADR-0004).
- Hono/Node tiene menos convenciones que Spring (inyección de dependencias, validación,
  migraciones): hay que elegir y documentar esas piezas (p. ej. Zod, Drizzle) al añadirlas.

### Riesgos y mitigación
| Riesgo | Probabilidad | Impacto | Mitigación |
|--------|:------------:|:-------:|------------|
| Imágenes subidas al repo quedan públicas | Media | Medio | `./assets` del backend en `.gitignore`, salvo la galería inicial aprobada |
| El frontend no logra llamar al backend (CORS o URL) | Media | Medio | `CORS_ORIGINS` en el backend y `VITE_API_URL` en el frontend, documentados en cada `.env.example`. En local, QA levanta ambos proyectos |
| `assets/**` no se incluye en la función de Vercel | Media | Alto | `includeFiles` en `vercel.json`; comprobar `GET /api/images/tigre` tras cada deploy |
| Migración invitado → Google pierde datos | Baja | Alto | Vinculación de cuentas diseñada desde ya (punto 2) |

## 6. Cuándo revisar esta decisión

- Al implementar login con Google.
- Al desplegar el backend en Vercel por primera vez (ADR-0002).
- Si las limitaciones de serverless (tiempo de ejecución, conexiones a PostgreSQL) bloquean
  una funcionalidad.
- Al permitir subida de imágenes por usuarios desde el frontend (ADR-0004, ADR-0005).
- Al agregar ranking o competencia entre usuarios.

## 7. Plan de implementación

- [x] Esqueleto del backend (Hono + TypeScript, plantilla `vercel`) en `backend`.
- [x] CORS configurable y cliente HTTP en el frontend (`VITE_API_URL`).
- [x] `ImageStorage` / `LocalFileStorage` y `GET /api/images/:id` con la imagen del tigre.
- [x] `GET /api/daily` (fecha según la zona horaria del proyecto + imagen del día). Todavía sin semillas.
- [x] Frontend compatible con Vercel (`base` configurable; GitHub Pages usa `/slidle/`).
- [ ] Crear los dos proyectos en Vercel y comprobar los despliegues.
- [ ] PostgreSQL (local con Docker Compose; en la nube, proveedor con *pooling*) con migraciones
      (p. ej. Drizzle o Kysely).
- [ ] Tablas: `users`, `images`, `daily_challenges`, `game_sessions`, `achievements`,
      `user_achievements`.
- [ ] Endpoints: crear invitado, desafío del día con semillas, iniciar partida (devuelve semilla),
      registrar resultado, historial, resumen de estadísticas (meta, racha), logros.
- [ ] Definir con PM la fórmula de puntuación (ADR-0007).
- [ ] Acordar con Frontend el contrato de la API (OpenAPI).

## 8. Preguntas abiertas para el equipo

- ~~¿El desafío diario es la misma imagen para todos?~~ **Resuelto:** sí, la misma imagen y
  la misma semilla para todos. El juego libre es aparte y usa una semilla aleatoria.
- **¿Cuántas veces se puede jugar el desafío diario?** Si se puede repetir, el segundo
  intento ya conoce el tablero. Opciones: un solo intento puntuable, o se queda el mejor.
- **¿El juego libre suma a la meta del día y mantiene la racha?** ¿O la racha solo cuenta
  días con el desafío diario completado?
- **¿Quién elige la imagen del día?** ¿Un admin la programa, o se toma al azar de la
  galería aprobada?
- **Las imágenes que suben los usuarios, ¿pueden llegar a ser imagen del día?**
- **¿Qué zona horaria define el día?** (afecta a la racha de usuarios en otros países).
  Provisional: `America/Argentina/Buenos_Aires`, configurable con `APP_TIMEZONE`.
- **¿Hay más dificultades (5×5…)?** El modelo ya admite cualquier N.

## 9. Referencias

- Plantilla del equipo: [template.md](template.md)
- Hono en Vercel: <https://hono.dev/docs/getting-started/vercel>
- Hono CORS middleware: <https://hono.dev/docs/middleware/builtin/cors>
