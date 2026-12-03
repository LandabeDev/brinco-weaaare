/*
 * Nivel 1 · Tutorial (lo hizo Carlos).
 * Así se dibuja un nivel: cada letra es una casilla de 32 × 32 píxeles.
 *
 *   @ inicio   # suelo   = plataforma   o moneda   ^ pinchos
 *   C bandera de control   G meta   T trampolín   ? cartel   . aire
 *
 * Los carteles explican cada cosa al acercarte. Cada número de «carteles»
 * es la columna del mapa donde está el cartel (empieza en 0).
 */
Juego.registrarNivel({
  nombre: "Tutorial",
  carteles: {
    4: "¡Bienvenida! → corre. Espacio o W salta: cuanto más lo mantienes, más alto. Salta los bloques.",
    20: "¡Cuidado! Los pinchos (^) hacen daño. Salta por encima o cae sin tocarlos.",
    30: "Bandera de control (C): si te caes, vuelves aquí. Tócala antes de un salto difícil.",
    40: "Trampolín (T): cae encima y salta más alto.",
    50: "Las monedas (o) son puntos extra. No son obligatorias.",
    66: "Meta (G): llega aquí para pasar al siguiente nivel.\nEsc o P pausa. En Opciones puedes cambiar teclas y ayudas.",
  },
  mapa: [
    "............................................................................",
    "............................................................................",
    "............................................................................",
    ".............................................o.o.o..........................",
    "............................................=======.........................",
    "............................................................................",
    "............................................................................",
    ".........................ooo................................................",
    "........................=====........................ooo....................",
    "..........ooo..###..........................................................",
    "..@.?..........###..?.^^^.....?....C....?....T....?...^...........?...G.....",
    "######...####################....######...#####....########...##############",
    "######...####################....######...#####....########...##############",
    "######^^^####################^^^^######^^^#####^^^^########^^^##############",
  ],
});
