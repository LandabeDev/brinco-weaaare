# Guía del motor de Brinco

Todo lo que se puede hacer sin tocar el motor. Claude Code la lee para saber
cómo añadir cosas, así que no hace falta que la entendáis entera.

## Un nivel

```js
Juego.registrarNivel({
  nombre: "La cueva",
  tema: {
    cielo: ["#1B1F3B", "#3B2F5B"], // degradado del fondo, de arriba a abajo
    montes: ["#2E2A4F", "#24203F"], // las dos capas de montañas
    tierra: "#4A3B6B",
    hierba: "#8E7CC3",
    madera: "#B08968",
    jugadora: "#FFD23F",
  },
  mapa: [
    "..........................",
    "..@.......o.o.....T....G..",
    "#####...#######..#########",
  ],
});
```

Cada letra del mapa es una casilla de 32 × 32 píxeles. La jugadora salta unas
4 casillas de alto y unas 5 de largo con carrerilla.

| Letra | Qué es |
|---|---|
| `@` | Inicio |
| `#` | Suelo |
| `=` | Plataforma que se atraviesa desde abajo |
| `o` | Moneda |
| `^` | Pinchos |
| `C` | Bandera de control: si te caes, vuelves aquí |
| `G` | Meta |
| `T` | Trampolín (mecánica de ejemplo) |
| `.` | Aire |

## Una mecánica nueva (una letra nueva)

```js
Juego.registrarElemento("M", {
  solido: true, // la jugadora la puede pisar
  crear: (x, y) => ({ x, y, w: 96, h: 12, origen: x, t: 0 }),
  actualizar(cosa, dt) {
    cosa.t += dt;
    cosa.x = cosa.origen + Math.sin(cosa.t * 1.5) * 64; // va y viene
  },
  dibujar(ctx, cosa) {
    ctx.fillStyle = "#C98A4B";
    ctx.fillRect(cosa.x, cosa.y, cosa.w, cosa.h);
  },
});
```

- `crear(x, y)` devuelve el tamaño (`w`, `h`) y los datos propios.
- `actualizar(cosa, dt, Juego)` se llama en cada fotograma (`dt` en segundos).
- `tocar(cosa, jugadora, Juego)` se llama cuando la jugadora la toca.
- `dibujar(ctx, cosa, t, Juego)` dibuja con el canvas 2D (`t` = segundos desde el inicio).
- `solido: true` hace que se pueda pisar y que la jugadora se mueva con ella.
- `unaDireccion: true` hace que, además, se atraviese desde abajo.
- `cosa.viva = false` la quita del nivel.

## Cosas útiles

| Qué | Cómo |
|---|---|
| Hacer que la jugadora salte | `Juego.saltar(fuerza)` (por defecto `Juego.ajustes.salto`) |
| Perder una vida | `Juego.morir()` |
| Terminar el nivel | `Juego.ganar()` |
| Sumar monedas | `Juego.sumarMonedas(n)` |
| Sonido | `Juego.sonido("salto" \| "moneda" \| "muerte" \| "meta" \| "rebote" \| "golpe")` |
| Partículas | `Juego.particulas(x, y, "#color", cantidad)` |
| ¿Se tocan dos cajas? | `Juego.chocan(a, b)` |
| Qué letra hay en una casilla | `Juego.casilla(columna, fila)` |
| La jugadora | `Juego.jugadora` → `x`, `y`, `w`, `h`, `vx`, `vy`, `enSuelo`, `mira` (1 o -1) |
| Las teclas pulsadas | `Juego.teclas.KeyE`, `Juego.teclas.ShiftLeft`… |
| Todas las cosas del nivel | `Juego.cosas` |

## Ajustes (cambian cómo se siente el juego)

```js
Juego.ajustes.saltosExtra = 1; // doble salto
Juego.ajustes.velocidad = 320; // corre más
Juego.ajustes.gravedad = 1800; // flota más
```

Ojo: los ajustes afectan a todos los niveles. Si un poder es solo para vuestro
nivel, cambiadlo en el evento `nivel` y devolvedlo al valor de antes al salir.

## Eventos

```js
Juego.al("nivel", (nivel) => {}); // empieza un nivel
Juego.al("salto", (jugadora) => {});
Juego.al("aterrizar", (jugadora) => {});
Juego.al("moneda", (moneda) => {});
Juego.al("muerte", (jugadora) => {});
Juego.al("meta", (nivel) => {});
Juego.al("fotograma", (dt) => {}); // cada fotograma mientras se juega
```

## Probar solo vuestro nivel

Abrid `index.html#nivel=3` para saltar directamente al nivel 3 (contando el
tutorial como el 1).
