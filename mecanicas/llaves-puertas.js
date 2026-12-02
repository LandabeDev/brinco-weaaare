/*
 * MECÁNICA · Llaves y puertas (letras K y P)
 *
 * K es una llave. P es una puerta cerrada de dos casillas de alto (pon la P
 * en la casilla de abajo, la de arriba se ocupa sola). Si llegas a la puerta
 * con una llave, se abre y la llave se gasta.
 *
 * Accesibilidad:
 * - El marcador dice «Llaves 0/1».
 * - La puerta cerrada tiene un candado dibujado y, si te acercas, un cartel
 *   con texto: no se comunica solo con color.
 * - Coger una llave, abrir una puerta o chocar con una cerrada se anuncia al
 *   lector de pantalla y suena (también escrito).
 * - Con movimiento reducido, la llave no flota.
 */
(function () {
  let llaves = { recogidas: 0, total: 0, enMano: 0 };

  Juego.registrarSonido("llave", [880, 1760, 0.2, "square"], "♪ ¡clin! una llave");
  Juego.registrarSonido("puerta", [300, 600, 0.35, "triangle"], "♪ ¡clac! puerta abierta");
  Juego.registrarSonido("cerrada", [160, 140, 0.2, "square"], "♪ ¡toc toc! puerta cerrada");

  function pintarMarcador() {
    if (llaves.total > 0) Juego.marcador("llaves", `🔑 Llaves ${llaves.recogidas}/${llaves.total}`);
  }

  Juego.al("nivel", () => {
    const total = Juego.cosas.filter((c) => c.tipo === "K").length;
    llaves = { recogidas: 0, total, enMano: 0 };
    pintarMarcador();
  });

  Juego.registrarElemento("K", {
    crear: (x, y) => ({ x: x + 4, y: y + 8, w: 24, h: 16 }),
    tocar(llave, jugadora, J) {
      llave.viva = false;
      llaves.recogidas += 1;
      llaves.enMano += 1;
      pintarMarcador();
      J.sonido("llave");
      J.particulas(llave.x + 12, llave.y + 8, "#FFD23F", 12);
      J.anunciar(`Has cogido una llave. Llaves: ${llaves.recogidas} de ${llaves.total}.`);
    },
    dibujar(ctx, k, t, J) {
      const flota = J.movimientoReducido() ? 0 : Math.sin(t * 3 + k.x) * 2;
      ctx.translate(0, flota);
      ctx.fillStyle = "#FFD23F";
      ctx.strokeStyle = J.opciones.altoContraste ? "#FFFFFF" : "#9A7300";
      ctx.lineWidth = 2;
      // Anilla
      ctx.beginPath();
      ctx.arc(k.x + 6, k.y + 8, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#9A7300";
      ctx.beginPath();
      ctx.arc(k.x + 6, k.y + 8, 2.5, 0, Math.PI * 2);
      ctx.fill();
      // Tija y dientes
      ctx.fillStyle = "#FFD23F";
      ctx.fillRect(k.x + 11, k.y + 6, 13, 4);
      ctx.fillRect(k.x + 18, k.y + 10, 3, 5);
      ctx.fillRect(k.x + 22, k.y + 10, 2, 4);
    },
  });

  Juego.registrarElemento("P", {
    solido: true,
    crear: (x, y) => ({ x: x + 2, y: y - 32, w: 28, h: 64, avisada: 0 }),
    actualizar(p, dt) {
      p.avisada = Math.max(0, p.avisada - dt);
    },
    tocar(puerta, jugadora, J) {
      if (llaves.enMano > 0) {
        llaves.enMano -= 1;
        puerta.viva = false;
        J.sonido("puerta");
        J.particulas(puerta.x + 14, puerta.y + 32, "#B08968", 16);
        J.anunciar("Puerta abierta.");
      } else if (puerta.avisada <= 0) {
        puerta.avisada = 2.5; // no repetir el aviso todo el rato
        J.sonido("cerrada");
        J.anunciar("Puerta cerrada: necesitas una llave.");
      }
    },
    dibujar(ctx, p, t, J) {
      const contraste = J.opciones.altoContraste;
      // Hoja de madera con tablones
      ctx.fillStyle = "#7A4E2D";
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = "#5C3A20";
      ctx.fillRect(p.x + 9, p.y, 2, p.h);
      ctx.fillRect(p.x + 18, p.y, 2, p.h);
      ctx.strokeStyle = contraste ? "#FFFFFF" : "#3B2412";
      ctx.lineWidth = 3;
      ctx.strokeRect(p.x + 1.5, p.y + 1.5, p.w - 3, p.h - 3);
      // Candado: el icono de «cerrada»
      const cx = p.x + p.w / 2;
      const cy = p.y + 34;
      ctx.strokeStyle = "#D9D9D9";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy - 4, 5, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = "#D9D9D9";
      ctx.fillRect(cx - 8, cy - 4, 16, 12);
      ctx.fillStyle = "#222222";
      ctx.fillRect(cx - 1.5, cy, 3, 5);
      // Cartel con texto si la jugadora está cerca
      const j = J.jugadora;
      if (j && Math.abs(j.x - p.x) < 120 && Math.abs(j.y - p.y) < 100) {
        const texto = llaves.enMano > 0 ? "Tienes llave: ábrela" : "Cerrada: busca la llave";
        ctx.font = "bold 13px sans-serif";
        const ancho = ctx.measureText(texto).width + 12;
        ctx.fillStyle = "rgba(0,0,0,0.85)";
        ctx.fillRect(cx - ancho / 2, p.y - 26, ancho, 20);
        ctx.fillStyle = "#FFFFFF";
        ctx.textAlign = "center";
        ctx.fillText(texto, cx, p.y - 11);
      }
    },
  });
})();
