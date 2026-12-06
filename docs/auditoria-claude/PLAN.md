# Plan de mejora (preparado, sin ejecutar)

Une los hallazgos de [INFORME.md](INFORME.md) y de [la auditoría de Codex](../AUDITORIA_APRENDIZAJE.md). Conviene que **un solo agente** lo ejecute; empezar con `git init` y un primer commit.

## Decisiones que te tocan

| Pregunta | Mi recomendación |
|---|---|
| ¿Sentido principal? | Mezclado, con más peso en español → inglés. El inglés → español queda para comprender |
| ¿Vas a usar IA paga? | Opcional. La corrección local tiene que ser confiable sola |
| ¿B2 solo con tu temario? | Primero tu temario en formato B2; después un bloque "Extra B2" separado |

## Fases

### 0. Red de seguridad
Git, copia del progreso actual y casos de prueba con cada ejemplo fallido de los dos informes.

### 1. Confiabilidad (lo primero)
| Tarea | Archivos | Se da por hecha cuando |
|---|---|---|
| Tipeo: no perdonar si la palabra escrita existe; tilde que cambia tiempo o significado es error | `domain/correct.ts` | La tabla de falsos aciertos falla toda |
| Chequear negación, sujeto, tiempo y modal antes del puntaje | `domain/correct.ts` | Una negación perdida nunca es "Casi" |
| Variantes: 's, números, orden de adverbios y cláusulas, may/might, were/was, artículos | `correct.ts`, `generator/` | Los falsos rechazos pasan |
| Cada intento con identificador; la IA solo actualiza el suyo; cancelar al salir | `ui/Practice.tsx`, `ui/store.tsx` | La prueba de salir a mitad no pierde nada |
| Validar respaldo y respuesta de IA; pantalla de recuperación | `services/`, `main.tsx` | Ningún archivo deja la app en blanco |
| Arreglar el español de las comparaciones y las consignas ambiguas | `generator/` | Cada consigna indica qué estructura pide |

### 2. Mano, pantalla y sonido
- Recordar el modo elegido; deshacer; hoja que se agranda; guardar la imagen del intento.
- "Esto leí" editable antes de calificar.
- Probar en tu teléfono el teclado de escritura a mano de Gboard (Android): permite escribir a mano **sin IA paga** y usar el corrector local. Hay que revisar que no te autocorrija.
- Corrección en capas: veredicto, el error principal, y el detalle plegado. "Siguiente" siempre visible.
- Pronunciación: read pasado, four, the + sonido, acento en partículas y monosílabos; voz y texto del mismo acento.

### 3. Contenido hasta cubrir el temario
- Etiquetar cada subpunto y exigir un mínimo (propuesta: 30 frases revisadas por subpunto), con un test que lo cuente.
- Contracciones naturales en lo generado.
- Pasar de 12 a unos 60 textos: diálogos, mensajes, correos y relatos.

### 4. Modo B2 con tu temario

Tu temario es más o menos A2-B1. El formato B2 sube la exigencia, pero **no alcanza solo para aprobar un B2 First**.

Formato oficial según [Cambridge](https://www.cambridgeenglish.org/exams-and-tests/qualifications/first/format/): Reading and Use of English dura 1 h 15, con 52 preguntas. Las partes que puede entrenar la app:

| Parte | Qué es | Preguntas / puntos | Con tus temas |
|---|---|---|---|
| 1 | Elegir entre 4 opciones | 8 / 1 c/u | win/earn, miss/lose, bring/take, lend/borrow, say/tell, phrasal verbs |
| 2 | Completar sin opciones | 8 / 1 c/u | auxiliares, preposiciones, relativos, conectores |
| 3 | Formar palabras | 8 / 1 c/u | marry → marriage, retire → retirement, use → useful (contenido nuevo) |
| 4 | Reescribir con una palabra clave, 2 a 5 palabras | 6 / hasta 2 c/u | casi toda tu gramática |

Ejemplos de parte 4:

| Frase | Clave | Completar |
|---|---|---|
| Someone stole my bike last night. | WAS | My bike **was stolen** last night. |
| I started living here five years ago. | FOR | I **have lived here for** five years. |
| It isn't necessary for you to wash the car. | HAVE | You **do not have to wash** the car. |
| This house is cheaper than that one. | AS | This house **is not as expensive as** that one. |
| "I'll call you tomorrow," Ana said to me. | TOLD | Ana **told me she would call** me the next day. |

Escalera de dificultad por subtema (subís con aciertos separados en el tiempo, no seguidos):
1. Reconocer (inglés → español).
2. Producir (español → inglés).
3. Transformar y corregir errores ajenos.
4. Simulacro con reloj, mezclado, sin pistas ni título del tema.

Además:
- **Writing:** 140 a 190 palabras (ensayo, mail, reseña, informe), corregido por IA en contenido, logro comunicativo, organización y lengua. Necesita clave.
- **Listening:** dictado y preguntas con la voz del teléfono. Es un entrenamiento, no reemplaza audios reales.
- **Speaking:** hablar un minuto y revisar la transcripción. El reconocimiento de voz del navegador [varía según el equipo](https://textintoaudio.com/speech-recognition-browser-support).
- **Extra B2 (fuera de tu temario):** third conditional, wish / if only, must have / can't have, present perfect continuous, causativo (have something done), preguntas indirectas reportadas, despite / in spite of.

El puntaje del simulacro es orientativo: no convierte a la escala oficial.

### 5. Que sea más inteligente
- **Cuaderno de errores:** guardar el tipo de error y armar sesiones solo con eso.
- **Segundo intento con pista** antes de mostrar la respuesta.
- **Diagnóstico inicial** de 20 preguntas.
- **Repaso con [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs)**, con tarjetas separadas para reconocer y producir. Según la [documentación de Anki](https://docs.ankiweb.net/faqs/what-spaced-repetition-algorithm), FSRS necesita menos repasos para la misma retención.
- **Sesión diaria:** repasos vencidos, material nuevo, mini simulacro y resumen.
- Indicador principal: aciertos en frases nuevas a los 7 y 21 días.

## Librerías (versiones consultadas hoy en npm; ninguna instalada)

Todas gratuitas: para este tamaño de app no hace falta pagar.

| Librería | Para qué | Cuándo |
|---|---|---|
| zod 4.6.7 | Validar respaldo e IA | Fase 1 |
| react-error-boundary 6.1.6 | Evitar la pantalla en blanco | Fase 1 |
| @playwright/test 1.65 + @axe-core/playwright 4.14 | Pruebas en navegador y accesibilidad | Fase 1 |
| perfect-freehand 1.2.3 | Trazo que se siente como birome | Fase 2 |
| lucide-react 1.88 | Íconos parejos | Fase 2 |
| @fontsource-variable/newsreader + @fontsource/caveat | Misma tipografía en todos los teléfonos, sin conexión | Fase 2 |
| @base-ui/react 1.9 | Paneles y diálogos accesibles, solo si hacen falta | Fase 2 |
| ts-fsrs 6.0.1 | Repetición espaciada | Fase 5 |
| dexie 4.4.7 | Historial completo de intentos | Fase 5 |
| vite-plugin-pwa 2.0 | Actualizaciones sin conexión bien resueltas | Cuando se publique |
| motion 15 | Animaciones | Solo si el CSS no alcanza |

No las recomiendo: tesseract.js (poco apto para letra manuscrita) y confeti o animaciones decorativas. Si la lectura de letra por IA no convence, una alternativa paga a evaluar es [MyScript](https://developer.myscript.com/) (precio sin verificar).

## Skills

| Skill | Estado | Uso |
|---|---|---|
| premium-ux-ui, impeccable, emil-design-eng | Instaladas | Rediseño y detalle de interacción |
| ui-design-review, accessibility, web-design-guidelines | Instaladas | Revisión antes de dar por terminado |
| playwright-best-practices, quality-security | Instaladas | Pruebas |
| claude-api | Disponible | Corrección y lectura con IA |
| Claude Education Skills Library | En el catálogo, no instalada; de la comunidad | Práctica de recuperación y diseño de ejercicios. Opcional |

## Límites de este plan

No estimé costo de la IA por corrección ni tiempos de desarrollo. Los mínimos de contenido y los intervalos son propuestas a ajustar con tu uso.
