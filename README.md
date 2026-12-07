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

## Mis dificultades

Pestaña **Dificultades**: reúne lo que escribiste mal, lo que marcaste como «No sabía / usé traductor» y lo que agregues a mano, y lo repasa con frases nuevas.

- **Se llena sola** desde la práctica y desde Palabras. **Comprensión EN → ES** repasa cambios de sentido. La gramática y la producción en inglés tienen su propio repaso.
- **No sabía / usé traductor** permite marcar una expresión de varias palabras. Si la marcás después de corregir, se actualiza el intento y queda registrado como asistido.
- **Importar** acepta Word (`.docx`), texto pegado con `**marcas**` o una captura con Claude. Si una expresión queda sin significado ni contexto suficiente, la vista previa te pide que lo completes.
- **Agregar una frase nueva de práctica** guarda tu propio ejemplo bilingüe en la ficha de una dificultad.
- **Dominado** exige aciertos sin ayuda en varios días y frases distintas.
- Las explicaciones y ejercicios propios están en `src/content/lab-concepts.ts` y `lab-words.ts`.

## IA (opcional)

En Ajustes podés cargar tu clave de la API de Claude para transcribir el manuscrito o pedir una segunda corrección. Por defecto se conserva durante la sesión. Claude cobra por uso. Podés revisar y editar la transcripción antes de corregir. Sin clave, usá **Pasar mi respuesta a texto** para recibir corrección local o **Ver modelo y autoevaluarme**.

## Práctica guiada

- **Practicar mis errores** reúne dificultades y programa ejercicios de la misma estructura cuando hay material disponible.
- **Palabras** mantiene un repaso distinto para entender una palabra y para escribirla en inglés.
- **Dictado** usa la voz de inglés del dispositivo. En **Cómo suena** podés grabar y reproducir tu voz en una sesión HTTPS o localhost si permitís el micrófono.
- **Conectores**: ocho grupos (sumar, contraste, causa, consecuencia, historia, tiempo, propósito y opinión), para traducir y para repasar en «Palabras».
- **Temario básico**: 19 temas más (plurales, posesivo, preposiciones, casa, comida, viajes, indicaciones y otros), en «Gramática básica» y «Vocabulario».
- **Conversaciones**: 18 situaciones reales (viaje a Londres, hotel, restaurante, farmacia, teléfono…) con tres diálogos cada una. La otra persona habla en inglés y vos contestás escribiendo (`src/content/situations.ts`).
- **Antes de practicar** un tema se muestran su explicación, consejos, el error típico y ejemplos (`src/content/intros.ts`).
- **Examen B2** ofrece simulacros de 30 preguntas con reloj, seis textos de ocho huecos para las partes 1 a 3 y transformaciones para la parte 4. Hay 171 preguntas de elaboración propia. Podés elegir también la práctica por frases sueltas. El contenido vive en `src/content/exam.ts` y `src/content/exam-passages.ts`.
