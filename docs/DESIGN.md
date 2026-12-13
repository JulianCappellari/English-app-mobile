# Dirección visual: «cómo suena»

Lo que distingue a esta app es que muestra el inglés tal como lo oye un hispanohablante. Ese panel es el protagonista; el resto acompaña sin competir.

## Color
Cada color tiene una sola función. Definidos en `src/styles.css`, con versión clara y oscura.

| Rol | Claro | Oscuro | Uso |
|---|---|---|---|
| Petróleo (`--brand`) | `#0c5a61` | `#6ad3c8` | actuar, avance, navegación |
| Amarillo (`--sound`) | `#ffe784` | `#3b3411` | sólo pronunciación y lo marcado como consultado |
| Verde / ámbar / rojo | | | sólo corrección |
| Mandarina (`--flame`) | `#9a3f08` | `#ffab70` | sólo la racha |
| Fondo / superficie | `#eef3f2` / `#ffffff` | `#0b1517` / `#142225` | |
| Índigo, ciruela, azul (`--vocab`, `--listen`, `--study`) | | | sólo el ícono de cada grupo de práctica, para orientarse |

## Tipografía
- **Bricolage Grotesque**: títulos, consignas, respuesta modelo y pronunciación.
- **Atkinson Hyperlegible Next**: todo lo demás. Distingue bien I, l y 1.
- Locales (licencia OFL), precargadas para que funcionen sin conexión.

## Forma y uso
- Radios por jerarquía: controles 12, tarjetas 18, bloques principales 26.
- El borde inferior que se hunde queda para la acción principal; tarjetas y botones secundarios usan una sombra suave.
- Las prácticas son mosaicos de dos columnas: ícono con tinte de grupo, nombre y una línea.
- Íconos de trazo propios (`src/ui/icons.tsx`).
- Objetivos táctiles de 44 px o más; movimiento mínimo y desactivable.
- Barra inferior: Hoy, Practicar, Palabras, Dificultades, Progreso. Ajustes se abre desde el engranaje de Hoy.
- Hoy responde «qué hago ahora»: clase del día, semana, una sugerencia, lo vencido y cuatro accesos.
- Practicar ordena todo por habilidad (escribir, vocabulario y verbos, escuchar y hablar, gramática y examen) y termina con los temas.
- Motivación sin presión: muestra lo practicado, no castiga lo que faltó; sin puntos ni premios inventados.
- Tras corregir: veredicto, respuesta modelo y pronunciación, antes de las opciones secundarias.

La estrella de favoritos va siempre arriba a la derecha de lo que guarda (`.favrow`), a 44 px, apagada en `--muted` y rellena en `--flame` cuando está guardada. En un ejercicio no nombra la frase para no delatar la respuesta.

## Ejercicios en el celular
- La cabecera (salir y avance) queda fija arriba.
- El botón principal de responder y el de seguir quedan pegados abajo, también con el teclado abierto en Android (`interactive-widget=resizes-content`).
- Entre la consigna y el campo no va nada que no haga falta: la pista aparece arriba del campo y «No sabía / usé traductor» debajo del botón.
- Al corregir se ocultan el campo y el selector de modo: la consigna queda arriba y el veredicto enseguida debajo.
- En menús, los tipos de ejercicio y los filtros van plegados; lo que se responde va primero.

## Descartado
Papel crema con serif y letra manuscrita (diseño anterior), emojis como íconos y listas de 74 temas desplegadas.
