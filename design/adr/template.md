# ADR-NNNN: Título corto en forma de decisión

<!-- Ej.: "ADR-0003: Usar REST con JSON para la API del backend" -->

| Campo          | Valor                                                     |
|----------------|-----------------------------------------------------------|
| **Estado**     | Propuesto · Aceptado · Rechazado · Obsoleto · Reemplazado por [ADR-XXXX](XXXX-titulo.md) |
| **Fecha**      | AAAA-MM-DD                                                |
| **Autor(es)**  | @usuario                                                  |
| **Revisores**  | PM, Frontend, QA… (quienes deben estar enterados)         |
| **Fase**       | Prototipo · MVP · Producción                              |
| **Relacionado**| ADR-XXXX, issue #NN, PR #NN                               |

---

## 1. Contexto

<!--
¿Qué problema o necesidad obliga a tomar esta decisión AHORA?
Describe la situación sin opinar todavía: estado actual del sistema,
restricciones del equipo, del presupuesto, del frontend, plazos.
Un lector que llegue en 6 meses debe entender por qué esto importaba.
-->

## 2. Fuerzas y restricciones

<!-- Lo que condiciona la decisión. Marca lo que es obligatorio. -->

- **Obligatorio:** …
- **Deseable:** …
- **Restricción técnica:** …
- **Restricción de equipo/tiempo/costo:** …

## 3. Opciones consideradas

### Opción A: Nombre

- **Descripción:** …
- **Ventajas:** …
- **Desventajas:** …
- **Costo / esfuerzo estimado:** …

### Opción B: Nombre

- **Descripción:** …
- **Ventajas:** …
- **Desventajas:** …
- **Costo / esfuerzo estimado:** …

### Opción C: No hacer nada / posponer

- **Qué pasa si no decidimos ahora:** …

### Comparación rápida (opcional)

| Criterio            | Opción A | Opción B | Opción C |
|---------------------|:--------:|:--------:|:--------:|
| Simplicidad         |          |          |          |
| Costo               |          |          |          |
| Escalabilidad       |          |          |          |
| Encaje con el equipo|          |          |          |

## 4. Decisión

<!--
Una frase clara en voz activa: "Usaremos X para Y".
Luego el porqué, en 2–5 líneas, conectado con las fuerzas de la sección 2.
-->

**Usaremos …** porque …

## 5. Consecuencias

### Positivas
- …

### Negativas / deuda que aceptamos
- …

### Riesgos y mitigación
| Riesgo | Probabilidad | Impacto | Mitigación |
|--------|:------------:|:-------:|------------|
| …      | Baja/Media/Alta | Bajo/Medio/Alto | … |

## 6. Cuándo revisar esta decisión

<!-- Disparadores concretos que harían reabrir el ADR. -->

- Cuando …
- Antes de pasar a la fase …

## 7. Plan de implementación (opcional)

- [ ] Paso 1
- [ ] Paso 2

## 8. Referencias

- [Enlace a documentación, benchmark, discusión, issue]

---
<!--
Reglas del equipo para ADRs:
- Un ADR = una decisión. Si hay dos, son dos archivos.
- Los ADRs aceptados NO se editan en su contenido; si cambia la decisión,
  se crea uno nuevo y el viejo pasa a "Reemplazado por ADR-XXXX".
- Nombre del archivo: NNNN-titulo-en-kebab-case.md (ej. 0003-api-rest-json.md).
- Se revisan en un PR, como el código.
-->
