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

## Tipografía
- **Bricolage Grotesque**: títulos, consignas, respuesta modelo y pronunciación.
- **Atkinson Hyperlegible Next**: todo lo demás. Distingue bien I, l y 1.
- Locales (licencia OFL), precargadas para que funcionen sin conexión.

## Forma y uso
- Radios por jerarquía: controles 12, tarjetas 18, bloques principales 26.
- Botones con borde inferior que se hunde al tocarlos.
- Íconos de trazo propios (`src/ui/icons.tsx`).
- Objetivos táctiles de 44 px o más; movimiento mínimo y desactivable.
- Inicio: primero la clase del día (la práctica libre queda como botón secundario); después lo que conviene, errores y gramática; el resto en «Más formas de practicar»; al final, temas con buscador.
- Tras corregir: veredicto, respuesta modelo y pronunciación, antes de las opciones secundarias.

## Descartado
Papel crema con serif y letra manuscrita (diseño anterior), emojis como íconos y listas de 74 temas desplegadas.
