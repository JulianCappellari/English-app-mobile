# Plan «Profesor de inglés» — auditoría T-032 y backlog para implementar

- Autor: Claude (Opus 5.5), 2026-12-13. Modo: auditoría + plan. **No se cambió código de la app.**
- Base: `main` en `aa4397d`, árbol limpio. 212/212 pruebas y `tsc` OK al empezar.
- Destinatario: el modelo que implemente (Sonnet). Este archivo alcanza para empezar sin releer la conversación.
- Auditorías anteriores ya resueltas: T-028 (E1-E11, arreglados en T-029) y T-030/T-031 (FSRS, taller, contrastes, carga); detalle en `.ai-memory/sessions/` (carpeta local, fuera de Git). No se repiten acá.

## Estado de implementación (T-033, 13/12/2026)

| Tarea | Estado |
|---|---|
| F0-1 a F0-9, E18 | Hecho, con pruebas (`tests/corrector-meaning.test.ts`) |
| F1-1 reglas de errores | Hecho (`content/mal-rules.ts`), probado contra el banco |
| F1-2 pistas y «Escribila bien», F1-3 confusiones, F1-4 Gramática, F1-5 informe | Hecho |
| F2-1 a F2-5 (foto del alumno, clase de hoy, bienvenida, nivel, respaldo) | Hecho |
| F3-1 frase propia, F3-2 redacción, F3-3 voz (apagada por defecto), F3-4 ramas y juego de roles | Hecho. IA y micrófono NOT_RUN |
| F3-5 comprensión | Parcial: 8 textos nuevos con preguntas, no preguntas para los 124 existentes |
| F4-1 calibración | Hecho (Progreso, a partir de 30 frases) |
| F4-2 dificultad calibrada | No hecho a propósito: hace falta juntar datos y medir primero |
| F4-3 FSRS | Solo el registro de repasos (`State.revlog`). Actualizar FSRS requiere aprobar `ts-fsrs` |
| F4-4 rendimiento | Medido: estado de 359 kB, 4,9 ms en PC (lejos del límite de 50 ms); no se pasa a IndexedDB. Dividir el bundle rendía 7 % y complicaba el modo sin conexión: no se hizo |
| F4-5 naturalidad | Botón «suena rara» y guion `tools/naturalness.report.test.ts` (117 frases para revisar a mano) |
| Q1 Playwright | Pendiente de aprobación |
| Q2 cabeceras | `vercel.json`; verificar en el dominio después de publicar |
| Q3 revisión nativa | Pendiente: `mal-rules.ts`, `reading.ts`, `writing-tasks.ts`, `situation-branches.ts`, `placement-items.ts`, `levels.ts` |

## 0. Cómo leer este plan

| Marca | Significado |
|---|---|
| CONFIRMADO | Lo reproduje (guion con el corrector real o navegador). La evidencia está en el apéndice A. |
| PROBABLE | Surge de leer el código; falta reproducirlo. Reproducir antes de arreglar. |
| HIPÓTESIS | Mejora de producto o pedagógica sin medición con el usuario. Implementar y observar. |

Cada tarea tiene un ID (`F0-1`, `F1-3`…), archivos, diseño, criterios de aceptación y pruebas. Hacerlas **en orden de fase**: las fases 2 a 4 se apoyan en la taxonomía de errores y el motor de diagnóstico de las fases 0 y 1.

### Reglas para quien implementa

1. Leer `.ai-memory/ACTIVE_TASK.md` antes de tocar nada: Codex trabaja a veces en la misma carpeta. Si hay una tarea suya en curso, no editar.
2. Una tarea por vez. Registrar cada una en `.ai-memory` (prompt resumido, archivos, pruebas, pendientes) como en T-029..T-031.
3. Lógica en `src/domain` (pura: recibe reloj y azar, sin `Date.now()` ni `Math.random()` adentro). Efectos en `src/services`. Pantallas en `src/ui`.
4. **Compatibilidad de datos:** todo campo nuevo de `State` va en `ADDED_LATER` (`src/services/storage.ts`), con validador y valor por defecto. Un respaldo viejo tiene que seguir importándose. Agregar una prueba de «respaldo v1 sin el campo nuevo».
5. Sin dependencias nuevas sin preguntarle al usuario (están marcadas como DECISIÓN abajo).
6. Antes de cerrar cada tarea: `npm test`, `npm run build` y recorrido en el navegador a 375 px (`.claude/launch.json` → `cuaderno-dev`). Informar NOT_RUN para lo que no se pudo probar (teléfono físico, IA real, micrófono).
7. Comentarios y textos de la UI en español rioplatense, como el resto del código.
8. No commitear ni publicar sin que el usuario lo pida.

---

## 1. Diagnóstico general

La app ya tiene mucho de lo que hace un buen profesor: corrige con pistas graduadas, repasa con repetición espaciada (FSRS en palabras, agenda fija en dificultades), alterna temas, practica contrastes, guarda errores propios y arma un plan si hay fecha de examen. Lo que la separa de un profesor real es:

1. **Corrige comparando cadenas, no juzga el sentido.** Cambiar «derecha» por «izquierda» o «cat» por «dog» se califica «Casi» (medio acierto). Un profesor lo marca mal sin dudar. (CONFIRMADO)
2. **Señala la diferencia, pero no diagnostica el error.** Ante «She explained me the problem» muestra «Sobra "me" / Te faltó "to"». Un profesor diría: «*explain* no lleva a la persona directo: *explain something to someone*». Hoy hay 15 reglas de este tipo (`TRAPS`); los errores típicos de un hispanohablante son cien o más. (CONFIRMADO)
3. **No planifica una clase.** Inicio ofrece doce entradas del mismo peso (práctica, errores, taller, contrastes, conversaciones, examen, textos, dictado, banco, temas…) y una sugerencia. El alumno decide qué hacer. Un profesor llega con la clase armada. (CONFIRMADO en navegador)
4. **No sabe el nivel del alumno.** No hay prueba de nivel ni bienvenida. Los temas no tienen nivel MCER (A1-B2). (CONFIRMADO)
5. **Casi todo es traducción de frases dadas.** Falta producción libre (escribir una frase propia, un correo corto) y oral (responder hablando). (CONFIRMADO)
6. **El modelo del alumno está fragmentado.** Hay cinco agendas (`retries`, `listening`, `lab`, `workshop`, FSRS de palabras) y cuatro taxonomías de errores (`IssueType` 8, `ErrorKind` 9, categorías de `lab` 21, `CONCEPTS` 25). Cada pantalla mide algo distinto y no hay una respuesta única a «¿qué sé y qué no?». (CONFIRMADO leyendo el código)
7. **No informa como un profesor.** Hay historial y tendencias, pero no un informe del tipo «esta semana tu error principal fue X, bajó de 18 % a 11 %; la próxima trabajamos Y». (CONFIRMADO)

---

## 2. Errores encontrados

| ID | Gravedad | Hallazgo | Estado | Dónde |
|---|---|---|---|---|
| E1 | Alta | Cambiar una palabra de contenido por otra que cambia el sentido (derecha/izquierda, cat/dog, brother/sister, red/blue, his/her, him/her) da «Casi» y suma medio acierto | CONFIRMADO (guion y navegador) | `domain/correct.ts` `compareWord`, `keyWord`, veredicto |
| E2 | Alta | La primera pista elige el tipo del **primer** error, no el más grave: con «toma… a la izquierda» dice «Las palabras están: revisá cómo se escriben» | CONFIRMADO (navegador) | `ui/Practice.tsx:408`, `domain/errors.ts` `classify` |
| E3 | Media | El imperativo con tú se toma como error de tilde: «Toma la primera calle» → «Tilde: toma se escribe tomá». El mapa de voseo (`SYNONYMS.es`) cubre unos 15 verbos a mano | CONFIRMADO (navegador) | `domain/correct.ts` `SYNONYMS.es` |
| E4 | Media | «I will call you when I will arrive» da el mensaje «Cambia un dato o el sentido de la frase. Sobra «will»». Es un error de gramática, no de sentido; la trampa de `if/unless` no cubre `when/as soon as/before/after/until` | CONFIRMADO (guion) | `correct.ts` `MODALS`/`keyWord`, `TRAPS` |
| E5 | Media | Variantes válidas bajan a «Casi»: «three times per week» frente a «a week» | CONFIRMADO (guion) | `correct.ts`, `variants.ts` |
| E6 | Media | Cambiar un número («ten» por «five») se clasifica como tipo `other`: el historial y el informe lo cuentan como «Otro» | CONFIRMADO (guion) | `domain/errors.ts` `kindOf` |
| E7 | Media | Falsos amigos no se reconocen: «Estoy embarazado de trabajo» por «agobiado» da «Casi»; «Actualmente» por «En realidad» no explica nada | CONFIRMADO (guion) | no existe lista de falsos amigos |
| E8 | Media | Los números se normalizan sólo de 0 a 10 («twenty-five» frente a «25» sería palabra distinta) | PROBABLE | `correct.ts` `NUMBERS_EN/ES` |
| E9 | Media | La corrección de la IA no alimenta la taxonomía: si la IA califica, los tipos de error se calculan igual con el corrector local, que puede discrepar | CONFIRMADO (código) | `ui/Practice.tsx` `finish`, `services/ai.ts` `SCHEMA` |
| E10 | Media | IA: `max_tokens` 2000-4000 con Opus 5.5, cuyo razonamiento no se puede apagar (sólo bajar con `effort`), puede cortar la respuesta («llegó cortada») | PROBABLE | `services/ai.ts` |
| E11 | Baja | IA: `transcribe` y `askJson` no usan `fallbacks: 'default'` como `review`; un rechazo del clasificador en esos pedidos no tiene respaldo | CONFIRMADO (código) | `services/ai.ts` |
| E12 | Baja | Un «Casi» en Palabras actualiza la memoria FSRS como «Hard» (aprobado) pero la tarjeta vuelve a los 10 minutos como si hubiera fallado: la memoria y el plazo se contradicen | CONFIRMADO (código) | `domain/scheduler.ts` `reviewWord` |
| E13 | Baja | Frases generadas poco naturales: «Lucy es más o menos en arte», «Do you know where Tom watches a film?»; «Tom» se repite como sujeto | CONFIRMADO (muestra de 729) | `domain/generator/*` |
| E14 | Baja | Sólo se guardan 250 intentos y 40 errores: no alcanza para calibrar FSRS ni la dificultad, ni para un informe mensual | CONFIRMADO (código) | `services/storage.ts`, `progress.ts` |
| E15 | Baja | Cada `update` vuelve a leer y validar el estado entero de `localStorage` (`load()` dentro de `commit`). Con banco de 1,5 MB y 600 dificultades puede pesar en un teléfono modesto | PROBABLE (sin medir) | `ui/store.tsx` |
| E16 | Baja | No hay pruebas de interfaz: los arreglos de T-029 (atrás, salida, guardado al cerrar) sólo se verificaron a mano | CONFIRMADO | `tests/` |
| E17 | Baja | Sin cabeceras de seguridad del servidor (la CSP va en `<meta>`, que no admite `frame-ancestors`). Ya señalado en T-028 | CONFIRMADO | falta `vercel.json` |
| E18 | Media | La doble negación correcta del español se marca mal: «Ella no tiene ningún hermano» frente a «Ella no tiene hermanos» → «La negación cambia el sentido. Sobra «ningún»» | CONFIRMADO (guion) | `correct.ts` `NEGATION.es` como palabra clave. Arreglo: si la respuesta ya tiene «no» antes del verbo, «ningún/ninguna/nada/nadie» posterior refuerza y no invierte; tratar como `word` de costo bajo o lectura alternativa |

---

## 3. Backlog por fases

### Fase 0 — Que la corrección sea justa (hacer primero)

#### F0-1 · Errores de sentido en palabras de contenido (E1)
- **Archivos:** `src/domain/correct.ts`, nuevo `src/content/meaning.ts`, `tests/corrector-meaning.test.ts`.
- **Diseño:** agregar una clase «palabra crítica de sentido» además de negación, números y modales:
  1. **Opuestos y pares críticos** (datos en `content/meaning.ts`, ambos idiomas): left/right, before/after, buy/sell, lend/borrow, come/go, bring/take, open/close, start/finish, up/down, always/never, everything/nothing, more/less, first/last, yesterday/tomorrow, early/late, cheap/expensive… y en español izquierda/derecha, antes/después, comprar/vender, prestar/pedir prestado, traer/llevar, abrir/cerrar, siempre/nunca, ayer/mañana, temprano/tarde, barato/caro. 60-100 pares.
  2. **Pronombres de objeto y posesivos**: his/her/its/their/my/your/our, him/her/them/us/me; mi/tu/su/nuestro, me/te/lo/la/le/nos/les. Cambiar uno por otro cambia de quién se habla.
  3. **Sustantivos y adjetivos del vocabulario del curso con significado distinto**: si `got` y `expected` son ambos entradas de `WORDS` (o de `lexicon`) con distinto id, no figuran como sinónimos entre sí y no comparten lema → tipo `meaning`.
  - En `compareWord`, si cualquiera de las tres reglas se cumple, devolver `{ cost: 1, type: 'meaning' }`. El veredicto ya pasa a `wrong` con un `meaning`.
  - El mensaje en `describe` debe nombrar el cambio: «Cambia el sentido: «izquierda» no es «derecha».».
- **No hacer:** marcar `meaning` a cualquier palabra desconocida. Una paráfrasis válida con una palabra fuera del vocabulario debe seguir siendo `word` → «Casi», y el alumno tiene «Mi traducción puede ser válida».
- **Aceptación:** los casos del apéndice A1 (cat/dog, brother/sister, red/blue, his/her, him/her, izquierda/derecha) dan `wrong`. Las 729 frases de muestra siguen dando `perfect` contra sus propias variantes (guion del apéndice A2). Ninguna prueba actual se rompe.

#### F0-2 · La pista sale del error más grave (E2)
- **Archivos:** `src/domain/errors.ts`, `src/ui/Practice.tsx:408`, `src/ui/Conversation.tsx` si muestra pistas.
- **Diseño:** `classify` devuelve los tipos ordenados por gravedad: `negation > meaning > tense > agreement > order > preposition > article > vocabulary > spelling > other` (ver F0-5 para `meaning` y `pronoun`). `ERROR_HINTS[kinds[0]]` queda igual en la UI.
- **Aceptación:** «Toma la primera calle a la izquierda» contra «Tomá la primera calle a la derecha» → la primera pista habla del sentido, no de la ortografía. Prueba unitaria del orden.

#### F0-3 · Tú, vos y usted equivalen en todo el vocabulario (E3)
- **Archivos:** `src/domain/morph-es.ts`, `src/domain/correct.ts`.
- **Diseño:** generar las equivalencias a partir de los verbos que ya conjuga `morph-es` (`ES_VERBS` en `correct.ts` más los de `ACTIVITIES`), en lugar de la lista a mano:
  - Presente: tú (`tienes`) ↔ vos (`tenés`) ↔ usted (`tiene`) cuando la referencia usa la segunda persona.
  - Imperativo afirmativo: tú (`toma`, `ven`, `pon`, `sal`, `ten`, `haz`, `di`, `ve`) ↔ vos (`tomá`, `vení`, `poné`, `salí`, `tené`, `hacé`, `decí`, `andá`) ↔ usted (`tome`, `venga`…), con enclíticos (`siéntate` ↔ `sentate` ↔ `siéntese`).
  - Normalizar todas a la forma de vos (la del modelo) antes de alinear, como hace hoy `SYNONYMS.es`.
- **Cuidado:** «toma» también es 3.ª persona del presente («Tom toma café»). Normalizar sólo cuando la referencia tiene la forma de vos en esa posición (comparar contra la palabra esperada, no globalmente): en `compareWord`, si `expected` es imperativo/presente de vos y `got` es la forma de tú o usted del mismo verbo → `ok`.
- **Aceptación:** «Toma la primera calle a la derecha», «Sigue derecho», «Ven a casa» y «Tienes que ir» dan `perfect` contra sus modelos con voseo. «Tom toma café» sigue dando `perfect` contra sí mismo.

#### F0-4 · Tiempo futuro en oraciones temporales y mensajes de gramática (E4)
- **Archivos:** `src/domain/correct.ts`.
- **Diseño:** `will` sobrante o faltante **después de** `if|unless|when|as soon as|before|after|until|once` es tipo `form` (no `meaning`) con el mensaje «Después de when / as soon as / if va presente, aunque hable del futuro: "when I arrive"». Ampliar la trampa correspondiente. `will` frente a otro modal (`must`, `can`, `should`) sigue siendo `meaning`.
- **Aceptación:** «I will call you when I will arrive» → veredicto `close` o `wrong` según el puntaje, tipo `tense`, mensaje sin «Cambia un dato». Prueba.

#### F0-5 · Taxonomía de errores con «sentido» y «pronombres» (E6)
- **Archivos:** `src/domain/errors.ts`, `src/services/progress.ts` (`BLAMED`), `src/services/storage.ts` (validador), UI de Progreso.
- **Diseño:** agregar `meaning` («Sentido y datos»: números, opuestos, falsos amigos) y `pronoun` («Pronombres y posesivos») a `ERROR_KINDS`. `kindOf`: número o par de F0-1 → `meaning`; pronombre/posesivo → `pronoun`. `isErrorKind` acepta los nuevos; los datos viejos siguen leyéndose.
- **Aceptación:** «ten» → «five» se cuenta como `meaning`; his/her como `pronoun`. Un respaldo con sólo los tipos viejos se importa.

#### F0-6 · Variantes equivalentes (E5) y números (E8)
- **Archivos:** `src/domain/correct.ts`, `src/domain/variants.ts`, `src/content/meaning.ts`.
- **Diseño:**
  - Tabla de frases equivalentes que se prueban como lecturas alternativas de la respuesta (igual que hoy `have got`): `per week|a week`, `per day|a day`, `at the weekend|on the weekend`, `different from|different to`, `in the street|on the street`, `on holiday|on vacation`, `got|gotten` (sólo si se acepta inglés americano), `toilet|bathroom` según contexto… Empezar con 20 bien elegidas; cada una con prueba.
  - Números: normalizar cardinales 0-100 en palabras y cifras («twenty-five», «twenty five», «25»; «veinticinco», «25») y años de cuatro cifras.
- **Aceptación:** «three times per week» → `perfect`. «I am twenty-five» = «I am 25». Pruebas.

#### F0-7 · Falsos amigos (E7)
- **Archivos:** `src/content/false-friends.ts` (nuevo), `src/domain/correct.ts`.
- **Diseño:** lista de 40-60 pares con explicación: actually/actualmente, library/librería, embarrassed/embarazada, assist/asistir, carpet/carpeta, sensible/sensible, exit/éxito, realise/realizar, attend/atender, college/colegio, constipated/constipado, eventually/eventualmente, fabric/fábrica, large/largo, parents/parientes, record/recordar, support/soportar, introduce/introducir, discuss/discutir, compromise/compromiso, deception/decepción, molest/molestar… Cuando la respuesta usa el falso amigo y la referencia no: tipo `meaning`, consejo con la explicación («*actually* es "en realidad"; "actualmente" es *currently*»). Funciona en los dos sentidos.
- **Aceptación:** los dos casos del apéndice A1 explican el falso amigo y el de «embarazado» da `wrong`.

#### F0-8 · IA más robusta y que alimente el historial (E9, E10, E11)
- **Archivos:** `src/services/ai.ts`, `src/ui/Practice.tsx`.
- **Diseño:**
  - `max_tokens: 16000` en los tres pedidos (sólo se paga lo que se genera; evita cortes por el razonamiento). Mantener `effort: 'low'`.
  - Agregar `betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default'` a `transcribe` y `askJson` cuando el modelo no es Haiku (como en `review`).
  - En el `SCHEMA` de `review`, agregar `errors: { type: 'array', items: { enum: ERROR_KINDS } }` y pedir en el sistema que clasifique con esas categorías. En `finish`, si la IA corrigió, usar `ai.errors` (validadas contra `ERROR_KINDS`) en lugar de `classify` local.
  - Errores: usar las clases tipadas del SDK (`Anthropic.AuthenticationError`, `RateLimitError`, `APIError`) en `explainError` en lugar de comparar `status`. Detalle menor.
- **DECISIÓN del usuario (no cambiar sin preguntar):** el modelo por defecto es Opus 5.5 (USD 4 / 20 por millón de tokens). Haiku 5.5 cuesta USD 0,10 / 0,50. Propuesta: mostrar en Ajustes un costo aproximado por corrección de cada modelo y dejar elegir; no cambiar el valor por defecto sin su OK.
- **Aceptación:** pruebas con un cliente simulado: respuesta con `errors` se valida y se usa; `errors` inválido se descarta sin romper. NOT_RUN con clave real hasta que el usuario la pruebe.

#### F0-9 · Coherencia de «Casi» en Palabras (E12)
- **Archivos:** `src/domain/scheduler.ts`.
- **Diseño (decisión registrada):** si el «Casi» viene sólo de ortografía o tilde → calificar `Good` y seguir el plazo de FSRS. Si viene de otra cosa (falta el artículo, otra palabra) → `Again` para FSRS y vuelve a los 10 minutos. Hoy es `Hard` y 10 minutos a la vez. `recordWord` necesita saber el tipo de error: pasar `minorOnly` desde `Words.tsx`.
- **Aceptación:** prueba de ambos caminos; la prueba de `tests/adaptive.test.ts` que dependa de esto se ajusta documentando el motivo.

---

### Fase 1 — Un profesor que explica

#### F1-1 · Motor de diagnóstico de errores típicos («mal-rules») — la mejora más importante
- **Qué resuelve:** hoy el alumno ve la diferencia; con esto ve **por qué** y **la regla**. Es lo que más acerca la app a un profesor.
- **Archivos:** nuevo `src/domain/diagnose.ts`, nuevo `src/content/mal-rules.ts`, `src/domain/correct.ts` (reemplaza `TRAPS`), `tests/diagnose.test.ts`.
- **Contrato:**
  ```ts
  interface MalRule {
    id: string;                      // 'explain-to', 'have-years', 'want-that'
    lang: 'en' | 'es';               // idioma en que se escribe la respuesta
    detect: RegExp | ((answer: string[], reference: string[]) => boolean); // sobre tokens normalizados
    kind: ErrorKind;                 // para el historial
    concept?: string;                // id de CONCEPTS (lab-concepts.ts) para «Ver la regla»
    explain: string;                 // una o dos frases, rioplatense
    wrong: string; right: string;    // ejemplo contrastivo ✗ / ✓
    level: 'A1' | 'A2' | 'B1' | 'B2';
  }
  diagnose(answer: string, accepted: string[], lang): Diagnosis[]  // ordenadas por especificidad
  ```
- **Reglas:** la regla no dispara si también dispara sobre alguna respuesta aceptada (mismo resguardo que `TRAPS`). Si dos reglas cubren el mismo fragmento, gana la más específica (más tokens en el patrón). Máximo dos diagnósticos por respuesta.
- **Contenido inicial (60 reglas, ampliar a 120):** transferencias del español al inglés. Como mínimo todas las del apéndice A1 y: `am agree`, `have N years`, `explain me`, `want that you`, `more tall / more big`, `live since` (presente con since/for), `when/if … will`, `people is`, `the people` genérico, `the life/the nature` genéricos, `a advice / informations / furnitures`, `make a photo`, `do a mistake`, `say me`, `listen music`, `arrive to`, `depend of`, `think in`, `married with`, `discuss about`, `enter in`, `go to home`, `in the morning` frente a `on Monday morning`, `since two years`, `during two years`, `I am agree`, `it's depends`, `must to`, `can to`, `would like + -ing`, `enjoy to`, `stop to` (sentido), `let him to`, `make him to`, `didn't went`, `doesn't has`, `don't have money` ok frente a `I have not money`, `there is many`, `how much people`, `a lot of` en preguntas negativas (ok), adjetivos con plural (`differents`), orden adjetivo-sustantivo (`a car red`), orden de adverbios de frecuencia (`I go always`), tiempo al final (`I went yesterday to`), `also` al final, `actually`, `sensible`, `assist`, `the most + -est`, `as … than`, `the same that`, `so much / so many`, `very much` antes del objeto, `who` frente a `which` para cosas, `whose`, `it is raining` frente a `it rains` ahora, `I am used to + infinitivo`, `prefer … than`.
  Del inglés al español (respuestas en español): calcos como `aplicar a un trabajo`, `hacer sentido`, `tomar una decisión` (válido, no regla), `en el fin de semana` (válido), `realizar` por *realise*, `soportar` por *support*, `es mi tiempo de` … ; tiempos: *present perfect* traducido siempre como pretérito perfecto (aceptable en rioplatense: no marcar), *used to* como «usar».
- **UI:** en la corrección, debajo de los cambios, una tarjeta «Por qué» con `explain`, el ✗/✓ y un botón «Ver la regla» que abre el concepto (`lab-concepts`). La pista 1 de F1-2 usa la regla.
- **Aceptación:** cada regla con 2 casos positivos y 2 negativos. **Prueba de propiedad:** ninguna regla dispara sobre las respuestas aceptadas del banco (enumerar todos los patrones con 3 semillas, como el guion del apéndice A2, más `CURATED`, `TEXTS` y las réplicas de conversaciones). Todos los casos del apéndice A1 reciben un diagnóstico.

#### F1-2 · Escalera de ayuda como la de un profesor
- **Archivos:** `src/ui/Practice.tsx`, `src/ui/Conversation.tsx` (hoy no tiene pistas graduadas: T-030 lo dejó pendiente).
- **Diseño:** cuatro peldaños, cada uno cuesta crédito:
  1. **Pista de reflexión** sacada de la regla o del tipo: «¿Qué tiempo va con *since*?» (si no hay regla, el `ERROR_HINTS` del tipo más grave).
  2. **Dónde está** (las zonas que ya existen).
  3. **Media respuesta:** la primera letra o la palabra que falta del fragmento señalado.
  4. **Corrección** con «Por qué» (F1-1).
  - Después de ver la corrección, ofrecer **«Escribila bien»**: el alumno reescribe la frase correcta sin mirarla (se oculta la respuesta modelo). No cambia la nota; si la escribe bien, el repaso se programa normal; si no, vuelve antes. Opción en Ajustes para desactivarlo.
- **Aceptación:** recorrido en navegador con una respuesta con error de regla y otra sin regla. La reescritura no suma al objetivo diario dos veces.

#### F1-3 · Matriz de confusiones del alumno
- **Archivos:** nuevo `src/domain/confusions.ts`, `services/progress.ts`, `services/storage.ts` (`State.confusions`, en `ADDED_LATER`).
- **Diseño:** por cada issue `word`/`form`/`meaning` con `got` y `expected`, sumar `confusions["in>on"]`, con decaimiento (multiplicar por 0,95 por semana) y tope de 300 pares. Sirve para: el informe (F1-5), proponer contrastes propios (`personal-contrasts.ts` ya existe para palabras del vocabulario; extender a preposiciones y auxiliares) y la clase del día (F2-2).
- **Aceptación:** pruebas de suma, decaimiento y tope.

#### F1-4 · Referencia de gramática consultable
- **Archivos:** nueva pantalla `src/ui/Grammar.tsx`; datos existentes de `content/lab-concepts.ts` (25 conceptos con regla, porqué, cómo pensarlo y ejemplos) e `content/intros.ts`.
- **Diseño:** índice por categoría con buscador; cada ficha muestra regla, ejemplos, el error típico y «Practicar esto» (sesión `mode: 'topic'` o lab). Se abre desde «Ver la regla» de cada corrección. Sin contenido nuevo al principio: reutilizar.
- **Aceptación:** navegación con atrás del teléfono (usar `useBack`), búsqueda, enlace desde una corrección.

#### F1-5 · Informe semanal «de profesor»
- **Archivos:** nuevo `src/domain/report.ts` (puro), sección en `Progreso`.
- **Contenido:** respuestas de la semana y % autónomas (sin pista ni traductor); error principal y su tendencia (`errorTrends` ya calcula 14 días; agregar 7); las tres confusiones más frecuentes (F1-3); palabras afianzadas nuevas; dificultades dominadas; temas que subieron/bajaron; **foco sugerido para la próxima semana** (el concepto con menor dominio y más errores). Botón «Compartir» con la Web Share API (texto plano) para mandárselo a un profesor real.
- **Aceptación:** prueba del cálculo con un historial armado; textos sin números inventados (si hay menos de 20 respuestas, decir «pocos datos»).

---

### Fase 2 — Un profesor que planifica

#### F2-1 · Modelo del alumno unificado (lectura, sin migrar datos)
- **Archivos:** nuevo `src/domain/learner.ts`, `tests/learner.test.ts`.
- **Diseño:** una capa que **lee** el estado actual y devuelve una foto por «componente de conocimiento»:
  ```ts
  interface Knowledge { id: string; kind: 'concept' | 'topic' | 'word' | 'contrast'; title: string;
    mastery: number;        // 0-1, media de la Beta con olvido (scheduler.retention)
    evidence: number;       // respuestas efectivas; <3 = «pocos datos»
    due: boolean; lastAt?: number; trend: -1 | 0 | 1 }
  learnerSnapshot(state, now): Knowledge[]
  ```
  - Fuentes: `structures` (conceptos), `directionSkills`/`skills` (temas), `words` (FSRS → `expectedRecall`), `contrasts`, `lab.items` (estado y agenda).
  - **Ponderar la evidencia** al actualizar habilidades (cambio en `updateSkill` vía un parámetro `weight`): primer intento autónomo 1; con pista o traductor 0,5; repetición inmediata después de ver la respuesta 0,25. Hoy todas pesan igual.
- **Por qué no BKT ni Elo por ítem:** un solo alumno no da datos para ajustar parámetros por ítem. La Beta con olvido ya existe, es explicable y alcanza. Ver C2 para la dificultad.
- **Aceptación:** la foto coincide con lo que muestran Progreso y Palabras para el mismo estado (prueba con un estado de ejemplo). No cambia ningún dato guardado.

#### F2-2 · «Clase de hoy»: planificador de sesión
- **Archivos:** nuevo `src/domain/lesson.ts` (puro), nuevo `src/ui/Lesson.tsx`, `src/ui/Screens.tsx` (Inicio), `src/main.tsx` (sesión `mode: 'lesson'`).
- **Estructura de una clase** (como una clase real):
  1. **Calentamiento** (2-3 min): repasos vencidos más urgentes (errores, palabras, dictados).
  2. **Foco del día** (1 min): mini-lección del concepto elegido (ficha de F1-4 + una pregunta de control de opción múltiple o un hueco).
  3. **Práctica controlada** (5-8 ítems): frases del foco intercaladas con otros temas (`planPractice` con `matches` del concepto).
  4. **Producción** (1-2 ítems): frase propia con el foco (F3-1) o una réplica de conversación.
  5. **Escucha** (2 ítems): dictado del nivel.
  6. **Cierre:** resumen (`Summary`) + «tarea»: lo que vuelve mañana.
- **Algoritmo:** candidatos → restricciones duras → puntuación → selección voraz con presupuesto de tiempo.
  - Presupuesto: `exam.minutes` si hay examen; si no, minutos derivados del objetivo diario (registrar duración por ítem: agregar `ms` opcional a `Attempt` y usar la mediana por canal; por defecto 45 s frase, 15 s palabra, 30 s dictado).
  - Utilidad = urgencia (probabilidad de olvido: `1 − expectedRecall` en palabras, días de atraso en agenda) × importancia (peso del concepto en el examen o en los errores recientes) + cuota de novedad.
  - Restricciones: como máximo 40 % material nuevo; al menos un ítem de producción; no más de dos ítems seguidos del mismo tema; el foco aparece al menos 3 veces.
  - Determinista con semilla. Cada paso guarda su «por qué» para mostrarlo.
  - El foco se elige con F2-1: concepto con menor `mastery` y `evidence ≥ 3`, cuyos prerrequisitos (`PREREQUISITES` en `coach.ts`) estén firmes; si no hay datos, el siguiente tema del temario según el nivel (F2-4).
- **Inicio:** un botón principal «Empezar la clase de hoy · 12 min» con los tres pasos visibles; el resto de las entradas pasa a «Más formas de practicar» (plegado). Mantener «Practicar» libre como hoy para quien lo prefiera.
- **Aceptación:** pruebas de propiedad del planificador (respeta el presupuesto ±1 ítem, las cuotas, determinismo con semilla, estado vacío produce una clase válida, sin repasos no queda calentamiento vacío). Recorrido completo en navegador. La clase se puede abandonar y retomar el mismo día.

#### F2-3 · Bienvenida (primer uso)
- **Archivos:** `src/ui/Welcome.tsx`, `src/main.tsx`, `State.onboarded` (en `ADDED_LATER`; un estado con respuestas previas se considera ya incorporado).
- **Pasos:** qué es la app (una pantalla) → objetivo diario → sentido preferido → fecha de examen opcional → prueba de nivel opcional (F2-4) → aviso de que el progreso vive en el teléfono y cómo respaldarlo.
- **Aceptación:** se puede saltear todo; no aparece para quien ya tiene datos.

#### F2-4 · Nivel MCER y prueba de nivel adaptativa
- **Archivos:** `src/content/topics.ts` (campo `level` por tema), nuevo `src/domain/placement.ts`, `src/ui/Placement.tsx`.
- **Diseño:**
  - Etiquetar los 74 temas con A1/A2/B1/B2 (propuesta inicial de Claude, para revisión del usuario: tiempos simples y vocabulario básico A1-A2; perfecto, comparativos, modales A2-B1; pasiva, estilo indirecto, condicionales 2/3, relativos B1-B2; examen B2).
  - Prueba de 15-20 ítems (frases cortas ES → EN y huecos de `exam.ts`). Habilidad θ en una grilla de −3 a 3; dificultad del ítem por su nivel (A1 −1,5; A2 −0,5; B1 0,5; B2 1,5) más el ajuste de `difficultyOf`; modelo de Rasch `P = 1/(1+e^(−(θ−b)))`; estimación EAP con prior normal; siguiente ítem = el de mayor información (dificultad más cercana a θ), sin repetir tema; parar a los 20 ítems o con error estándar < 0,4.
  - Resultado: nivel estimado con su incertidumbre («entre A2 y B1»), temas por debajo marcados como «para repasar rápido» y por encima «todavía no».
  - Repetir cada 4 semanas (opcional) para mostrar progreso.
- **Límite que hay que decir en la UI:** es una estimación con ítems propios, no una certificación.
- **Aceptación:** simulación con alumnos sintéticos de θ conocido (−2, 0, 2): el θ estimado cae a menos de 0,7 en el 80 % de 200 corridas con semilla fija. Prueba del corte por error estándar.

#### F2-5 · Recordatorio de respaldo
- Pendiente desde T-028. Tarjeta en Inicio si pasaron 14 días o 300 respuestas desde la última exportación (`State.lastBackupAt`). Botón que usa la Web Share API con el archivo cuando está disponible y descarga si no.

---

### Fase 3 — Un profesor que te hace producir

#### F3-1 · «Escribí tu propia frase»
- **Archivos:** `src/domain/production.ts`, `src/ui/Produce.tsx`.
- **Diseño:** consigna «Escribí una frase sobre tu semana usando *since*» o «…con la palabra *borrow*». Corrección local sin referencia fija: (1) contiene la estructura (`concept.match`) o la palabra; (2) pasa el motor de reglas (F1-1) sin diagnósticos; (3) concordancias básicas (`doesn't + base`, `he/she + -s` donde se pueda detectar). Resultado: «Usaste bien *since*» o la regla incumplida. Con IA (opcional) se pide una corrección completa con el mismo `SCHEMA` y `errors`.
- **Honestidad:** sin IA la app no puede asegurar que la frase sea correcta; decirlo: «Revisé la estructura y los errores típicos. Para una corrección completa, usá la IA».
- **Aceptación:** pruebas de detección positiva y negativa por concepto.

#### F3-2 · Redacción corta B2 (correo, reseña, ensayo de 80-140 palabras)
- **Archivos:** `src/content/writing-tasks.ts`, `src/ui/Writing.tsx`, `services/ai.ts`.
- **Sin IA:** contador de palabras, chequeo de conectores (`v-*` temas), diagnóstico con F1-1 por oración, lista de verificación de la consigna (los tres puntos que pide).
- **Con IA:** rúbrica de cuatro criterios de Cambridge (contenido, logro comunicativo, organización, lenguaje), de 0 a 5 cada uno, con dos fortalezas, dos mejoras y la versión corregida. Esquema JSON estricto. Tope de largo de entrada.
- **Aceptación:** pruebas del modo local; IA NOT_RUN hasta que el usuario pruebe con su clave.

#### F3-3 · Responder hablando (opcional) — DECISIÓN del usuario
- **Archivos:** `src/services/speech-recognition.ts`, `src/ui/Conversation.tsx`, `src/ui/VoicePractice.tsx`.
- **Diseño:** usar `SpeechRecognition`/`webkitSpeechRecognition` con `lang: 'en-GB'` donde exista. La transcripción pasa por el mismo corrector (puntuación y mayúsculas no cuentan). «Palabras que no se entendieron» como aproximación de pronunciación, aclarando que es una aproximación.
- **Privacidad:** en Chrome el audio se procesa en servidores de Google; en Safari puede ser en el dispositivo o en servidores de Apple. Hay que avisar y pedir consentimiento explícito; desactivado por defecto. Sin soporte → no mostrar el botón.
- **Aceptación:** detección de soporte; flujo con una transcripción simulada en pruebas; NOT_RUN en teléfono real hasta que el usuario lo pruebe.

#### F3-4 · Conversaciones con ramas y modo libre con IA
- **Ramas (sin IA):** en `content/situations*.ts` permitir que una réplica tenga 2-3 intenciones (`accept`/`decline`/`ask`) con palabras clave; la respuesta del alumno elige la rama por la intención detectada (coincidencia con el corrector contra cada rama; gana la de menor costo si es `close` o mejor). Empezar por 6 diálogos.
- **Modo libre (con IA, opcional):** juego de roles en la situación, nivel A2-B1, la IA responde en inglés breve y al final devuelve las correcciones en el formato de F0-8. Tope de 12 turnos y aviso de costo.
- **Aceptación:** pruebas de elección de rama; el diálogo sin IA sigue funcionando igual que hoy.

#### F3-5 · Comprensión lectora y auditiva con preguntas
- Textos existentes (`TEXTS`, 124) con 3 preguntas cada uno (verdadero/falso, opción múltiple). Dictado: modo «escuchá y respondé» con una pregunta. Contenido nuevo escrito por Claude: marcar «sin revisión de hablante nativo» como ya se hizo con las conversaciones.

---

### Fase 4 — Algoritmos medidos

#### F4-1 · Medir antes de ajustar la dificultad
- Guardar `predicted` (ya existe en `Attempt`) también en frases: la probabilidad de `predictSuccess` al mostrar la consigna. Agregar en Progreso (modo desarrollador o en el informe) la **calibración**: puntaje de Brier y tabla por franjas (0-0,2 … 0,8-1) contra el resultado real. Sin esto, el objetivo de 80 % de acierto no se puede verificar.

#### F4-2 · Dificultad calibrada (después de F4-1 y con datos)
- Reemplazar el ajuste lineal de `predictSuccess` por un logístico `P = σ(θ_tema,sentido − b_ítem)`: `b_ítem` sale de rasgos (largo, cláusulas, tiempos compuestos, negación, nivel del tema, palabras fuera del vocabulario básico); `θ` se actualiza en línea con una regla tipo Elo, `K = 0,4/√(1+n)`. Los pesos de los rasgos empiezan fijos; ajustarlos por regresión logística sólo con más de 500 intentos guardados.
- **Validación:** comparar el Brier de la versión nueva contra la actual sobre el mismo historial (prueba con un historial sintético y, cuando exista, con el real exportado). Adoptar sólo si mejora.

#### F4-3 · FSRS al día — DECISIÓN del usuario
- La versión actual es FSRS-4.5 escrita a mano. Las versiones 5 y 6 modelan los repasos del mismo día (acá son frecuentes: fallo → vuelve a los 10 minutos). Opciones:
  - **A.** Usar la biblioteca `ts-fsrs` (MIT, mantenida por el proyecto open-spaced-repetition). Menos código propio, fórmulas al día. Dependencia nueva: pedir permiso.
  - **B.** Portar FSRS-6 a `domain/fsrs.ts` con los parámetros por defecto. Sin dependencia, pero hay que copiar fórmulas y **verificar contra los vectores de prueba oficiales**; no escribirlas de memoria.
  - Recomendación: A, si el usuario acepta la dependencia.
- **Registro de repasos:** guardar un log compacto `revlog: [cardId, at, grade, elapsedDays][]` (hasta 5000 entradas, unos 150 kB) para poder optimizar los parámetros personales más adelante (hace falta del orden de mil repasos). Mientras tanto se mantiene `recallPace`.

#### F4-4 · Rendimiento y almacenamiento (E14, E15)
- **Primero medir:** tiempo de `update` con un estado grande (banco de 1,5 MB, 600 dificultades, 250 intentos) en un perfil de CPU lento (Chrome DevTools ×4). Si supera 50 ms por respuesta:
  - En `store.tsx`, validar el estado al cargar y al importar, pero no en cada `commit`: mantener la copia en memoria y releer sólo si cambió en otra pestaña (evento `storage`).
  - Mover `attempts` largos y `revlog` a IndexedDB (sin librerías: API nativa) y dejar en `localStorage` lo pequeño.
- Bundle de 888 kB en un solo archivo: cargar con `import()` el contenido de Examen, Conversaciones y Mi banco. Medir antes y después.

#### F4-5 · Naturalidad del contenido generado (E13)
- Guion de desarrollo (no en la app) que enumera las frases generadas y marca combinaciones raras: bigramas de palabras de contenido que no aparecen en ningún texto curado, sujeto repetido, traducciones españolas con calcos. Sale una lista para revisión humana; las combinaciones malas se excluyen en `generator/*`.
- En la app: botón «Esta frase suena rara» en la corrección que guarda la consigna en `State.flagged` y la saca de la práctica de ese dispositivo; se exporta junto con el respaldo para corregir el contenido.

---

### Calidad transversal

| ID | Tarea | Nota |
|---|---|---|
| Q1 | Pruebas de interfaz con Playwright para práctica, palabras, atrás del teléfono y examen | DECISIÓN: dependencia de desarrollo nueva |
| Q2 | `vercel.json` con cabeceras: `Content-Security-Policy` (la de `vite.config.ts` más `frame-ancestors 'none'`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy: microphone=(self), camera=()` | Verificar en el dominio después de publicar |
| Q3 | Revisión de contenido por un hablante nativo (contrastes, conversaciones, reglas de F1-1) | Fuera del alcance del código; dejar la lista de archivos |

---

## 4. Ingeniería algorítmica: decisiones

| Necesidad | Hoy | Propuesta | Descartado y por qué |
|---|---|---|---|
| Juzgar sentido | Alineación por costo de edición + listas de negación, números, modales | + opuestos, pronombres, vocabulario del curso (F0-1), falsos amigos (F0-7) | Embeddings o modelo de similitud semántica: exige un modelo en el teléfono; viola «corrección local sin IA» |
| Diagnosticar | 15 trampas con regex | Motor de reglas con especificidad, verificación contra referencias y prueba de propiedad sobre todo el banco (F1-1) | Gramática formal completa (parser): enorme y frágil para frases cortas |
| Modelo del alumno | Beta con olvido por tema, estructura, contraste; FSRS en palabras; agenda fija en dificultades | Foto unificada de lectura + evidencia ponderada (F2-1) | BKT o Elo por ítem: un solo alumno no alcanza para ajustar parámetros por ítem |
| Planificar sesión | Ranking de un paso («Te conviene ahora») | Selección voraz con presupuesto de tiempo, cuotas y motivo por paso (F2-2) | Solver de restricciones o búsqueda: el problema es chico; voraz + pruebas de propiedad alcanza |
| Nivel | No hay | Rasch + EAP con dificultades por nivel (F2-4) | Calibración de ítems con datos: no hay población |
| Dificultad | Heurística lineal no calibrada | Medir calibración (F4-1) y, si conviene, logístico con θ tipo Elo por tema (F4-2) | Bandits: pocos datos, exploración costosa para el alumno |
| Memoria de palabras | FSRS-4.5 a mano | FSRS-6 (biblioteca o port verificado) + log de repasos (F4-3) | Optimizar parámetros ya: faltan repasos |
| Contenido | Generación por plantillas | Métrica de naturalidad para revisión humana (F4-5) | Generar con IA en tiempo real: costo y control de calidad |

**Invariantes que toda tarea debe conservar** (agregar pruebas si falta alguna):
1. Toda respuesta aceptada del banco recibe `perfect` contra sí misma (guion A2: hoy 0 fallas en 729).
2. Ninguna regla de diagnóstico dispara sobre una respuesta aceptada.
3. La corrección local funciona sin red ni clave.
4. Mismo estado, reloj y semilla → mismo plan (práctica, clase, prueba de nivel).
5. Un respaldo de cualquier versión anterior se importa.
6. La clave de la API nunca entra en el respaldo.

---

## 5. Orden sugerido y tamaño

| Paso | Tareas | Tamaño |
|---|---|---|
| 1 | F0-1, F0-2, F0-5 (juntas: tocan corrector y taxonomía) | Mediano |
| 2 | F0-3, F0-4, F0-6, F0-7 y E18 | Mediano |
| 3 | F0-8, F0-9 | Chico |
| 4 | F1-1 (60 reglas) y F1-2 | Grande |
| 5 | F1-3, F1-4, F1-5 | Mediano |
| 6 | F2-1, F2-2 (con rediseño de Inicio) | Grande |
| 7 | F2-3, F2-4, F2-5 | Mediano |
| 8 | F3-1, F3-2, F3-4 (ramas) | Grande |
| 9 | F4-1, F4-4 (medir) y después F4-2, F4-3 | Mediano |
| 10 | F3-3, F3-4 (IA libre), F3-5, F4-5, Q1-Q3 | Según decisiones |

**Primera tarea concreta para Sonnet:** F0-1 + F0-2 + F0-5. Empezar por convertir los casos del apéndice A1 en `tests/corrector-meaning.test.ts` (deben fallar), después implementar.

## 6. Decisiones que tiene que tomar el usuario

1. Modelo de IA por defecto y si mostrar el costo estimado (F0-8).
2. Si «Clase de hoy» pasa a ser el botón principal de Inicio (F2-2).
3. Reconocimiento de voz con audio procesado por Google o Apple (F3-3).
4. Dependencias nuevas: `ts-fsrs` (F4-3) y Playwright (Q1).
5. Revisar la asignación de niveles MCER a los temas (F2-4).

---

## Apéndice A — Evidencia reproducible

Guiones en la carpeta temporal de la sesión (no en el repo). Para repetirlos, copiar la tabla a una prueba de `tests/` y correr `npm test`.

### A1. Corrector real, 25 casos (`correct()` + `classify()`)

| Respuesta | Referencia | Hoy | Debería |
|---|---|---|---|
| My sister has a cat | My sister has a dog | close 0,80, vocabulary | wrong, meaning |
| I went to the cinema with my brother yesterday | …with my sister yesterday | close 0,89 | wrong, meaning |
| She bought a red car last week | …a blue car… | close 0,86 | wrong, meaning |
| I have lived here for ten years | …for five years | wrong 0,86, **other** | wrong, meaning |
| He gave her the book | He gave him the book | close 0,80 | wrong, pronoun |
| This is his house | This is her house | close 0,75 | wrong, pronoun |
| Actualmente trabajo en una librería | En realidad trabajo en una biblioteca | wrong, sin explicación | wrong + falso amigo ×2 |
| I am agree with you | I agree with you | close, «Sobra "am"» | + regla `am-agree` |
| I have 25 years | I am 25 years old | wrong, «"have" → "am"» | + regla `have-years` |
| She explained me the problem | She explained the problem to me | wrong, «Sobra me / Te faltó to / Te faltó me» | + regla `explain-to` |
| I want that you come | I want you to come | wrong, «"that" → "you" / "you" → "to"» | + regla `want-that` |
| He is more tall than me | He is taller than me | wrong | + regla `more-er` |
| I live in London since 2010 | I have lived in London since 2010 | close 0,71 | + regla `present-since` (concepto `since-for-ago`) |
| The people is nice | People are nice | wrong + consejo ✓ | ok (agregar `the-people` genérico) |
| I went yesterday to the cinema | I went to the cinema yesterday | close, orden genérico | + regla de posición del tiempo |
| Did you went to school? | Did you go to school? | close, explica forma base ✓ | ok |
| I will call you when I will arrive | …when I arrive | wrong, «Cambia un dato o el sentido» | tipo tense + regla `when-will` |
| She doesn't like apples | She does not like apples | perfect ✓ | ok |
| I am going to the doctor tomorrow | I'm going… | perfect ✓ | ok |
| I go to the gym three times per week | …three times a week | close 0,89 | perfect |
| We must not smoke here | We don't have to smoke here | wrong, sentido ✓ | ok (+ explicar must not / don't have to) |
| El hombre mordió al perro | El perro mordió al hombre | wrong, roles ✓ | ok |
| Ella no tiene ningún hermano | Ella no tiene hermanos | wrong, «La negación cambia el sentido» | **revisar**: es válida en español; aceptar «ningún + singular» como equivalente |
| Estoy embarazado de trabajo | Estoy agobiado de trabajo | close 0,75 | wrong + falso amigo |

Navegador (375 px, `npm run dev`): práctica mezclada, consigna «Take the first street on the right.», respuesta «Toma la primera calle a la izquierda» → primera pista «Las palabras están: revisá cómo se escriben»; corrección «Casi», «Tilde: "toma" se escribe "tomá"» y «"izquierda" → "derecha"».

### A2. Muestra del banco
- 729 consignas (3 por patrón de los 74 temas, semilla 12345): 0 fallas al corregir cada variante aceptada contra su propia lista, en inglés y en español. Este guion es el oráculo de las invariantes 1 y 2.
- Temas por grupo: Unidades 8, Grammar Bank 12, Conectores 8, Gramática básica 6, Vocabulario 22, Viaje a Londres 6, Situaciones 12.

### A3. Verificado / no verificado en esta auditoría
- PASS: 212/212 pruebas, `tsc`, recorrido de práctica en navegador a 375 px.
- NOT_RUN: teléfono físico, IA con clave real, lector de pantalla, rendimiento en teléfono modesto (E15), voz.
