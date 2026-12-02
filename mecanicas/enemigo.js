/*
 * MECÁNICA · Enemigo que patrulla (letra E)
 *
 * Camina por el suelo y se da la vuelta en las paredes y en los bordes.
 * Si lo tocas de lado, te hace daño. Si le saltas encima, desaparece.
 *
 * Accesibilidad:
 * - Forma propia (cuerpo con cejas enfadadas y patas) y sonido propio al
 *   aplastarlo, que también sale escrito.
 * - Hace daño con Juego.herir(): respeta la ayuda «Invencible».
 * - Opción «Enemigos más lentos»: van a la mitad de velocidad.
 * - Con movimiento reducido, las patas no se mueven.
 * - En alto contraste, borde blanco.
 */
Juego.registrarSonido("aplastar", [500, 120, 0.15, "square"], "♪ ¡chof! enemigo aplastado");

Juego.registrarElemento("E", {
  crear: (x, y) => ({ x: x + 2, y: y + 8, w: 28, h: 24, dir: -1, aplastado: 0 }),

  actualizar(e, dt, J) {
    if (e.aplastado > 0) {
      e.aplastado -= dt;
      if (e.aplastado <= 0) e.viva = false;
      return;
    }
    const velocidad = 70 * (J.opciones.enemigosLentos ? 0.5 : 1);
    // Mira la casilla de delante: ¿hay pared? ¿se acaba el suelo?
    const frente = e.dir > 0 ? e.x + e.w + 1 : e.x - 1;
    const columna = Math.floor(frente / J.T);
    const filaCuerpo = Math.floor((e.y + e.h / 2) / J.T);
    const filaPies = Math.floor((e.y + e.h + 2) / J.T);
    const pared = J.casilla(columna, filaCuerpo) === "#";
    const haySuelo = "#=".includes(J.casilla(columna, filaPies));
    if (pared || !haySuelo) e.dir *= -1;
    else e.x += e.dir * velocidad * dt;
  },

  tocar(e, jugadora, J) {
    if (e.aplastado > 0) return;
    const cayendoEncima = jugadora.vy > 0 && jugadora.y + jugadora.h - e.y < 20;
    if (cayendoEncima && J.sentidoGravedad > 0) {
      e.aplastado = 0.35;
      J.saltar(J.ajustes.salto * 0.6); // rebote al pisarlo
      J.sonido("aplastar");
      J.particulas(e.x + e.w / 2, e.y + e.h / 2, "#8E3B9E", 12);
    } else {
      J.herir();
    }
  },

  dibujar(ctx, e, t, J) {
    const contraste = J.opciones.altoContraste;
    if (e.aplastado > 0) {
      // Aplastado: una tortita
      ctx.fillStyle = "#8E3B9E";
      ctx.fillRect(e.x - 2, e.y + e.h - 6, e.w + 4, 6);
      return;
    }
    const paso = J.movimientoReducido() ? 0 : Math.sin(t * 12 + e.x) * 3;
    // Patas
    ctx.fillStyle = "#2B1433";
    ctx.fillRect(e.x + 5 + paso, e.y + e.h - 6, 7, 6);
    ctx.fillRect(e.x + e.w - 12 - paso, e.y + e.h - 6, 7, 6);
    // Cuerpo: cúpula redonda
    ctx.fillStyle = "#8E3B9E";
    ctx.beginPath();
    ctx.roundRect(e.x, e.y, e.w, e.h - 4, [14, 14, 4, 4]);
    ctx.fill();
    if (contraste) {
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    // Ojos que miran hacia donde camina, con cejas enfadadas
    const ojoX = e.x + e.w / 2 + e.dir * 4;
    [-6, 6].forEach((dx) => {
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(ojoX + dx, e.y + 10, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#111111";
      ctx.beginPath();
      ctx.arc(ojoX + dx + e.dir * 1.5, e.y + 11, 2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(ojoX - 10, e.y + 3);
    ctx.lineTo(ojoX - 3, e.y + 6);
    ctx.moveTo(ojoX + 10, e.y + 3);
    ctx.lineTo(ojoX + 3, e.y + 6);
    ctx.stroke();
  },
});
