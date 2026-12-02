/*
 * MECÁNICA DE EJEMPLO · Trampolín (letra T)
 *
 * Así se crea una mecánica nueva. Copiad este archivo como plantilla.
 * Cada mecánica es una letra del mapa con cuatro partes opcionales:
 *
 *   crear(x, y)                  → su tamaño y sus datos al empezar el nivel
 *   actualizar(cosa, dt, Juego)  → lo que hace en cada fotograma (moverse…)
 *   tocar(cosa, jugadora, Juego) → lo que pasa cuando la jugadora la toca
 *   dibujar(ctx, cosa, t, Juego) → cómo se ve (dibujo con canvas)
 *
 * Y si pones `solido: true`, la jugadora puede pisarla (como una plataforma).
 */
Juego.registrarElemento("T", {
  crear: (x, y) => ({ x: x + 2, y: y + 18, w: 28, h: 14, aplastado: 0 }),

  actualizar(trampolin, dt) {
    trampolin.aplastado = Math.max(0, trampolin.aplastado - dt * 4);
  },

  tocar(trampolin, jugadora, J) {
    if (jugadora.vy < 0) return; // solo si cae encima
    J.saltar(J.ajustes.salto * 1.55);
    trampolin.aplastado = 1;
    J.sonido("rebote");
    J.particulas(trampolin.x + 14, trampolin.y, "#7C4DFF", 8);
  },

  dibujar(ctx, tr, t, J) {
    const hundido = J.movimientoReducido() ? 0 : tr.aplastado * 6;
    ctx.fillStyle = "#444";
    ctx.fillRect(tr.x + 3, tr.y + 6, 4, 8);
    ctx.fillRect(tr.x + 21, tr.y + 6, 4, 8);
    ctx.fillStyle = "#7C4DFF";
    ctx.beginPath();
    ctx.roundRect(tr.x, tr.y + hundido, 28, 8 - hundido / 2, 4);
    ctx.fill();
    // Accesibilidad: en alto contraste, borde blanco para que se vea sobre el fondo oscuro
    if (J.opciones.altoContraste) {
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  },
});
