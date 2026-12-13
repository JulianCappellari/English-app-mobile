# Mi cuaderno de inglés

App móvil (PWA) para practicar traducción inglés/español según el temario OTC3: corrige, aconseja, muestra cómo suena para un hispanohablante y repasa lo que más cuesta.

## Usarla

```powershell
npm install
```

```powershell
npm run dev
```

`npm run dev` muestra una dirección "Network" (por ejemplo `http://192.168.x.x:5173`). Abrila en el celular, conectado al mismo Wi-Fi. Windows puede pedir permiso de firewall.

Para **instalarla como app y usarla sin conexión** hace falta publicarla con HTTPS (cualquier hosting estático gratuito): `npm run build` deja todo en `dist/`. El progreso queda guardado por dirección web; para pasarlo de una a otra usá Ajustes → Exportar respaldo.

## Publicarla

Es un sitio estático (React + Vite, no usa Next.js). En Vercel o Netlify alcanza con importar este repositorio: comando `npm run build`, carpeta de salida `dist`, Node 22.12 o superior.

## Verificar

```powershell
npm test
```

```powershell
npm run build
```

## Qué hay dónde

| Carpeta | Contenido |
|---|---|
| `src/content` | Temario, oraciones y textos escritos a mano, palabras, diccionario de pronunciación |
| `src/domain` | Generador de oraciones, conjugadores, corrector, pronunciación, planificador |
| `src/services` | Guardado local, corrección con IA, voz |
| `src/ui` | Pantallas |

Para agregar oraciones: una línea `inglés | español | otra traducción válida` en `src/content/curated.ts`. Después `npm test` avisa si falta la pronunciación de alguna palabra.

## Mi banco

En **Hoy → Más formas de practicar → Mi banco → Elegir archivo JSON** elegí un JSON desde el dispositivo. La vista previa muestra altas, actualizaciones, duplicados, errores y dónde vas a practicar. **Confirmar importación** agrega el material sin reemplazar tus respuestas ni repasos. La app puede importar y practicar sin conexión después de una carga previa.

- **Palabras** incluye el vocabulario importado en Todos y en el tema correspondiente. Podés buscar en ambos idiomas o filtrar por Mi banco. Usá `words` para expresiones de varias palabras como *bring up*.
- **Practicar libre** y **Elegir tema** incluyen las frases. Las frases de una sola palabra como *Really?* también aparecen en Palabras si todas sus respuestas caben en 80 caracteres. Se reutiliza la ficha del curso cuando coincide la traducción. Esta vista también funciona con archivos ya cargados.
- **Textos** mezcla los textos importados con los del curso. En cada tema podés practicar el material importado por separado. Las frases también pueden salir en **Dictado** y **Clase de hoy** según su longitud y el objetivo del ejercicio.
- **Hoy → Elegir tema** permite buscar por título o por el contenido importado en inglés y español.

Usá **Descargar JSON de ejemplo** para preparar un lote con este formato. Un archivo lleva `"format": "puli-bank"`, `"version": 1` y las listas `topics`, `words`, `sentences` y `texts` que necesites.

| Registro | Campos |
|---|---|
| Tema | `id`, `title`, `description`, `rules` (lista de reglas), `examples` opcional |
| Palabra o expresión | `id`, `topicId`, `en` y `es` (listas de traducciones), `pronunciation` (cómo suena en español), `usage`, al menos un `examples`, `corrections` opcional |
| Frase o texto | `id`, `topicId`, `en`, `es`, `pronunciation`. Puede incluir `usage`, `examples` y `corrections` |

El primer elemento de `en` y de `es` es el modelo principal. Los demás son variantes aceptadas. Un ejemplo tiene `en` y `es` como textos. Cada corrección tiene `direction` (`es-en` o `en-es`), `wrong` (respuesta completa que activa la nota), `correct` y `explanation`.

Los IDs empiezan con `mi-` y son únicos. Para revisar una ficha, repetí su ID y tema y mandá la ficha completa con el contenido actualizado. Usá otro ID para una acepción distinta. `topicId` puede apuntar a un tema personal nuevo del mismo archivo, a uno ya importado o a un [ID de tema del curso](src/content/topics.ts).

**Exportar mi banco** descarga sólo el material, listo para abrirlo en otro dispositivo sin reemplazar su progreso. **Ajustes → Exportar respaldo** incluye además el progreso de ese dispositivo. Los datos se guardan localmente y cada lote admite hasta 1,5 MB.

## Mis dificultades

Pestaña **Dificultades**: reúne lo que escribiste mal, lo que marcaste como «No sabía / usé traductor» y lo que agregues a mano, y lo repasa con frases nuevas.

- **Se llena sola** desde la práctica y desde Palabras. **Comprensión EN → ES** repasa cambios de sentido. La gramática y la producción en inglés tienen su propio repaso.
- **No sabía / usé traductor** permite marcar una expresión de varias palabras. Si la marcás después de corregir, se actualiza el intento y queda registrado como asistido.
- **Importar** acepta Word (`.docx`), texto pegado con `**marcas**` o una captura con Claude. Si una expresión queda sin significado ni contexto suficiente, la vista previa te pide que lo completes.
- **Agregar una frase nueva de práctica** guarda tu propio ejemplo bilingüe en la ficha de una dificultad.
- **Dominado** exige aciertos sin ayuda en varios días y frases distintas.
- Las explicaciones y ejercicios propios están en `src/content/lab-concepts.ts` y `lab-words.ts`.

## El profesor

- **Clase de hoy:** repaso de lo vencido, la regla del día, práctica mezclada, una frase tuya y dos dictados, ajustada a tus minutos.
- **Corrección con criterio:** un cambio de sentido es un error; los errores típicos de hispanohablantes se explican con la regla (`src/content/mal-rules.ts`).
- **Pistas en escalones** antes de mostrar la respuesta, y «Escribila bien» después.
- **Gramática**, **prueba de nivel**, **informe semanal** (Progreso), **redacción B2** y **comprensión** con preguntas.
- **Conversaciones** que siguen distinto según lo que contestás. Con clave de IA, además, charla libre.
- **Responder hablando** está apagado por defecto: el audio lo procesa el servicio de voz del navegador.

## IA (opcional)

En Ajustes podés cargar tu clave de la API de Claude para transcribir el manuscrito o pedir una segunda corrección. Por defecto se conserva durante la sesión. Claude cobra por uso. Podés revisar y editar la transcripción antes de corregir. Sin clave, usá **Pasar mi respuesta a texto** para recibir corrección local o **Ver modelo y autoevaluarme**.

## Práctica guiada

- **Errores repetidos e historial** (Progreso): cada traducción se clasifica con reglas (tiempo, preposición, artículo, orden…) y se guardan totales por día. Al cerrar una práctica hay un resumen.
- **Pistas graduadas**: tras un intento fallido, primero el tipo de error, después dónde está y al final la respuesta.
- **Contrastes**: dos pares que se confunden (since/for, make/do…) alternados en la misma tanda, incluidas las palabras que cruzaste vos.
- **Taller de errores**: huecos donde fallaste y corrección de tus propias frases.
- **Carga y dificultad**: las dificultades vencidas se reparten por día y las frases nuevas apuntan a un 80 % de acierto estimado.
- **Examen**: con la fecha y los minutos diarios (Ajustes), Hoy arma el plan del día.
- **Palabras**: el plazo de repaso usa FSRS-4.5 con sus parámetros por defecto; las que se traban muestran un apoyo.
- El botón **atrás** del teléfono vuelve un paso: de una pestaña a Hoy, de un detalle a su lista y de una conversación a su situación. En un simulacro pregunta antes de salir.
- En **Palabras**, «Mi respuesta también vale» deja el intento sin nota y acepta esa respuesta la próxima vez.
- **Practicar mis errores** reúne dificultades y programa ejercicios de la misma estructura cuando hay material disponible.
- **Palabras** mantiene un repaso distinto para entender una palabra y para escribirla en inglés.
- **Dictado** usa la voz de inglés del dispositivo. En **Cómo suena** podés grabar y reproducir tu voz en una sesión HTTPS o localhost si permitís el micrófono.
- **Conectores**: ocho grupos (sumar, contraste, causa, consecuencia, historia, tiempo, propósito y opinión), para traducir y para repasar en «Palabras».
- **Temario básico**: 19 temas más (plurales, posesivo, preposiciones, casa, comida, viajes, indicaciones y otros), en «Gramática básica» y «Vocabulario».
- **Conversaciones**: 18 situaciones reales (viaje a Londres, hotel, restaurante, farmacia, teléfono…) con seis diálogos cada una. La otra persona habla en inglés y vos contestás escribiendo (`src/content/situations.ts`).
- **Antes de practicar** un tema se muestran su explicación, consejos, el error típico y ejemplos (`src/content/intros.ts`).
- **Examen B2** ofrece simulacros de 30 preguntas con reloj, seis textos de ocho huecos para las partes 1 a 3 y transformaciones para la parte 4. Hay 171 preguntas de elaboración propia. Podés elegir también la práctica por frases sueltas. El contenido vive en `src/content/exam.ts` y `src/content/exam-passages.ts`.
