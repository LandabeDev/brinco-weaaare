/*
 * MECÁNICA · Gravedad al revés (letra Y)
 *
 * Un interruptor: al tocarlo, la gravedad se da la vuelta y la jugadora cae
 * hacia arriba y camina por el techo. Otro interruptor la devuelve.
 * Al caerse o reintentar, la gravedad vuelve a ser normal.
 *
 * Accesibilidad:
 * - Se cambia con un toque, no manteniendo una tecla.
 * - Aviso antes de cambiar: el interruptor muestra con una flecha hacia dónde
 *   te mandará y, al acercarte, un cartel con texto.
 * - Al cambiar suena (también escrito), se anuncia al lector de pantalla y el
 *   marcador dice «Gravedad al revés».
 * - La cámara no gira: solo la jugadora se dibuja boca abajo.
 */
(function () {
  Juego.registrarSonido("gravedad", [200, 900, 0.45, "sine"], "♪ ¡zuuum! la gravedad cambia");

  function pintarMarcador() {
    if (Juego.sentidoGravedad < 0) Juego.marcador("gravedad", "⬆️ Gravedad al revés");
    else Juego.quitarMarcador("gravedad");
  }

  Juego.registrarElemento("Y", {
    crear: (x, y) => ({ x: x + 4, y: y + 4, w: 24, h: 24, dentro: false }),
    actualizar(s, dt, J) {
      // Se puede volver a usar cuando la jugadora se ha separado de él
      const margen = { x: s.x - 6, y: s.y - 6, w: s.w + 12, h: s.h + 12 };
      if (s.dentro && !J.chocan(J.jugadora, margen)) s.dentro = false;
    },
    tocar(s, jugadora, J) {
      if (s.dentro) return;
      s.dentro = true;
      J.invertirGravedad();
      J.sonido("gravedad");
      J.particulas(s.x + 12, s.y + 12, "#4DD0E1", 16);
      pintarMarcador();
      J.anunciar(J.sentidoGravedad < 0 ? "Gravedad al revés: caes hacia arriba." : "Gravedad normal otra vez.");
    },
    dibujar(ctx, s, t, J) {
      const cx = s.x + 12;
      const cy = s.y + 12;
      // Orbe con anillo
      ctx.fillStyle = "#13474F";
      ctx.beginPath();
      ctx.arc(cx, cy, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = J.opciones.altoContraste ? "#FFFFFF" : "#4DD0E1";
      ctx.lineWidth = 3;
      ctx.stroke();
      // Flecha: hacia dónde te mandará si lo tocas
      const haciaArriba = J.sentidoGravedad > 0;
      const d = haciaArriba ? -1 : 1;
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.moveTo(cx, cy + 8 * d);
      ctx.lineTo(cx - 6, cy);
      ctx.lineTo(cx - 2.5, cy);
      ctx.lineTo(cx - 2.5, cy - 7 * d);
      ctx.lineTo(cx + 2.5, cy - 7 * d);
      ctx.lineTo(cx + 2.5, cy);
      ctx.lineTo(cx + 6, cy);
      ctx.closePath();
      ctx.fill();
      // Cartel cuando la jugadora se acerca
      const j = J.jugadora;
      if (j && Math.abs(j.x - s.x) < 110 && Math.abs(j.y - s.y) < 110) {
        const texto = haciaArriba ? "Gravedad: hacia arriba" : "Gravedad: hacia abajo";
        ctx.font = "bold 13px sans-serif";
        const ancho = ctx.measureText(texto).width + 12;
        const y = haciaArriba ? s.y + s.h + 6 : s.y - 26;
        ctx.fillStyle = "rgba(0,0,0,0.85)";
        ctx.fillRect(cx - ancho / 2, y, ancho, 20);
        ctx.fillStyle = "#FFFFFF";
        ctx.textAlign = "center";
        ctx.fillText(texto, cx, y + 15);
      }
    },
  });

  // Al caerse, la gravedad vuelve a ser normal: se quita del marcador
  Juego.al("muerte", () => setTimeout(pintarMarcador, 0));
})();
