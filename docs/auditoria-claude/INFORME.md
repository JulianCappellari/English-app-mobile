# Auditoría de "Mi cuaderno de inglés" (Claude)

6 de diciembre de 2026. No se modificó código. Las pruebas corrieron sobre una copia aparte, porque Codex auditaba la misma carpeta. Su informe está en [AUDITORIA_APRENDIZAJE.md](../AUDITORIA_APRENDIZAJE.md); lo leí recién al final, para cruzarlo. La app la construí yo, así que estas fallas son mías.

**Corrección:** una versión anterior afirmaba que el modelo español de las comparaciones salía sin artículo. Era un ejemplo mío de prueba, no una frase de la app.

**Estado posterior:** Codex implementó mejoras (T-003) y después Claude aplicó lo pendiente (T-004: corrector, huecos del temario, contracciones, modo B2). El detalle de abajo describe la versión original.

**Importante:** al cerrar este informe, Codex ya había anotado una tarea nueva (T-003) para **implementar** mejoras. Todo lo de abajo describe la versión anterior a esos cambios; antes de arreglar algo, comprobar si ya quedó resuelto.

El plan para arreglar y ampliar está en [PLAN.md](PLAN.md).

## Veredicto

Sirve para practicar, pero **todavía no se puede confiar en la nota que pone**. Aprueba errores reales, rechaza respuestas correctas y puede perder progreso. Además es de nivel A2-B1: no exige como un B2.

| Lo que pediste | Estado | Por qué |
|---|---|---|
| Traducir y que te corrija | Parcial | El corrector compara palabras, no significado |
| Escribir a mano | Parcial | Sin clave de IA (paga) solo mostrás el modelo y te calificás |
| Banco muy amplio y coherente | Parcial | Muchas frases, pocas estructuras; huecos del temario |
| Cómo suena para un hispanohablante | Parcial | Buena cobertura de palabras; falla en contexto y acento |
| Palabras sueltas | Parcial | Rechaza sinónimos de tu temario |
| "Lo más inteligente posible" | Parcial | Adapta por tema, no por tu error concreto |

## P0: arreglar antes de seguir usándola en serio

**1. El corrector aprueba errores (cuenta como acierto).**

| Escribís | Esperado | Resultado |
|---|---|---|
| I like in London | I live in London | Muy bien |
| She is older then me | …than me | Muy bien |
| I want to the beach | I went to the beach | Muy bien |
| Él mira televisión | Él miró televisión | Muy bien (presente por pasado) |
| Ella practica ayer | Ella practicó ayer | Muy bien |
| Tengo una casa | Tengo una cama | Muy bien |
| Mi hermano come pescado | Mi hermana… | Muy bien |
| Ella lo vi | Lo vi | Perfecto (hallazgo de Codex, confirmado) |
| to receipt / a make the bed | receipt / make the bed | Perfecto (de Codex, confirmado) |

Causa: cualquier palabra de 4 letras o más con una letra distinta se toma como error de tipeo, y una tilde de menos es falta leve aunque cambie el tiempo verbal. Esto último pesa en inglés → español, que es el sentido por defecto.

**2. El corrector rechaza respuestas correctas.**

- "My brother's tired" y "Tom's playing tennis now": **A revisar**.
- "Me voy a levantar temprano": A revisar.
- "Yesterday I watched TV", "If the weather were nice…", "I woke up at 6", "We may visit grandma": Casi.
- Español → inglés: 2.505 de 84.147 consignas (3 %) tienen más de una traducción según qué patrón las generó. "Ella va a jugar al tenis la semana que viene" puede pedir *going to* o *playing*, y no lo avisa.

**3. Una corrección de IA demorada borra progreso.** Reproducido en el navegador con IA simulada: respondés, pedís "Revisar con IA", salís, contestás 3 más. Al llegar la respuesta, el total pasa de 4 a 1 y los errores anotados de 4 a 1. Codex halló la misma falla; en mi prueba además se pierden todos los intentos intermedios.

**4. La app puede quedar en blanco para siempre.** Reproducido: un respaldo (o dato guardado) con un tema que ya no existe rompe la pantalla de inicio (`Cannot read properties of undefined (reading 'title')`). No hay pantalla de recuperación. También se aceptan `goal: -5` y errores `null`.

## P1: lo que limita el aprendizaje

### Contenido frente a tu temario

Hay 45 plantillas, 178 frases escritas a mano y 12 textos; la frase media tiene 8 palabras. En una simulación de 3.000 respuestas hubo 92 repetidas, la primera recién en la 1.518; practicando un solo tema chico repite mucho antes (Codex: 10B).

Puntos de tu temario casi sin práctica (frases distintas encontradas en una muestra grande del banco, contadas por patrón de texto, así que son aproximadas):

| Punto | Frases |
|---|---:|
| *which* visible en una frase | 0 (solo se acepta como variante) |
| while, although, however | 1 cada uno |
| been / gone | 1 |
| If I were you | 1 |
| How many como sujeto | 1 |
| married to | 1 |
| because, so, some, no/nobody/nothing | 2 a 3 |
| by + agente, 'd = had, decisión en el momento | 2 |
| bite / sting | 3 |
| irregulares (better, worse, further) | 4 |

Otros problemas:
- Ninguna frase generada usa contracciones (0 de 86.508) y 13 % usa "do not", "is not", "Let us". Así no habla nadie, y vos aprendés a leer un inglés que no vas a oír.
- Combinaciones raras: "Lucy learns to go to bed late", "My brother hopes to take out the rubbish".
- "Misma estructura, palabras nuevas" es más amplio de lo prometido: una plantilla junta varios casos (ever/never/already/yet/just son una sola).

### Pronunciación

A favor: 804 palabras y casi todo el contenido cubierto (solo "Córdoba" queda fuera).

- "I **read** the newspaper last week" → "riid" (debe ser "red").
- "**four**" → "faur"; está en tu temario como sonido largo "foo".
- "the hour" → "de áua"; "the university" → "di iuni…". Decide por la letra, no por el sonido.
- Tu temario pide acento en la partícula (give **UP**), pero sale "guiv‿ap" sin marca. 296 entradas no tienen acento y la leyenda dice que la tilde marca la fuerza.
- No hay forma de practicar tu pronunciación (micrófono).

### Repaso y progreso

- El dominio no baja con el tiempo: 55 aciertos dan 93 % y a los 6 meses sigue en 93 %.
- En palabras, reconocer y producir comparten la misma tarjeta.
- Practicar palabras no suma al objetivo ni a la racha.
- "hoover", "checkout" (por *till*), "cart" y "line" se rechazan; tu temario lista *vacuum / hoover* y *checkout / till*.
- "No la sé" corrige igual lo que ya habías escrito.
- No se guarda **qué** error cometiste (tiempo verbal, preposición, orden), así que no puede entrenarlo.
- El sentido por defecto (inglés → español) entrena sobre todo comprensión.

### Escritura a mano

- Cada vez que entrás a practicar vuelve a "Teclado", aunque la mano es tu forma principal.
- La hoja mide 342×238 px también para un texto largo.
- Cambiar de modo borra el dibujo (Codex); sin deshacer.
- La hoja se dimensiona una sola vez (rotar el teléfono puede desalinear el trazo; sin probar en equipo real).
- En el historial queda "Escrita a mano", sin lo que escribiste.

## Interfaz y accesibilidad

Medido a 375 px y 320 px.

Bien: botones de al menos 44 px, sin desborde horizontal, contraste de texto en modo oscuro entre 7,4 y 13,5.

A mejorar:
- Una respuesta mala genera una lista de "Te faltó…" palabra por palabra (11 renglones en la prueba). Tapa el consejo útil.
- Después de corregir, "Siguiente" queda a casi dos pantallas (1.574 px en un alto de 812).
- En textos largos, Enter envía la respuesta en vez de bajar de línea.
- Mientras espera a la IA no se puede cancelar; por código, entre tiempos de espera y reintentos puede tardar minutos (sin medir).
- La letra "de profesor" usa fuentes de Windows y Apple: en Android cae en una genérica.
- Íconos hechos con caracteres y emojis, que cambian según el teléfono.
- No hay sensación de avance: sin sesiones con principio y fin, resumen ni historial por día.
- El borde de las tarjetas tiene poco contraste (1,64) en modo oscuro.

## Seguridad y técnica

- `npm audit`: 0 vulnerabilidades. JS inicial 118 kB comprimido; el SDK de IA (89 kB) se carga aparte.
- La clave de la API vive en el almacenamiento del navegador. Aceptable para uso personal con límite de gasto; **no** publiques la app para otras personas así, y usá un dominio propio antes que uno compartido.
- La respuesta de la IA se valida a medias y la IA real nunca se probó.
- El nombre de la caché sin conexión no cambia entre versiones: los archivos viejos se acumulan.
- La carpeta no es un repositorio Git y está en OneDrive, con dos agentes trabajando: no hay forma de volver atrás ni de ver quién cambió qué.

## Cruce con la auditoría de Codex

- **Coinciden:** corrector, carrera de la IA, manuscrito parcial, "read", banco desparejo, respaldo sin validar, palabras y repaso.
- **Solo en Codex:** negación contada como "Casi", pronombres de más aceptados, "to receipt", repetición en 10B, varias pestañas, foco al entrar.
- **Solo en esta:** falsos aciertos por tipeo y tilde, pantalla en blanco reproducida, cotejo con tu `Temario.docx` (Codex no lo tenía), sinónimos del temario rechazados, contracciones, fuentes en Android, modo mano que no se recuerda.
- **No verificado por mí:** el funcionamiento sin conexión. En el navegador de esta sesión el *service worker* no llegó a registrarse; Codex sí lo comprobó en Edge.

## Sin verificar (ninguna de las dos)

Teléfono real, audio audible, lector de pantalla, IA real y lectura de tu letra, y si mejorás con semanas de uso.

## Cómo reproducir

Los guiones usados están en [pruebas](pruebas/), guardados como `.txt` para que `npm test` no los ejecute.
