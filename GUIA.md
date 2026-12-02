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
| `E` | Enemigo que patrulla: se aplasta saltándole encima |
| `B` | Suelo que se rompe al rato de pisarlo (y vuelve) |
| `I` | Hielo que resbala |
| `>` `<` | Viento que empuja a ráfagas hacia la derecha / izquierda |
| `K` | Llave |
| `P` | Puerta cerrada (dos casillas de alto: pon la `P` abajo) |
| `D` | Pluma de doble salto (hasta el final del nivel) |
| `Y` | Interruptor de gravedad al revés |
| `J` | Jefe final (dos por dos casillas: pon la `J` abajo a la izquierda) |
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
| Hacer daño (pinchos, enemigos…) | `Juego.herir()`: respeta la ayuda «Invencible» |
| Perder una vida sí o sí (caerse, reintentar) | `Juego.morir()` |
| Avisar al lector de pantalla | `Juego.anunciar("Has cogido la llave")` |
| ¿Está pulsada una acción? | `Juego.pulsada("saltar")` (izquierda, derecha, saltar, reintentar, pausa) |
| Opciones de accesibilidad | `Juego.opciones.altoContraste`, `.invencible`, `.velocidad`… |
| ¿Menos movimiento? | `Juego.movimientoReducido()` |
| Un dato en el marcador | `Juego.marcador("llaves", "🔑 Llaves 0/1")` y `Juego.quitarMarcador("llaves")` (se borran solos al cambiar de nivel) |
| Un sonido nuevo con su texto | `Juego.registrarSonido("crac", [420, 90, 0.25, "sawtooth"], "♪ ¡crac!")` |
| Dar la vuelta a la gravedad | `Juego.invertirGravedad()`; `Juego.sentidoGravedad` vale 1 o -1 |
| Que una cosa sólida deje de serlo un rato | `cosa.solido = false` (y `true` para volver) |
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

## Accesibilidad

El juego tiene un menú de **Opciones** (en el título y en la pausa) que se
guarda en el navegador. Vuestras mecánicas tienen que respetarlo:

| Opción | Qué hace el motor | Qué tiene que hacer vuestra mecánica |
|---|---|---|
| Controles | Las teclas se pueden cambiar | Para las acciones básicas, `Juego.pulsada("saltar")` en vez de `Juego.teclas.Space`. Si usáis una tecla nueva, ponedla en `GUIA.md` y en la ayuda |
| Velocidad del juego | `dt` ya llega más pequeño | Usad siempre `dt` para moverse y para los tiempos, nunca `setTimeout` |
| Salto extra | Añade un salto en el aire | Nada |
| Invencible | `Juego.herir()` no mata | Lo que haga daño, con `Juego.herir()` y no con `Juego.morir()` |
| Enemigos más lentos | Nada | Si tu mecánica es un enemigo, mira `Juego.opciones.enemigosLentos` |
| Agarre en el hielo | Lo usa el hielo | Nada |
| Fuerza del viento | Lo usa el viento (1, 0.5 o 0) | Un nivel con viento tiene que poder pasarse con el viento a 0 |
| Saltar nivel | Botón en la pausa | Nada |
| Volumen y «mostrar los sonidos» | Cada `Juego.sonido("x")` sale también escrito | Si añadís un sonido, añadid su texto: `Juego.textosSonido.x = "♪ ¡crac!"` |
| Reducir movimiento | Sin partículas; `t` vale 0 en `dibujar` | Sin temblores, giros ni parpadeos si `Juego.movimientoReducido()` |
| Alto contraste | Fondo liso oscuro y bordes blancos | Dibujad un borde blanco o negro si `Juego.opciones.altoContraste` |
| Lector de pantalla | Anuncia nivel, caídas, banderas y meta | Anunciad lo importante con `Juego.anunciar("…")` |

Y nunca algo que parpadee más de tres veces por segundo.

Además, al aparecer o reaparecer, la jugadora tiene un segundo en el que
`Juego.herir()` no le hace nada, para que no la pillen nada más volver.

### Qué necesita cada mecánica

Todas estas ya están hechas en `mecanicas/` y se pueden usar como ejemplo:

| Mecánica | Qué ofrecer para que sea accesible |
|---|---|
| Enemigos que se pisan | Forma y sonido propios, no solo color. Hacen daño con `Juego.herir()`. Un modo de ayuda en el que no hagan daño o vayan más lentos |
| Suelo que se rompe | Aviso antes de romperse: grietas que se ven y un sonido. El temblor, solo si no hay movimiento reducido. Que el tiempo se cuente con `dt` |
| Hielo que resbala | Se hace cambiando la `friccion` solo en esas casillas. Opción de «agarre en el hielo» |
| Viento que empuja | Flechas o líneas que marquen la dirección, no solo partículas. Aviso antes de cada ráfaga. Fuerza ajustable |
| Llaves y puertas | Mostrar en el marcador «Llave 0/1». Puerta cerrada con icono y texto, no solo color. Anunciarlo con `Juego.anunciar` |
| Doble salto | Ya existe (`saltosExtra`) y, como ayuda, la opción «Salto extra» da uno más en todos los niveles |
| Gravedad al revés | Avisar antes de que cambie, con un indicador que se vea. Mejor alternar con una pulsación que mantener una tecla. Cuidado con los giros bruscos de cámara |
| Jefe final | Que avise antes de cada ataque. Barra de vida con número. Nada de machacar botones. Que se pueda saltar (pausa → «Saltar este nivel») y que respete «Invencible» |

## Probar solo vuestro nivel

Abrid `index.html#nivel=3` para saltar directamente al nivel 3 (contando el
tutorial como el 1).
