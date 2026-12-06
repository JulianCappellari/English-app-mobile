# Auditoría de aprendizaje de Mi cuaderno de inglés

**6 de diciembre de 2026.** Auditoría del código, el contenido y la experiencia móvil de la PWA de traducción. El mensaje no incluía el archivo del temario. Usé los 29 temas OTC3 de [PRODUCT.md](PRODUCT.md) y [topics.ts](../src/content/topics.ts) como referencia para la cobertura. Cotejar esos temas con el material original del curso queda pendiente.

## Veredicto

La app permite practicar traducción escrita, recibir marcas locales, consultar cómo suena una frase, estudiar vocabulario y retomar temas débiles. Está en condiciones de usarse como cuaderno de práctica con respuestas modelo. Para confiar en ella como profesor personalizado hay que corregir cuatro cosas primero: la evaluación del significado, el flujo manuscrito, la pronunciación contextual y el guardado de intentos. Dos respuestas equivalentes pueden recibir notas distintas, y una corrección demorada puede reemplazar un intento posterior.

| Objetivo | Evaluación | Evidencia y alcance |
|---|---|---|
| Traducir inglés → español en el celular | Cumple el recorrido base | Consigna en inglés, texto libre y corrección. También hay español → inglés y modo mixto. Teclado y dos sentidos comprobados en Edge emulado. |
| Escribir a mano y recibir corrección | Parcial | El lienzo recibe trazos. Con IA prepara un PNG y manda la imagen para transcribirla y corregirla. Sin IA revela el modelo y pide autoevaluación. IA real y exactitud de lectura pendientes. |
| Corrección y consejos | Parcial, con errores críticos | Hay variantes, contracciones, marcas de tilde, análisis morfológico limitado y consejos para ciertos errores. Un puntaje por palabras puede tomar una inversión de significado como un error menor. |
| Banco amplio, coherente y con poca repetición | Parcial | 116.573 frases inglesas distintas observadas, concentradas en algunos temas. Sólo 12 textos y repetición temprana comprobada. Hay modelos poco naturales. |
| Pronunciación como guía para rioplatenses | Parcial | Hay guía escrita rápida y por palabra, y controles de audio. La guía puede enseñar el sonido equivocado en palabras que cambian con el contexto. |
| Palabras sueltas | Parcial | 156 entradas y estudio en dos sentidos. Algunas variantes inválidas se aceptan y dos intentos «casi» pueden contar como palabra afianzada. |
| Ajustarse a tus problemas | Parcial | Pondera temas con resultados bajos y vuelve sobre algunos patrones. Mezcla comprensión, producción, canal de entrada y tipo de error en la misma nota. |
| Conservar el progreso y practicar offline | Parcial | Recarga offline y persistencia verificadas en producción local. Hay una carrera entre sesiones y el respaldo importa valores internos sin validar. |

## P0 · Corregir antes de confiar en el cuaderno

### 1. El puntaje de similitud enseña y registra cosas equivocadas

| Caso ejecutado | Veredicto local | Qué debería pasar |
|---|---|---|
| Modelo «Lo vi.» · respuesta «Ella lo vi.» | Perfecto, sin errores | Marcar la incompatibilidad de sujeto y verbo. |
| Modelo «Él la vio.» · respuesta «Él ella la vio.» | Perfecto, sin errores | Marcar el pronombre adicional. |
| Modelo «No fui al cine ayer.» · respuesta «Fui al cine ayer.» | Casi, 0,80 | Marcar una inversión de significado y explicar la negación. |
| Modelo «I can hear you very clearly.» · respuesta «I cannot hear you very clearly.» | Casi, 0,83 | Marcar que cambió la capacidad afirmada. |
| Modelo «Llegué tarde porque perdí el colectivo.» · respuesta «Llegué tarde porque no alcancé el colectivo.» | A revisar, 0,67 | Aceptar la paráfrasis si conserva el sentido en el contexto. |
| Modelo aislado «Ya he leído el diario.» · respuesta «Ya leí el diario.» | A revisar, 0,60 | Aceptar el uso rioplatense. El generador ya admite ambas formas en varios ejercicios, pero el corrector depende de las variantes de cada consigna. |

El corrector aplica sinónimos por token, elimina diferencias de puntuación y alinea con costos. La omisión de pronombres en español está modelada de forma global. El puntaje alto de una frase larga puede ocultar un cambio decisivo. El caso de negación ya produce una marca, pero «Casi» recibe medio acierto en el dominio. En el otro extremo, falta una categoría de respuesta incierta para paráfrasis. El botón «Mi respuesta también vale» guarda la variante para esa consigna y convierte el intento en acierto sin revisión independiente. Probé que actualizar una respuesta de esta forma conserva un solo intento. [Corrector](../src/domain/correct.ts#L137) · [Registro de práctica](../src/ui/Practice.tsx#L67)

**Mejora.** Calificar por separado sentido, estructura del tema y escritura. Validar primero significado decisivo como negación, sujeto, cantidad y modalidad. Aceptar equivalencias revisadas. Si hay ambigüedad, pedir revisión o mostrar «posible variante» y excluir el caso del cálculo de dominio hasta resolverlo. En inglés producido, ofrecer una pista específica y una segunda oportunidad antes de revelar el modelo. En traducción al español, explicar la construcción inglesa aunque el español use otra forma perfectamente natural.

**Criterio de salida.** Usar un corpus revisado con traducciones equivalentes, errores críticos, faltas menores y casos ambiguos en los dos sentidos. Exigir que pasen todos los casos críticos del corpus. Medir falsos rechazos y falsos aciertos por separado. Los tests actuales de identidad sólo prueban que la app acepta sus propias referencias.

### 2. Una corrección demorada puede pisar el progreso nuevo

**Reproducido en Edge con IA simulada.** Se envió un manuscrito y se salió mientras esperaba. Se inició una práctica nueva y se corrigió con el motor local. El intento nuevo apareció primero en el historial. Al llegar la respuesta anterior, el total se mantuvo en 4 y la respuesta del último intento fue sustituida por la del servicio simulado. En otra corrida, salir sin contestar de nuevo hizo que el contador aumentara desde la pantalla de inicio. El identificador de turno cambia con «Siguiente», mientras que salir desmonta la pantalla sin cancelar la solicitud. El registro asíncrono calcula varios campos sobre una copia vieja del estado. [Práctica](../src/ui/Practice.tsx#L67) · [Almacenamiento en React](../src/ui/store.tsx)

**Mejora.** Dar un ID único a cada intento y aplicar las actualizaciones sobre el estado vigente. Al salir, cancelar o invalidar la operación según la decisión de producto. Si se permite completar en segundo plano, anexar el resultado a su intento original por ID. Una relectura, un reintento o una segunda opinión sólo pueden actualizar ese intento. Probar salida, doble envío, reconsulta y respuesta fuera de orden.

## P1 · Resolver las promesas principales de la app

### 3. Manuscrito utilizable en el celular

En Edge a 375 px pude escribir con tacto emulado, revelar la respuesta sin IA y grabar una autoevaluación. El historial queda con «(a mano)», por lo que después no podés ver en qué palabra te equivocaste. El lienzo mide 240 px de alto tanto para una oración como para un párrafo. Pasar a teclado y volver borra el trazo, comprobado en navegador. El lienzo se dimensiona al montar. La rotación y el teclado virtual del teléfono requieren prueba en equipos reales. La transcripción de IA se califica de inmediato y no hay paso de confirmación o edición. Cuando la IA falla, la salida existente consiste en mirar el modelo. [Lienzo](../src/ui/parts.tsx#L62) · [Flujo de corrección](../src/ui/Practice.tsx#L87)

**Mejora.** Mantener el borrador al cambiar de modo, agregar deshacer por trazo y permitir una hoja ampliable o escritura por bloques. Habilitar «Esto leyó la app» con edición antes de evaluar y una salida «Pasar mi respuesta a texto» sin descartar la práctica. Separar letra mal reconocida de error de inglés. Probar con dedo, lápiz, texto largo, rotación, aumento del tamaño del texto y mala conexión. Dejar teclado siempre disponible como modo equivalente de práctica.

### 4. Volumen del banco, calidad y repetición

- **Cobertura nominal.** 29 temas con frases. Hay 178 líneas de consignas curadas, 45 plantillas de generación y 12 textos. Hay 17 temas sin texto propio. La sesión de textos se abre aparte y recicla los 12 cuando termina la primera vuelta.
- **Variedad real.** El muestreo de 20.000 generaciones por patrón, 900.000 en total, más las frases curadas produjo 116.573 enunciados ingleses distintos por comparación exacta. Es un límite inferior observado. Las variantes de traducción y los textos de lectura se cuentan aparte. Cambiar un nombre o un día suma una frase al total aunque la tarea mental sea idéntica.
- **Compromiso de novedad incumplido.** En 10B, con 51 IDs marcados como vistos y «Put it on, please.» disponible en la muestra, la semilla 1 devuelve «Turn on the lights, please.», ya vista. Tras 60 intentos, el banco puede devolver un ejercicio visto. En disco se retienen 6.000 IDs y el ID se basa únicamente en el enunciado inglés. En modo inverso, dos consignas inglesas distintas pueden mostrar el mismo español y el historial no distingue ambos sentidos.
- **Cobertura de subtemas desigual.** La única plantilla de Unidad 4 practica *Present Perfect* con *ever, never, already, yet, just*. *Some/any/no* y *been/gone* aparecen en contenido curado. Por eso un gran número de frases en la unidad no implica práctica variada en todos sus objetivos.
- **Coherencia.** El generador produjo «The town hall is more crowded than the library.» → «La municipalidad es más llena que la biblioteca». El modelo natural usa «está más llena». También apareció «My parents want to get married in two years.» El contexto podría ser válido, pero la combinación sale de una selección independiente de persona, evento y fecha. Conviene curar especialmente los modelos que el alumno copiará. [Banco](../src/domain/bank.ts#L39) · [Textos](../src/content/curated.ts#L214) · [Unidad 4](../src/domain/generator/units.ts#L120) · [Comparativos](../src/domain/generator/special.ts#L64) · [Life events](../src/domain/generator/vocab.ts#L211)

**Mejora.** Etiquetar objetivos granulares, nivel, tipo de ejercicio, situación y variantes aceptables. Para cada patrón finito, recorrer combinaciones disponibles en un orden reproducible y comprobar novedad antes de agotar el tema. Diferenciar tres motivos en la interfaz: material nuevo, repaso programado y material nuevo de la misma estructura. Diversificar situaciones y estructuras, revisar editorialmente muestras de cada plantilla y agregar textos conectados con diálogos, mensajes, instrucciones y relatos. Priorizar los temas de bajo volumen y los objetivos sin texto. Si se usa IA para ampliar el banco, preparar lotes antes de la práctica, validarlos, deduplicarlos y mantener una versión aprobada para uso offline.

### 5. Pronunciación fácil de leer y sensible al significado

La app genera grafía aproximada, enlaces, reducciones y audio con síntesis del dispositivo. En una frase real de Unidad 2, «I read the newspaper last week.», la app dice por escrito «ái riid de niúuspeipa laast‿uík». En pasado corresponde «red», mientras «riid» sirve para el presente. También produce «di iunivéesiti» y «de áua», porque decide la variante de «the» por la letra inicial de *university* y *hour*, en vez de por el sonido. En algunos casos el audio podría resolver el contexto mejor que la guía. La voz preferida es británica y se admite otra voz inglesa según el sistema. La escucha audible y su disponibilidad offline dependen del dispositivo y quedan pendientes. [Pronunciación](../src/domain/pronounce.ts) · [Diccionario local](../src/content/pronunciation.ts#L67) · [Servicio de voz](../src/services/speech.ts) · [Cambridge Dictionary, read](https://dictionary.cambridge.org/pronunciation/english/read)

**Mejora.** Usar información del patrón para palabras ambiguas generadas y anotaciones por contexto para textos curados. Usar la primera realización fonética para elegir artículos y enlaces. Mostrar grupos de ritmo y una variante natural revisada junto con audio normal y lento del mismo acento. Para sonidos sin equivalente en español, agregar una indicación breve de boca o lengua y una comparación audible. Usar el dato técnico internamente. Revisar con muestras británicas reales y con hispanohablantes cómo interpretan la grafía.

### 6. Palabras y repaso sin falsas señales de dominio

- La práctica cubre 156 palabras o expresiones de nueve grupos. En inglés añade «to», «a» y «the» indiscriminadamente salvo para entradas que empiezan con «be». Comprobé que «to receipt», «a changing rooms» y «a make the bed» se corrigen como perfectas. El uso de «No la sé» tampoco descarta lo que ya escribiste. Su botón llama al mismo evaluador que «Corregir». [Palabras](../src/ui/Words.tsx#L22) · [Contenido](../src/content/words.ts)
- La tarjeta guarda una sola memoria para los dos sentidos. Dos «casi» elevan las repeticiones a 2 y el intervalo a tres días, así que la UI puede contarla como afianzada sin dos aciertos plenos. Cuando se acaban las nuevas y vencidas, la app toma una tarjeta todavía no vencida. Completar vocabulario modifica tarjetas pero no el objetivo diario ni el historial general, verificado en navegador. [Repetición](../src/domain/scheduler.ts#L41) · [Palabras](../src/ui/Words.tsx#L22)
- La adaptación estima dominio por tema. El olvido se aplica cada vez que registrás un resultado y la antigüedad aporta a la selección. La cola se activa después de cuatro respuestas, comparte sentido de traducción y excluye errores en consignas curadas y textos. El último error guarda consigna, tu respuesta y modelo. No guarda la causa como dato que pueda buscarse o practicarse. «Practicar este tema» elige otra consigna del tema. [Planificador](../src/domain/scheduler.ts) · [Historial](../src/ui/Screens.tsx#L69)

**Mejora.** Añadir categoría gramatical, sentidos por contexto, plurales y variantes explícitas al vocabulario. Programar comprensión y producción de forma independiente. Dejar «casi» en intervalos cortos, contar aciertos demorados y promover palabras difíciles a frases. Guardar por intento el objetivo, el error concreto, la dirección, las pistas usadas y si fue autocorrección, motor local o IA. Elegir repasos por retención, evidencia y prioridad del curso. Incorporar sesiones de «lo que vence hoy» y «solo mis errores». La recuperación activa demorada tiene sustento experimental. Los intervalos concretos y los resultados de esta app se deben medir en el uso real. [Karpicke y Roediger, recuperación y retención](https://learninglab.psych.purdue.edu/downloads/2007/2007_Karpicke_Roediger_JML.pdf)

### 7. Respaldo, privacidad de la IA y operación móvil

| Hallazgo | Impacto y cambio propuesto |
|---|---|
| Validación de respaldo superficial | La función acepta una meta igual a cero y colecciones internas con elementos inválidos. Un archivo dañado o de otra versión puede llevar a una interfaz inválida o interrumpir práctica. Validar el esquema completo, migrar versiones, previsualizar los cambios y confirmar tras persistencia exitosa. [Almacenamiento](../src/services/storage.ts#L33) · [Restauración](../src/ui/Screens.tsx#L130) |
| Múltiples pestañas y borradores | Cada pestaña carga su estado y lo vuelve a escribir. Por código, no hay reconciliación entre pestañas. Conviene guardar intentos individuales en IndexedDB con escrituras incrementales si se mantiene el enfoque local, y migrar el progreso de la versión actual validando el recuento. [Store](../src/ui/store.tsx) |
| Clave de IA en cliente | La app almacena la clave fuera del respaldo, pero el cliente la guarda en almacenamiento web y la usa desde el navegador. La imagen o respuesta se envía al proveedor cuando se pide corrección. Aclararlo en el punto de envío. Para publicar a otros usuarios, usar un backend pequeño con clave del proveedor en servidor, control de usuario, cuotas y validación. Mantener el ejercicio local utilizable durante una falla. [Configuración](../src/services/storage.ts#L83) · [Cliente IA](../src/services/ai.ts#L41) · [SDK de Anthropic](https://github.com/anthropics/anthropic-sdk-typescript/blob/main/README.md) |
| Integridad del resultado de IA | El esquema remoto exige cinco campos. El cliente comprueba sólo el veredicto y que explicaciones sea un array. Separar transcripción y corrección, validar todas las propiedades y distinguir espera, respuesta parcial y baja confianza. El presupuesto de salida y los reintentos merecen pruebas de latencia y coste con las necesidades reales. [IA](../src/services/ai.ts#L19) |
| PWA y actualizaciones | Verifiqué recargar y corregir sin red después de que el *service worker* tomó control. Su caché usa una versión fija y agrega archivos nuevos a demanda. Validar la transición entre dos despliegues y dar estado «lista para usar sin conexión» tras precarga. Probar instalación HTTPS y suspensión de app en dispositivos. [Service worker](../public/sw.js) · [Uso móvil](../README.md) |
| Accesibilidad y foco | La corrección con teclado desplaza el foco al feedback. Entrar a la práctica deja el foco en el cuerpo de la página. Añadir foco al encabezado o campo según el flujo y restaurarlo al salir. Verificar con lector de pantalla el orden de las marcas y el aviso de error. Hay estilos de foco visible y movimiento reducido en el código. [Práctica](../src/ui/Practice.tsx#L62) · [Estilos](../src/styles.css) |

## Hoja de ruta de aprendizaje

| Orden | Entrega | Verificación antes de avanzar |
|---|---|---|
| 1 | **Corrección fiable.** Métodos de guardado por intento. Rúbrica de significado, gramática y escritura. Corpus de regresión bilingüe. | Sin pérdida de intentos en salidas y reintentos. Los cambios críticos de sentido reciben la calificación prevista. Se aceptan las variantes revisadas. |
| 2 | **Manuscrito y sonido móvil.** Transcripción editable, hoja expandible, borrador estable y pronunciación contextual. | Confirmar reconocimiento con muestras consentidas, repetir el estudio en Android y iPhone y probar guía escrita contra audio. Medir errores del reconocimiento aparte de la gramática. |
| 3 | **Tutor adaptativo y banco equilibrado.** Diagnóstico inicial breve, sesiones por errores y objetivos, pistas, segundo intento y repaso posterior con otras frases. | Registrar por objetivo qué recordás sin ayuda después de varios días. El recorrido de material nuevo no debe repetir antes de agotar sus candidatos, y los repasos se deben indicar. |
| 4 | **Ampliar la práctica.** Dictado breve, comprensión de diálogos, recuperación de frases, reformulación, grabación y comparación de voz. | Medir comprensión y producción por separado. Para pronunciación, priorizar inteligibilidad y entonación. Tomar el MCER como referencia si más adelante querés cubrir interacción y producción oral. [Volumen complementario del MCER](https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-companion-volume-and-its-language-versions) |

Un recorrido concreto para este producto empieza con una frase nueva, pide una traducción manuscrita y deja corregir la lectura automática. Si el original dice «I didn’t take the bus this morning» y escribís «Tomé el colectivo esta mañana», el tutor muestra que *didn’t* cambia el significado y ofrece una pista para volver a escribir. Después muestra el modelo «No tomé el colectivo esta mañana», reproduce el inglés y presenta la guía de sonido. Más adelante pregunta por otra situación con la misma negación y comprueba si la resolvés sin ayuda. Una sesión breve puede combinar errores pendientes, frases nuevas y palabras vencidas.

**Indicadores propuestos.** Exactitud de corrección con ejemplos revisados, tasa de ediciones a la transcripción, frecuencia de repetición no programada por tema, acierto en oraciones inéditas, retención a 7 y 21 días, reaparición del mismo error, progreso de comprensión y producción por separado. Mantener la racha como hábito. Basar el dominio en evidencia de desempeño.

## Evidencia técnica y límites

| Verificación | Resultado |
|---|---|
| Estado del repositorio | Git no reconoce la carpeta como repositorio. Evalué la copia disponible. |
| `npm.cmd test`, `npm.cmd run typecheck`, `npm.cmd run build` | PASS. 27 pruebas, tipos y compilación. |
| `npm.cmd audit --json --fetch-retries=0` | PASS en consulta al registro oficial. Cero avisos reportados para el árbol en ese momento. Los problemas de diseño se evaluaron aparte. |
| Edge sobre el build de producción | PASS para apertura y trazado táctil emulado, envío de traducción con teclado, autoevaluación, palabras, progreso, ajustes, apertura de un texto en español → inglés y recarga y corrección offline. Inicio y práctica sin desbordamiento horizontal medido a 320, 375, 390, 768, 1024 y 1440 px. Sin errores de consola durante los dos recorridos. |
| Carreras y borradores en navegador | FAIL. Respuesta demorada simulada reemplazó un intento posterior. Cambiar de modo perdió el dibujo. |
| Corrector, banco, vocabulario y respaldo | FAIL en casos concretos descritos. Se ejecutaron diagnósticos sobre módulos reales con Vite SSR y datos de prueba. Las pruebas de unidad actuales pasan. |
| Rendimiento | El build produjo 117,72 kB gzip de JS inicial y 2,51 kB de CSS. El bloque del SDK de IA salió separado con 88,96 kB gzip. En Windows y Node local, 80 evaluaciones por caso dieron un percentil 95 de aproximadamente 0,56 ms en los dos textos modelo medidos, con la ruta ya caliente. Son medidas parciales. Web Vitals, consumo de batería y latencia de IA real quedan NOT_RUN. |
| Dispositivo, audio y proveedor | NOT_RUN. Teléfonos físicos, instalación real, teclado virtual, lector de pantalla, audio audible y exactitud de transcripción con el proveedor. La IA de navegador se simuló localmente sin credenciales reales. |
| Temario y eficacia | NOT_RUN. Correspondencia con el temario original y mejora individual a lo largo de varias semanas requieren el material del curso y datos de uso. |

## Anexo · Tamaño observado por tema

Frases inglesas únicas en la muestra por tema. Las tarjetas de palabras son entradas y pueden incluir expresiones de varias palabras.

| Tema | Frases | Curadas | Patrones | Textos | Palabras |
|---|---:|---:|---:|---:|---:|
| U1 Preguntas, Present Simple y Continuous | 18.012 | 9 | 5 | 1 | 0 |
| U2 Past Simple, Past Continuous y conectores | 13.762 | 7 | 2 | 1 | 0 |
| U3 Futuro y relativas | 13.280 | 6 | 3 | 1 | 0 |
| U4 Present Perfect y cuantificadores | 3.475 | 8 | 1 | 1 | 0 |
| U5 Comparativos, superlativos, too/enough | 3.782 | 6 | 3 | 0 | 0 |
| U6 Will y shall | 4.556 | 6 | 1 | 0 | 0 |
| U7 Infinitivo, gerundio y obligación | 9.329 | 7 | 2 | 1 | 0 |
| U8 Should, First Conditional y posesivos | 7.403 | 6 | 3 | 0 | 0 |
| 9A Second conditional | 7.123 | 4 | 1 | 1 | 0 |
| 9B Present Perfect con for/since | 771 | 3 | 1 | 0 | 0 |
| 9C Present Perfect o Past Simple | 340 | 4 | 1 | 0 | 0 |
| 10A Movimiento | 472 | 4 | 1 | 0 | 0 |
| 10B Orden de los phrasal verbs | 52 | 4 | 1 | 0 | 0 |
| 10C Voz pasiva | 60 | 5 | 1 | 1 | 0 |
| 11A Used to | 6.032 | 4 | 1 | 1 | 0 |
| 11B Might/may | 10.784 | 3 | 1 | 0 | 0 |
| 11C So/Neither + auxiliar | 307 | 2 | 2 | 0 | 0 |
| 12A Past Perfect | 2.556 | 4 | 1 | 1 | 0 |
| 12B Reported speech | 6.148 | 4 | 1 | 0 | 0 |
| 12C Preguntas sin auxiliar | 61 | 5 | 1 | 0 | 0 |
| Housework | 258 | 7 | 1 | 1 | 15 |
| Shopping | 169 | 9 | 1 | 1 | 15 |
| City places | 714 | 7 | 1 | 0 | 18 |
| Verb pairs I | 220 | 10 | 2 | 0 | 12 |
| Verb pairs II | 450 | 10 | 2 | 0 | 12 |
| Phrasal verbs | 1.524 | 12 | 2 | 0 | 23 |
| Animals | 4.069 | 9 | 1 | 0 | 35 |
| School subjects | 437 | 5 | 1 | 0 | 12 |
| Life events | 428 | 8 | 1 | 1 | 14 |

Cada patrón se muestreó con el PRNG del proyecto, inicializado con el hash base 36 del ID de tema más el índice del patrón. Cada consigna se contó una vez por texto inglés exacto. El total global elimina coincidencias entre temas. Para reproducir el caso de repetición, generar 20.000 salidas de `g10b.0` con `seeded(4567)`, unirlas con las frases curadas de 10B, filtrar «Put it on, please.» y llamar a `nextExercise('g10b', seen, 1)` con los otros IDs.
