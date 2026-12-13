# Producto

**Problema:** pulir errores propios de inglés (curso OTC3) con práctica activa de escritura, no de opciones.
**Usuario:** una persona, hispanohablante rioplatense, en el celular. **Modo de experiencia:** Product.

## Requisitos funcionales y aceptación

| ID | Requisito | Aceptación |
|---|---|---|
| RF1 | Traducir frases y textos en ambos sentidos | Los 74 temas (29 del temario, 8 de conectores, 19 básicos y 18 situaciones) tienen frases y al menos un texto; antes de practicar un tema se muestran explicación, consejos, error típico y ejemplos |
| RF2 | Escribir con teclado o a mano | El trazo sobrevive al cambio de modo. Se puede pasar a texto manualmente o confirmar la lectura de IA antes de corregir |
| RF3 | Recibir corrección y pistas | Señala cambios de negación, modalidad y cantidad. Da una pista antes de revelar el modelo. Las variantes personales se guardan sin nota |
| RF4 | Pronunciación "como suena" en español | Guía por palabra y de corrido, audio normal y lento y grabación para comparar |
| RF5 | Banco amplio y coherente | La práctica busca frases nuevas en el sentido elegido. Las repeticiones se identifican como repasos |
| RF6 | Palabras sueltas | Tarjetas independientes por sentido, variantes permitidas revisadas e intervalos que exigen aciertos |
| RF7 | Adaptarse a las debilidades | Repaso por patrón, tipo de error y dirección. Se vuelven a programar comprobaciones sin pistas |
| RF8 | Conservar el progreso | Intentos identificados, guardado local, exportación y restauración validada con confirmación |
| RF9 | Practicar escucha | El dictado oculta la frase, ofrece audio y lleva su propio registro de aciertos |
| RF10 | Entrenar con formato B2 (Use of English 1–4) | Las partes 1 a 3 tienen pasajes de ocho huecos y práctica suelta opcional. La parte 4 puntúa por mitades. El simulacro tiene reloj |
| RF11 | Guardar dificultades reales y consultadas | Se separa comprensión de producción. Las expresiones consultadas pueden abarcar varias palabras y rectifican el intento como asistido |
| RF12 | Repasarlas hasta usarlas sin ayuda | Agenda determinista (1, 3, 7, 16, 35, 90 días). Dominado: 3 días y 2 contextos distintos, separados al menos 7 días. Con ayuda o frase repetida no cuenta |
| RF13 | Importar traducciones anteriores | Word con negritas, texto o captura con IA. La vista previa pide los significados que falten. Las fichas admiten ejemplos bilingües adicionales |
| RF14 | Corregir al corrector | «No era un error», «Mi respuesta estaba bien» y «anular» recalculan la agenda con los eventos posteriores vigentes |

| RF15 | Dictar una clase diaria | Plan determinista con repaso, foco, práctica, producción y escucha dentro del tiempo disponible; se retoma el mismo día |
| RF16 | Explicar el error | El cambio de sentido se marca mal; los errores típicos citan la regla; ninguna regla dispara sobre una respuesta aceptada |
| RF17 | Medir el nivel | Prueba adaptativa de 10 a 20 ítems, presentada como estimación y no como certificación |
| RF18 | Hacer producir | Frase propia, redacción y conversación; sin IA se revisan estructura y errores típicos y se dice que no es una corrección completa |
| RF19 | Aprender falsos amigos | 196 fichas con buscador y tres situaciones cada una; reconocer, inglés → español, escuchar, completar, detectar el error, traducir y reescribir; se afianza escribiéndola en dos situaciones y fechas separadas; nunca se marca un uso válido |
| RF21 | Aprender verbos comunes | 116 verbos ordenados por uso; escribir pasado o infinitivo; regulares e irregulares; ejemplo y regla al corregir; los nuevos entran en orden |
| RF22 | Encontrar qué practicar en el celular | «Hoy» muestra lo de ahora y «Practicar» todo por habilidad; sin desborde a 320 y 375 px |
| RF20 | Pronunciación y oído | Catálogo del manual con pistas en-US y símbolos fonéticos en-US/en-GB, escucha, «¿suenan igual?», símbolos, escritura, terminaciones, sílaba fuerte, contexto y grabación comparativa; «Me cuesta» pasa a Mis dificultades; sin puntajes de pronunciación |
| RF23 | Guardar favoritos a mano | Estrella en frases, palabras y ejercicios, saliera bien o mal; «Mis favoritos» junta también las dificultades con estrella; buscar, filtrar, quitar y repasar escribiendo o con tarjetas, sin cambiar notas ni fechas; hasta 1000; viaja en el respaldo |

**No funcionales.** Práctica local sin IA ni servidor propio. La IA es opcional y envía el trazo o el texto al proveedor sólo al pedirla. El dictado y el audio dependen de las voces disponibles en el dispositivo. La grabación vive en la pantalla y requiere permiso de micrófono.

## Decisiones
- **PWA (React + TS + Vite)** frente a React Native o Flutter: una sola persona, sin tiendas ni backend, instalable y offline.
- **Corrector local + IA opcional:** gratis e inmediato por defecto; la IA cubre traducciones libres y manuscrito.
- **Pronunciación británica** (vocabulario del curso). Los laboratorios arrancan en en-US, el acento de las pistas del manual, y permiten elegir británico.
- **Laboratorios** (T-037): repaso FSRS en `labCards`, separado de las palabras para no alterar sus cifras; catálogos compilados en la app, el progreso se guarda por identificador estable.

## «Mis dificultades»: diseño
- `src/domain/lab/` (modelo y agenda, detección, consignas, importación, validación) es lógica pura; `src/services/docx.ts` lee Word sin librerías.
- Se guarda dentro del mismo estado local (`State.lab`), así entra en el respaldo y los respaldos viejos siguen sirviendo. Tope: 600 dificultades.
- Es una app de una sola persona sin servidor: no hay cuentas ni separación entre usuarios.
- El banco inicial («La mudanza de mi abuelo», partes 1–3) sale de la lista del usuario y de las frases en español del documento; su traducción con las negritas no estaba en los archivos.

## Límites conocidos
- La detección de errores usa reglas y la comparación con una corrección. No entiende cualquier paráfrasis: puede no ver un error o proponer una diferencia válida (queda «por confirmar»).
- En textos largos importados las propuestas dudosas pueden ser muchas; vienen sin marcar.
- El repaso espaciado no es FSRS: no hay historial suficiente para ajustar un modelo de olvido.
- Dictado y Examen B2 todavía no alimentan «Mis dificultades».
- El corrector local compara contra traducciones previstas. Una paráfrasis válida puede quedar para revisión y se puede guardar como variante personal.
- La enumeración del banco produjo 141.711 consignas cortas distintas en inglés y 124 textos repartidos en los 74 temas. Se agregaron 132 modelos y 11 textos a los temas con menos variedad. El [informe de auditoría](AUDITORIA_APRENDIZAJE.md) documenta una versión anterior.
- Las oraciones generadas combinan piezas curadas; alguna puede sonar poco habitual.
- La grafía de pronunciación es una aproximación. Se probaron casos contextuales y la captura de voz, y falta validación audible con usuarios en dispositivos físicos.

- Falsos amigos: tres situaciones y una frase trampa por ficha (doce no tienen trampa porque no hay un calco directo). Las traducciones se eligen entre dos opciones, no se escriben. Ni el banco ni las frases propias tienen revisión lexicográfica o de un hablante nativo.
- Pronunciación: las pistas en letras siguen en-US también con acento británico; los símbolos fonéticos no se cotejaron con un diccionario; la voz británica depende del dispositivo; audio y micrófono sin probar en un teléfono.

## Siguiente
Validar el temario original y la práctica con usuarios en Android e iPhone. Si se publica para varios alumnos, intermediar el proveedor de IA con un servicio que controle el acceso y el consumo.
